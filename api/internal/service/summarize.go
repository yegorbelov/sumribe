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
Верни ТОЛЬКО валидный JSON без markdown.

Формат:
{"summary":"...","tasks":[{"title":"...","assignee":"...","deadline":"..."}],"noTasks":false}

Правила:
- assignee и deadline только если назвали на встрече
- Если задач нет: {"summary":"...","tasks":[],"noTasks":true}
- Не выдумывай информацию
- Отвечай на русском`

type deepseekRequest struct {
	Model       string             `json:"model"`
	Messages    []deepseekMessage  `json:"messages"`
	Temperature float64            `json:"temperature"`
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
	} `json:"choices"`
}

func Summarize(ctx context.Context, text string) (*model.SummarizeResponse, error) {
    apiKey := os.Getenv("DEEPSEEK_API_KEY")
    if apiKey == "" {
        return nil, fmt.Errorf("DEEPSEEK_API_KEY is not set")
    }

    body, err := json.Marshal(deepseekRequest{
        Model: "deepseek-chat",
        Messages: []deepseekMessage{
            {Role: "system", Content: systemPrompt},
            {Role: "user", Content: text},
        },
        Temperature: 0.3,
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