import { useMemo, useRef, useState } from 'react';
import type { MeetingSummary } from '@/api/summarize';

export const UNASSIGNED_ASSIGNEE = '';

export function useAssigneeFilter(
  result: MeetingSummary | null,
  resetToken: number,
  initialSelection: string[] | null = null,
) {
  const [resetFor, setResetFor] = useState<number | null>(null);
  const initialRef = useRef(initialSelection);
  const [selectedAssignees, setSelectedAssignees] = useState<Set<string>>(
    () => new Set(initialSelection ?? []),
  );

  const tasks = result?.tasks ?? [];

  const allAssignees = useMemo(() => {
    const names = new Set<string>();
    for (const task of tasks) {
      if (task.assignee) names.add(task.assignee);
    }
    return [...names];
  }, [tasks]);

  const hasUnassigned = useMemo(
    () => tasks.some((task) => !task.assignee),
    [tasks],
  );

  const allKeys = useMemo(
    () =>
      hasUnassigned ? [...allAssignees, UNASSIGNED_ASSIGNEE] : allAssignees,
    [allAssignees, hasUnassigned],
  );

  if (resetToken !== resetFor) {
    setResetFor(resetToken);
    const preset = initialRef.current;
    initialRef.current = null;
    setSelectedAssignees(
      new Set(preset ? preset.filter((key) => allKeys.includes(key)) : allKeys),
    );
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
