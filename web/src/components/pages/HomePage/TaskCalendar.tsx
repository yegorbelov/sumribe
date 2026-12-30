import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { buildCalendar, exportCalendar } from './calendarExport';
import Button from '../../ui/Button/Button';
import styles from './TaskCalendar.module.scss';
import { CalendarToolbar } from './calendarParts/CalendarToolbar';
import { ViewSwitch } from './calendarParts/ViewSwitch';
import { MonthView } from './calendarParts/MonthView';
import { TimeGridView } from './calendarParts/TimeGridView';
import { UnscheduledSidebar } from './calendarParts/UnscheduledSidebar';
import { AssigneeSidebar } from './calendarParts/AssigneeSidebar';
import { DragPreview } from './calendarParts/DragPreview';
import { useTaskDrag } from './useTaskDrag';
import { UNASSIGNED_ASSIGNEE } from './useAssigneeFilter';
import {
  COLORS,
  dateKey,
  parseDate,
  sameSlot,
  shortDate,
  slotOf,
  taskDate,
  taskTime,
  withSlot,
  type Drop,
  type Entry,
  type MeetingTask,
  type Slot,
} from './calendarHelpers';

export type { MeetingTask };

function isNarrowScreen() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 759px)').matches
  );
}

export function TaskCalendar({
  tasks,
  onTasksChange,
  assignees,
  hasUnassigned,
  selectedAssignees,
  onToggleAssignee,
  onToggleAllAssignees,
}: {
  tasks: MeetingTask[];
  onTasksChange: (tasks: MeetingTask[]) => void;
  assignees: string[];
  hasUnassigned: boolean;
  selectedAssignees: ReadonlySet<string>;
  onToggleAssignee: (name: string) => void;
  onToggleAllAssignees: () => void;
}) {
  const [entries, setEntries] = useState<Entry[]>(() =>
    tasks.map((task, id) => ({ id, task })),
  );

  const [month, setMonth] = useState(() => {
    const first = tasks
      .map(taskDate)
      .filter((date): date is Date => date !== null)
      .sort((a, b) => a.getTime() - b.getTime())[0];
    return first ?? new Date();
  });
  const [today, setToday] = useState(() => dateKey(new Date()));
  useEffect(() => {
    const timer = window.setInterval(
      () => setToday(dateKey(new Date())),
      60000,
    );
    return () => window.clearInterval(timer);
  }, []);
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [sidebarOpen, setSidebarOpen] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 760px)').matches &&
      tasks.some((task) => !taskDate(task)),
  );
  const [assigneeSidebarOpen, setAssigneeSidebarOpen] = useState(false);
  const [calendarId] = useState(
    () =>
      globalThis.crypto?.randomUUID?.() ??
      Date.now().toString(36) + Math.random().toString(36).slice(2),
  );
  const [announcement, setAnnouncement] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const sidebarToggle = useRef<HTMLButtonElement>(null);
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const visibleEntries = entries.filter(({ task }) =>
    selectedAssignees.has(task.assignee ?? UNASSIGNED_ASSIGNEE),
  );

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;
    element.scrollLeft = 0;
    element.scrollTop = 0;
    const first = entriesRef.current
      .filter(({ task }) =>
        selectedAssignees.has(task.assignee ?? UNASSIGNED_ASSIGNEE),
      )
      .map(({ task }) => ({ date: taskDate(task), time: taskTime(task) }))
      .filter(
        ({ date }) =>
          date &&
          date.getFullYear() === month.getFullYear() &&
          date.getMonth() === month.getMonth(),
      )
      .sort(
        (a, b) =>
          a.date!.getTime() - b.date!.getTime() ||
          (a.time ?? '').localeCompare(b.time ?? ''),
      )[0];
    if (!first?.date) return;
    const column = element.querySelector<HTMLElement>(
      '[data-day="' + first.date.getDate() + '"]',
    );
    const row = element.querySelector<HTMLElement>(
      '[data-time-row="' + (first.time ?? '') + '"]',
    );
    const bounds = element.getBoundingClientRect();
    if (column && column.getBoundingClientRect().right > bounds.right) {
      element.scrollLeft =
        column.getBoundingClientRect().left - bounds.left - 76;
    }
    if (row && row.getBoundingClientRect().bottom > bounds.bottom) {
      element.scrollTop = row.getBoundingClientRect().top - bounds.top - 56;
    }
  }, [month, view]);

  function placeTask(id: number, slot: Slot, target?: number, after = false) {
    const date = parseDate(slot.day ?? undefined);
    if (slot.day && !date) return;
    const current = entriesRef.current;
    const entry = current.find((item) => item.id === id);
    if (!entry || target === id) return;
    capturePositions();
    const updated = sameSlot(slotOf(entry.task), slot)
      ? entry
      : { ...entry, task: withSlot(entry.task, slot) };
    const remaining = current.filter((candidate) => candidate.id !== id);
    let index =
      target === undefined
        ? -1
        : remaining.findIndex((candidate) => candidate.id === target);
    if (index >= 0) index += after ? 1 : 0;
    else {
      for (let i = remaining.length - 1; i >= 0; i--) {
        if (sameSlot(slotOf(remaining[i]!.task), slot)) {
          index = i + 1;
          break;
        }
      }
    }
    remaining.splice(index < 0 ? remaining.length : index, 0, updated);
    entriesRef.current = remaining;
    setEntries(remaining);
    onTasksChange(remaining.map((item) => item.task));
    setAnnouncement(
      'Задача «' +
        entry.task.title +
        '» ' +
        (date
          ? 'перемещена на ' + shortDate.format(date)
          : 'перемещена в панель без даты'),
    );
    if (!slot.day) {
      setSidebarOpen(true);
      if (isNarrowScreen()) setAssigneeSidebarOpen(false);
    }
  }

  function toggleUnscheduledSidebar() {
    const next = !sidebarOpen;
    if (next && isNarrowScreen()) setAssigneeSidebarOpen(false);
    setSidebarOpen(next);
  }

  function toggleAssigneeSidebar() {
    const next = !assigneeSidebarOpen;
    if (next && isNarrowScreen()) setSidebarOpen(false);
    setAssigneeSidebarOpen(next);
  }

  function shiftTask(
    id: number,
    slot: Slot,
    siblings: Entry[],
    direction: -1 | 1,
  ) {
    const index = siblings.findIndex((entry) => entry.id === id);
    const neighbor = siblings[index + direction];
    if (index >= 0 && neighbor) placeTask(id, slot, neighbor.id, direction > 0);
  }

  function onDirectionDrop(direction: -1 | 1, id: number) {
    const target =
      view === 'month'
        ? new Date(month.getFullYear(), month.getMonth() + direction, 1)
        : new Date(
            month.getFullYear(),
            month.getMonth(),
            month.getDate() + direction * (view === 'week' ? 7 : 1),
          );
    const entry = entriesRef.current.find((item) => item.id === id);
    const old = entry && slotOf(entry.task);
    const day = parseDate(old?.day ?? undefined)?.getDate() ?? 1;
    const last = new Date(
      target.getFullYear(),
      target.getMonth() + 1,
      0,
    ).getDate();
    placeTask(id, {
      day:
        view === 'month'
          ? dateKey(
              new Date(
                target.getFullYear(),
                target.getMonth(),
                Math.min(day, last),
              ),
            )
          : dateKey(
              new Date(
                target.getFullYear(),
                target.getMonth(),
                target.getDate(),
              ),
            ),
      time: old?.time ?? null,
    });
    setMonth(target);
  }

  const drag = useTaskDrag({
    root,
    scroller,
    entries,
    slotOfEntry: (entry) => slotOf(entry.task),
    placeTask,
    onDirectionDrop,
  });
  const {
    floating,
    draggedId,
    preview,
    drop,
    pointerStart,
    pointerMove,
    onPointerUp,
    onPointerCancel,
    onLostPointerCapture,
    onKeyDown,
    capturePositions,
  } = drag;

  const colors = useRef(new Map<string, string>()).current;
  for (const { task } of entries) {
    if (task.assignee && !colors.has(task.assignee)) {
      colors.set(task.assignee, COLORS[colors.size % COLORS.length]!);
    }
  }

  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const monthDates = Array.from(
    { length: days },
    (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1),
  );
  const weekStart = new Date(
    month.getFullYear(),
    month.getMonth(),
    month.getDate() - ((month.getDay() + 6) % 7),
  );
  const dates =
    view === 'week'
      ? Array.from(
          { length: 7 },
          (_, i) =>
            new Date(
              weekStart.getFullYear(),
              weekStart.getMonth(),
              weekStart.getDate() + i,
            ),
        )
      : view === 'day'
        ? [month]
        : monthDates;
  const monthPrefix = dateKey(month).slice(0, 7);
  const times = new Set(
    Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00'),
  );
  const groups = new Map<string, Entry[]>();
  const unscheduled: Entry[] = [];
  for (const entry of visibleEntries) {
    const slot = slotOf(entry.task);
    if (!slot.day) {
      unscheduled.push(entry);
      continue;
    }
    if (view === 'month' && !slot.day.startsWith(monthPrefix)) continue;
    if (slot.time) times.add(slot.time);
    const key = slot.day + '|' + (slot.time ?? '');
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  const timeRows = [''].concat([...times].sort());

  const previewEntry =
    preview && entries.find((entry) => entry.id === preview.id);

  const canExport = visibleEntries.some(({ task }) => taskDate(task));
  const assigneeFilterCount = assignees.length + (hasUnassigned ? 1 : 0);
  const assigneePanelOpen = assigneeSidebarOpen && assigneeFilterCount > 0;

  async function onExport() {
    const events = visibleEntries.flatMap(({ id, task }) => {
      const slot = slotOf(task);
      return slot.day
        ? [
            {
              id,
              title: task.title,
              assignee: task.assignee,
              date: slot.day,
              time: slot.time ?? undefined,
            },
          ]
        : [];
    });
    if (!events.length) return;
    const result = await exportCalendar(buildCalendar(events, calendarId));
    if (result !== 'cancelled')
      setAnnouncement(
        result === 'shared'
          ? 'Календарь передан в меню обмена'
          : 'Файл календаря скачан',
      );
  }

  return (
    <section
      ref={root}
      className={styles.calendar}
      aria-labelledby='calendar-title'
      onPointerMove={pointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onLostPointerCapture={onLostPointerCapture}
      onKeyDown={onKeyDown}
    >
      <CalendarToolbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleUnscheduledSidebar}
        sidebarToggle={sidebarToggle}
        assigneeSidebarOpen={assigneeSidebarOpen}
        onToggleAssigneeSidebar={toggleAssigneeSidebar}
        assigneeCount={assigneeFilterCount}
        unscheduledCount={unscheduled.length}
        month={month}
        view={view}
        onShiftPeriod={(direction) => {
          setMonth(
            view === 'month'
              ? new Date(month.getFullYear(), month.getMonth() + direction, 1)
              : new Date(
                  month.getFullYear(),
                  month.getMonth(),
                  month.getDate() + direction * (view === 'week' ? 7 : 1),
                ),
          );
        }}
        canExport={canExport}
        onExport={onExport}
      />
      <ViewSwitch view={view} onChange={setView} />
      <div
        className={[
          styles['calendar__workspace'],
          sidebarOpen ? styles['calendar__workspace--sidebar-open'] : '',
          assigneePanelOpen ? styles['calendar__workspace--assignee-open'] : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <UnscheduledSidebar
          items={unscheduled}
          sidebarOpen={sidebarOpen}
          drop={drop}
          draggedId={draggedId}
          colors={colors}
          onHide={() => setSidebarOpen(false)}
          onPointerStart={pointerStart}
          onShift={shiftTask}
        />
        <AssigneeSidebar
          open={assigneePanelOpen}
          assignees={assignees}
          hasUnassigned={hasUnassigned}
          selected={selectedAssignees}
          colors={colors}
          onToggle={onToggleAssignee}
          onToggleAll={onToggleAllAssignees}
          onHide={() => setAssigneeSidebarOpen(false)}
        />
        <div
          ref={scroller}
          className={styles['calendar__scroller']}
          tabIndex={0}
          role='region'
          aria-label='Календарь по датам и времени'
        >
          {view === 'month' ? (
            <MonthView
              monthDates={monthDates}
              shown={visibleEntries}
              today={today}
              draggedId={draggedId}
              colors={colors}
              drop={drop}
              onSelectDay={(date) => {
                setMonth(date);
                setView('day');
              }}
              onPointerStart={pointerStart}
              onShift={shiftTask}
            />
          ) : (
            <TimeGridView
              dates={dates}
              timeRows={timeRows}
              groups={groups}
              today={today}
              view={view}
              draggedId={draggedId}
              colors={colors}
              drop={drop}
              onPointerStart={pointerStart}
              onShift={shiftTask}
            />
          )}
        </div>
      </div>
      {preview && previewEntry && (
        <DragPreview
          floating={floating}
          preview={preview}
          entry={previewEntry}
          colors={colors}
          view={view}
        />
      )}
      <span className={styles['calendar__sr-only']} role='status'>
        {announcement}
      </span>
    </section>
  );
}
