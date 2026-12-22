package main

import (
	"log"
	"net/http"
	"os"

	"github.com/joho/godotenv"
	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"

	"api/internal/handler"
)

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
		AllowOrigins: []string{"http://localhost:3000", "https://sumribe-web-alpha.vercel.app"},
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
	
	log.Printf("CORS AllowCredentials: %v", corsConfig.AllowCredentials)
	
	e.Use(middleware.CORSWithConfig(corsConfig))

	e.GET("/health", echo.HandlerFunc(handler.HealthCheck))
	e.POST("/summarize", echo.HandlerFunc(handler.Summarize))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	if err := e.Start(":" + port); err != nil {
		log.Fatal(err)
	}
}