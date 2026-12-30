package main

import (
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/joho/godotenv"
	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"

	"api/internal/handler"
)

const (
	defaultAllowedOrigin = "http://localhost:3000"
	maxRequestBodyBytes  = 1 << 20
)

func allowedOrigins() []string {
	raw := strings.TrimSpace(os.Getenv("ALLOWED_ORIGINS"))
	if raw == "" {
		return []string{defaultAllowedOrigin}
	}
	origins := make([]string, 0, strings.Count(raw, ",")+1)
	for _, origin := range strings.Split(raw, ",") {
		if trimmed := strings.TrimSpace(origin); trimmed != "" {
			origins = append(origins, trimmed)
		}
	}
	if len(origins) == 0 {
		return []string{defaultAllowedOrigin}
	}
	return origins
}

func main() {
	e := echo.New()

	if err := godotenv.Load(); err != nil {
		log.Println(".env not found")
	}

	key := os.Getenv("DEEPSEEK_API_KEY")
	if key == "" {
		log.Fatal("no api key")
	}

	corsConfig := middleware.CORSConfig{
		AllowOrigins: allowedOrigins(),
		AllowMethods: []string{
			http.MethodGet,
			http.MethodPost,
			http.MethodPut,
			http.MethodPatch,
			http.MethodDelete,
			http.MethodOptions,
		},
		AllowHeaders: []string{
			echo.HeaderOrigin,
			echo.HeaderContentType,
			echo.HeaderAccept,
			echo.HeaderAuthorization,
		},
		AllowCredentials: true,
	}

	e.Use(middleware.CORSWithConfig(corsConfig))
	e.Use(middleware.BodyLimit(maxRequestBodyBytes))

	e.GET("/health", echo.HandlerFunc(handler.HealthCheck))
	e.HEAD("/health", echo.HandlerFunc(handler.HealthCheck))
	e.POST("/summarize", echo.HandlerFunc(handler.Summarize))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	if err := e.Start(":" + port); err != nil {
		log.Fatal(err)
	}
}
