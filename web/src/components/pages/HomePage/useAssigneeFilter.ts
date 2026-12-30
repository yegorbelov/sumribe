import { useMemo, useState } from 'react';
import type { MeetingSummary } from './MeetingSummarySection';
import type { MeetingTask } from './calendarHelpers';

export function useAssigneeFilter(result: MeetingSummary | null) {
  const [selectionFor, setSelectionFor] = useState<MeetingSummary | null>(
    null,
  );
  const [selectedAssignees, setSelectedAssignees] = useState<Set<string>>(
    () => new Set(),
  );
  if (result !== selectionFor) {
    setSelectionFor(result);
    setSelectedAssignees(
      new Set(
        (result?.tasks ?? [])
          .map((task: MeetingTask) => task.assignee)
          .filter((name): name is string => Boolean(name)),
      ),
    );
  }
  const allAssignees = useMemo(
    () => [
      ...new Set(
        (result?.tasks ?? [])
          .map((task: MeetingTask) => task.assignee)
          .filter((name): name is string => Boolean(name)),
      ),
    ],
    [result],
  );
  const toggleAssignee = (name: string) => {
    setSelectedAssignees((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };
  const toggleAll = () => {
    setSelectedAssignees((prev) => {
      if (prev.size === allAssignees.length && allAssignees.length > 0) {
        return new Set();
      }
      return new Set(allAssignees);
    });
  };
  return {
    allAssignees,
    selectedAssignees,
    toggleAssignee,
    toggleAll,
  };
}
