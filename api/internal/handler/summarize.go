package handler

import (
	"net/http"
	"strings"

	"api/internal/model"
	"api/internal/service"

	"github.com/labstack/echo/v5"
)

func Summarize(c *echo.Context) error {
	var req model.SummarizeRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"message": "Invalid format",
		})
	}

	if len(req.Text) == 0 || len(strings.TrimSpace(req.Text)) == 0 {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"message": "text",
		})
	}

	result, err := service.Summarize(c.Request().Context(), req.Text)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"message": err.Error(),
		})
	}

	return c.JSON(http.StatusOK, result)
}