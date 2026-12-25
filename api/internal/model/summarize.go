// api/internal/model/summarize.go
package model

type SummarizeRequest struct {
	Text string `json:"text"`
}

type Task struct {
	Title        string `json:"title"`
	Assignee     string `json:"assignee,omitempty"`
	Deadline     string `json:"deadline,omitempty"`
	DeadlineDate string `json:"deadlineDate,omitempty"`
	DeadlineTime string `json:"deadlineTime,omitempty"`
}

type SummarizeResponse struct {
	Summary string `json:"summary"`
	Tasks   []Task `json:"tasks"`
	NoTasks bool   `json:"noTasks"`
}
