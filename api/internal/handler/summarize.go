package handler

import (
	"errors"
	"log"
	"net/http"
	"strings"
	"unicode/utf8"

	"api/internal/model"
	"api/internal/service"

	"github.com/labstack/echo/v5"
)

const (
	MinTextLength = 40
	MaxTextLength = 24000
)

var (
	errTextRequired = errors.New("Вставьте текст встречи")
	errTextTooShort = errors.New("Текст слишком короткий. Минимум 40 символов.")
	errTextTooLong  = errors.New("Текст слишком длинный. Максимум 24 000 символов.")
)

func validateText(text string) error {
	length := utf8.RuneCountInString(text)
	switch {
	case strings.TrimSpace(text) == "":
		return errTextRequired
	case length < MinTextLength:
		return errTextTooShort
	case length > MaxTextLength:
		return errTextTooLong
	default:
		return nil
	}
}

func Summarize(c *echo.Context) error {
	var req model.SummarizeRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"message": "Invalid format",
		})
	}

	if err := validateText(req.Text); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"message": err.Error(),
		})
	}

	result, err := service.Summarize(c.Request().Context(), req.Text)
	if err != nil {
		log.Printf("summarize failed: %v", err)
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"message": "Не удалось обработать встречу. Попробуйте ещё раз.",
		})
	}

	return c.JSON(http.StatusOK, result)
}
