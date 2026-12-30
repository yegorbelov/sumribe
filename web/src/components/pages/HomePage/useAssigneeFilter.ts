import { useMemo, useState } from 'react';
import type { MeetingSummary, MeetingTask } from '@/api/summarize';

export const UNASSIGNED_ASSIGNEE = '';

function keyOf(task: MeetingTask) {
  return task.assignee ?? UNASSIGNED_ASSIGNEE;
}

export function useAssigneeFilter(result: MeetingSummary | null) {
  const [selectionFor, setSelectionFor] = useState<MeetingSummary | null>(
    null,
  );
  const [selectedAssignees, setSelectedAssignees] = useState<Set<string>>(
    () => new Set(),
  );

  const allAssignees = useMemo(() => {
    const names = new Set<string>();
    for (const task of result?.tasks ?? []) {
      if (task.assignee) names.add(task.assignee);
    }
    return [...names];
  }, [result]);

  const hasUnassigned = useMemo(
    () => (result?.tasks ?? []).some((task) => !task.assignee),
    [result],
  );

  const allKeys = useMemo(
    () =>
      hasUnassigned ? [...allAssignees, UNASSIGNED_ASSIGNEE] : allAssignees,
    [allAssignees, hasUnassigned],
  );

  if (result !== selectionFor) {
    setSelectionFor(result);
    setSelectedAssignees(new Set((result?.tasks ?? []).map(keyOf)));
  }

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
      if (prev.size === allKeys.length && allKeys.length > 0) {
        return new Set();
      }
      return new Set(allKeys);
    });
  };
  return {
    allAssignees,
    hasUnassigned,
    selectedAssignees,
    toggleAssignee,
    toggleAll,
  };
}
