// api/internal/service/summarize.go
package service

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"time"

	"api/internal/model"
)

const systemPrompt = `Ты — ассистент для суммаризации встреч.

Верни ТОЛЬКО валидный JSON без markdown-обёртки.

Формат:
{
  "summary": "...",
  "tasks": [
    {
      "title": "...",
      "assignee": "...",
      "deadline": "...",
      "deadlineDate": "YYYY-MM-DD или пустая строка",
      "deadlineTime": "HH:mm или пустая строка"
    }
  ],
  "noTasks": false
}

Правила:
- summary должен быть структурированным Markdown-текстом.
- Используй заголовки второго уровня (##), списки и жирное выделение.
- Выделяй ключевые решения, договорённости и сроки.
- Не превращай summary в слишком длинный пересказ.
- tasks должны содержать конкретные действия, а не общие обсуждения.
- assignee и deadline указывай только если они названы на встрече.
- deadlineDate указывай в формате YYYY-MM-DD, только если дату можно однозначно определить из встречи. Для относительных сроков используй дату встречи, если она указана, иначе текущую дату. Если дату определить нельзя, верни пустую строку.
- deadlineTime указывай в формате HH:mm только если для задачи явно названо время. Не подставляй время по умолчанию. Если время не названо или неоднозначно, верни пустую строку.
- Не выдумывай информацию.
- Если задач нет, верни tasks: [] и noTasks: true.
- Пиши на русском языке.
- Внутри JSON экранируй специальные символы корректно.`

type deepseekResponseFormat struct {
    Type string `json:"type"`
}

type deepseekThinking struct {
    Type string `json:"type"`
}

type deepseekRequest struct {
    Model          string                  `json:"model"`
    Messages       []deepseekMessage       `json:"messages"`
    Temperature    float64                 `json:"temperature"`
    ResponseFormat deepseekResponseFormat `json:"response_format"`
    Thinking deepseekThinking `json:"thinking"`
}

type deepseekMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type deepseekResponse struct {
    Choices []struct {
        Message struct {
            Content string `json:"content"`
        } `json:"message"`
        FinishReason string `json:"finish_reason"`
    } `json:"choices"`
}

func Summarize(ctx context.Context, text string) (*model.SummarizeResponse, error) {
    apiKey := os.Getenv("DEEPSEEK_API_KEY")
    if apiKey == "" {
        return nil, fmt.Errorf("DEEPSEEK_API_KEY is not set")
    }

    body, err := json.Marshal(deepseekRequest{
        Model: "deepseek-flash",
        Messages: []deepseekMessage{
            {Role: "system", Content: systemPrompt + "\nТекущая дата: " + time.Now().Format("2006-01-02")},
            {Role: "user", Content: text},
        },
        Temperature: 0.3,
        ResponseFormat: deepseekResponseFormat{
            Type: "json_object",
        },
        Thinking: deepseekThinking{
            Type: "disabled",
        },
    })
    if err != nil {
        return nil, fmt.Errorf("failed to encode request: %w", err)
    }

    ctx, cancel := context.WithTimeout(ctx, 60*time.Second)
    defer cancel()

    req, err := http.NewRequestWithContext(
        ctx,
        http.MethodPost,
        "https://api.deepseek.com/chat/completions",
        bytes.NewReader(body),
    )
    if err != nil {
        return nil, fmt.Errorf("failed to create request: %w", err)
    }

    req.Header.Set("Authorization", "Bearer "+apiKey)
    req.Header.Set("Content-Type", "application/json")

    resp, err := http.DefaultClient.Do(req)
    if err != nil {
        return nil, fmt.Errorf("failed to send request to DeepSeek: %w", err)
    }
    defer resp.Body.Close()

    if resp.StatusCode != http.StatusOK {
        return nil, fmt.Errorf("DeepSeek returned status code %d", resp.StatusCode)
    }

    var dsResp deepseekResponse
    if err := json.NewDecoder(resp.Body).Decode(&dsResp); err != nil {
        return nil, fmt.Errorf("failed to decode DeepSeek response: %w", err)
    }

    if len(dsResp.Choices) == 0 {
        return nil, fmt.Errorf("DeepSeek returned an empty response")
    }

    var result model.SummarizeResponse
    if err := json.Unmarshal([]byte(dsResp.Choices[0].Message.Content), &result); err != nil {
        return nil, fmt.Errorf("AI returned invalid JSON: %w", err)
    }

    return &result, nil
}