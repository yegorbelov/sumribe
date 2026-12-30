package handler

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/labstack/echo/v5"
)

func TestValidateText(t *testing.T) {
	tests := []struct {
		name string
		text string
		want error
	}{
		{name: "empty", text: "   \n\t ", want: errTextRequired},
		{name: "too short", text: strings.Repeat("а", MinTextLength-1), want: errTextTooShort},
		{name: "min length", text: strings.Repeat("а", MinTextLength), want: nil},
		{name: "max length", text: strings.Repeat("а", MaxTextLength), want: nil},
		{name: "too long", text: strings.Repeat("а", MaxTextLength+1), want: errTextTooLong},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validateText(tt.text)
			if !errors.Is(err, tt.want) {
				t.Fatalf("validateText() = %v, want %v", err, tt.want)
			}
		})
	}
}

func TestSummarizeRejectsInvalidText(t *testing.T) {
	tests := []struct {
		name string
		text string
	}{
		{name: "empty", text: ""},
		{name: "too short", text: strings.Repeat("а", MinTextLength-1)},
		{name: "too long", text: strings.Repeat("а", MaxTextLength+1)},
	}

	e := echo.New()
	e.POST("/summarize", echo.HandlerFunc(Summarize))

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			body, err := json.Marshal(map[string]string{"text": tt.text})
			if err != nil {
				t.Fatalf("marshal request: %v", err)
			}
			request := httptest.NewRequest(
				http.MethodPost,
				"/summarize",
				bytes.NewReader(body),
			)
			request.Header.Set(echo.HeaderContentType, echo.MIMEApplicationJSON)
			recorder := httptest.NewRecorder()

			e.ServeHTTP(recorder, request)

			if recorder.Code != http.StatusBadRequest {
				t.Fatalf("status = %d, want %d", recorder.Code, http.StatusBadRequest)
			}
		})
	}
}
