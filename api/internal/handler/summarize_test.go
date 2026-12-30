package handler

import (
	"errors"
	"strings"
	"testing"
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
