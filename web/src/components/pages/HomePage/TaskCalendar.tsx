import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  CalendarPlus,
  ArrowUp,
  ArrowDown,
  PanelLeft,
  PanelLeftClose,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { buildCalendar, exportCalendar, taskTime } from './calendarExport';
import Button from '../../ui/Button/Button';
import styles from './TaskCalendar.module.scss';

export type MeetingTask = {
  title: string;
  assignee?: string;
  deadline?: string;
  deadlineDate?: string;
  deadlineTime?: string;
};

type Entry = { id: number; task: MeetingTask };
const COLORS = [
  '#f3df98',
  '#98cdf3',
  '#f398e1',
  '#75eed0',
  '#ffb8a5',
  '#c6b5f5',
  '#a8df9b',
  '#f5bc79',
  '#a6d9e8',
  '#eeb1bc',
  '#d2d99a',
  '#b8c5f2',
  '#e5b7f0',
  '#88d5b8',
  '#f1caad',
  '#b3d2c8',
];

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(
    Number(value.slice(0, 4)),
    Number(value.slice(5, 7)) - 1,
    Number(value.slice(8, 10)),
  );
  return dateKey(date) === value ? date : null;
}

function taskDate(task: MeetingTask) {
  return parseDate(task.deadlineDate) ?? parseDate(task.deadline);
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

const weekday = new Intl.DateTimeFormat('ru', { weekday: 'long' });
const shortDate = new Intl.DateTimeFormat('ru', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

type Slot = { day: string | null; time: string | null };
type Drop = Slot & { target?: number; after: boolean; direction?: -1 | 1 };

function slotOf(task: MeetingTask): Slot {
  const date = taskDate(task);
  return {
    day: date ? dateKey(date) : null,
    time: date ? taskTime(task) : null,
  };
}

function sameSlot(a: Slot, b: Slot) {
  return a.day === b.day && a.time === b.time;
}

function withSlot(task: MeetingTask, slot: Slot): MeetingTask {
  const date = parseDate(slot.day ?? undefined);
  return {
    ...task,
    deadlineDate: date ? slot.day! : undefined,
    deadlineTime: date ? (slot.time ?? undefined) : undefined,
    deadline: date ? shortDate.format(date) : undefined,
  };
}

export function TaskCalendar({ tasks }: { tasks: MeetingTask[] }) {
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
  const [calendarId] = useState(
    () =>
      globalThis.crypto?.randomUUID?.() ??
      Date.now().toString(36) + Math.random().toString(36).slice(2),
  );
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const floating = useRef<HTMLDivElement>(null);
  const sidebarToggle = useRef<HTMLButtonElement>(null);
  const positions = useRef<Map<number, DOMRect> | null>(null);
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const [announcement, setAnnouncement] = useState('');
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [preview, setPreview] = useState<{
    id: number;
    width: number;
    x: number;
    y: number;
  } | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const drag = useRef<{
    id: number;
    pointerId: number;
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    width: number;
    active: boolean;
    drop: Drop | null;
  } | null>(null);

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;
    element.scrollLeft = 0;
    element.scrollTop = 0;
    const first = entriesRef.current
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

  function capturePositions() {
    if (
      !root.current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const rects = new Map<number, DOMRect>();
    root.current
      .querySelectorAll<HTMLElement>('[data-task-id]')
      .forEach((item) => {
        rects.set(Number(item.dataset.taskId), item.getBoundingClientRect());
      });
    if (drag.current?.active && floating.current) {
      rects.set(drag.current.id, floating.current.getBoundingClientRect());
    }
    positions.current = rects;
  }

  useLayoutEffect(() => {
    const previous = positions.current;
    positions.current = null;
    if (!previous || !root.current) return;
    root.current
      .querySelectorAll<HTMLElement>('[data-task-id]')
      .forEach((item) => {
        const before = previous.get(Number(item.dataset.taskId));
        if (!before) return;
        const after = item.getBoundingClientRect();
        const x = before.left - after.left;
        const y = before.top - after.top;
        if (Math.abs(x) + Math.abs(y) > 1) {
          item.animate(
            [
              { transform: 'translate(' + x + 'px, ' + y + 'px)' },
              { transform: 'translate(0, 0)' },
            ],
            { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
          );
        }
      });
  }, [entries]);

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
  for (const entry of entries) {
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

  function placeTask(id: number, slot: Slot, target?: number, after = false) {
    const date = parseDate(slot.day ?? undefined);
    if (slot.day && !date) return;
    const entry = entriesRef.current.find((item) => item.id === id);
    if (!entry || target === id) return;
    capturePositions();
    setEntries((current) => {
      const item = current.find((candidate) => candidate.id === id);
      if (!item) return current;
      const updated = sameSlot(slotOf(item.task), slot)
        ? item
        : { ...item, task: withSlot(item.task, slot) };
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
      return remaining;
    });
    setAnnouncement(
      'Задача «' +
        entry.task.title +
        '» ' +
        (date
          ? 'перемещена на ' + shortDate.format(date)
          : 'перемещена в панель без даты'),
    );
    if (!slot.day) setSidebarOpen(true);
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

  function pointerStart(event: PointerEvent<HTMLElement>, id: number) {
    if (event.button !== 0 || drag.current) return;
    const target = event.target as Element;
    const handle = target.closest('[data-drag-handle]');
    if (
      !handle &&
      (target.closest('button, input, form, a') ||
        event.pointerType === 'touch')
    )
      return;
    if (!root.current) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    root.current.setPointerCapture(event.pointerId);
    drag.current = {
      id,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      active: false,
      drop: null,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
    };
  }

  function pointerMove(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (
      !current.active &&
      Math.hypot(event.clientX - current.x, event.clientY - current.y) < 4
    )
      return;
    const x = event.clientX - current.offsetX;
    const y = event.clientY - current.offsetY;
    if (!current.active) {
      current.active = true;
      setDraggedId(current.id);
        setPreview({ id: current.id, width: current.width, x, y });
    }
    event.preventDefault();
    if (floating.current)
      floating.current.style.transform =
        'translate3d(' + x + 'px,' + y + 'px,0)';
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const monthTarget = hit?.closest<HTMLElement>('[data-month-direction]');
    const area = hit?.closest<HTMLElement>('[data-drop-day]');
    const item = hit?.closest<HTMLElement>('[data-task-id]');
    let next: Drop | null = null;
    if (monthTarget) {
      next = {
        day: null,
        time: null,
        after: false,
        direction: Number(monthTarget.dataset.monthDirection) as -1 | 1,
      };
    } else if (area) {
      const rect = item?.getBoundingClientRect();
      next = {
        day:
          area.dataset.dropDay === 'unscheduled' ? null : area.dataset.dropDay!,
        time:
          area.dataset.dateOnly === 'true'
            ? slotOf(entriesRef.current.find((e) => e.id === current.id)!.task)
                .time
            : area.dataset.dropTime || null,
        target: item ? Number(item.dataset.taskId) : undefined,
        after: rect ? event.clientY > rect.top + rect.height / 2 : false,
      };
    }
    current.drop = next;
    setDrop(next);
    const scroll = scroller.current;
    if (scroll) {
      const rect = scroll.getBoundingClientRect();
      if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
        if (event.clientX > rect.right - 32 && event.clientX <= rect.right)
          scroll.scrollLeft += 18;
        else if (event.clientX < rect.left + 32 && event.clientX >= rect.left)
          scroll.scrollLeft -= 18;
      }
      if (event.clientX >= rect.left && event.clientX <= rect.right) {
        if (event.clientY > rect.bottom - 32 && event.clientY <= rect.bottom)
          scroll.scrollTop += 18;
        else if (event.clientY < rect.top + 32 && event.clientY >= rect.top)
          scroll.scrollTop -= 18;
      }
    }
  }

  function finishDrag(cancel = false) {
    const current = drag.current;
    if (!current) return;
    if (!cancel && current.active && current.drop) {
      if (current.drop.direction) {
        const target =
          view === 'month'
            ? new Date(
                month.getFullYear(),
                month.getMonth() + current.drop.direction,
                1,
              )
            : new Date(
                month.getFullYear(),
                month.getMonth(),
                month.getDate() +
                  current.drop.direction * (view === 'week' ? 7 : 1),
              );
        const entry = entriesRef.current.find((item) => item.id === current.id);
        const old = entry && slotOf(entry.task);
        const day = parseDate(old?.day ?? undefined)?.getDate() ?? 1;
        const last = new Date(
          target.getFullYear(),
          target.getMonth() + 1,
          0,
        ).getDate();
        placeTask(current.id, {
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
      } else
        placeTask(
          current.id,
          current.drop,
          current.drop.target,
          current.drop.after,
        );
    }
    drag.current = null;
    setPreview(null);
    setDraggedId(null);
    setDrop(null);
    if (root.current?.hasPointerCapture(current.pointerId))
      root.current.releasePointerCapture(current.pointerId);
  }

  function renderCard(
    entry: Entry,
    slot: Slot,
    siblings: Entry[],
    floatingCard = false,
  ) {
    const { id, task } = entry;
    const index = siblings.findIndex((item) => item.id === id);
    const marked = drop?.target === id;
    return (
      <li
        key={id}
        data-task-id={floatingCard ? undefined : id}
        className={[
          styles.taskItem,
          marked ? (drop.after ? styles.insertAfter : styles.insertBefore) : '',
        ].join(' ')}
      >
        <article
          className={styles.card}
          onPointerDown={
            floatingCard ? undefined : (event) => pointerStart(event, id)
          }
        >
          <div className={styles.cardHeader}>
            <span
              className={styles.assignee}
              style={{
                backgroundColor: colors.get(task.assignee ?? '') ?? '#d6d6d6',
              }}
            >
              {task.assignee || 'Без исполнителя'}
            </span>
            <div className={styles.cardActions}>
              <Button
                className={styles.iconButton}
                aria-disabled={index <= 0}
                onClick={() => shiftTask(id, slot, siblings, -1)}
                aria-label={'Выше: ' + task.title}
                title='Выше'
              >
                <ArrowUp size={16} aria-hidden='true' />
              </Button>
              <Button
                className={styles.iconButton}
                aria-disabled={index >= siblings.length - 1}
                onClick={() => shiftTask(id, slot, siblings, 1)}
                aria-label={'Ниже: ' + task.title}
                title='Ниже'
              >
                <ArrowDown size={16} aria-hidden='true' />
              </Button>
              <span className={styles.grip} data-drag-handle aria-hidden='true'>
                <GripVertical size={19} />
              </span>
            </div>
          </div>
          <h4 className={styles.taskTitle}>{task.title}</h4>
        </article>
      </li>
    );
  }

  function list(items: Entry[], slot: Slot) {
    const visible = items.filter((item) => item.id !== draggedId);
    if (!visible.length) return null;
    return (
      <ul
        className={styles.taskList}
        aria-label={slot.day ? 'Задачи на это время' : 'Задачи без даты'}
      >
        {visible.map((entry) => renderCard(entry, slot, visible))}
      </ul>
    );
  }

  function monthButton(direction: -1 | 1) {
    const Icon = direction < 0 ? ChevronLeft : ChevronRight;
    return (
      <Button
        className={styles.iconButton}
        aria-label={
          (direction < 0 ? 'Назад: ' : 'Вперёд: ') +
          (view === 'month' ? 'месяц' : view === 'week' ? 'неделя' : 'день')
        }
        onClick={() =>
          setMonth(
            view === 'month'
              ? new Date(month.getFullYear(), month.getMonth() + direction, 1)
              : new Date(
                  month.getFullYear(),
                  month.getMonth(),
                  month.getDate() + direction * (view === 'week' ? 7 : 1),
                ),
          )
        }
        data-month-direction={direction}
      >
        <Icon size={22} strokeWidth={1.8} aria-hidden='true' />
      </Button>
    );
  }

  const previewEntry =
    preview && entries.find((entry) => entry.id === preview.id);
  return (
    <section
      ref={root}
      className={styles.calendar}
      aria-labelledby='calendar-title'
      onPointerMove={pointerMove}
      onPointerUp={() => finishDrag()}
      onPointerCancel={() => finishDrag(true)}
      onLostPointerCapture={() => {
        if (drag.current) finishDrag(true);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && drag.current) finishDrag(true);
      }}
    >
      <header className={styles.calendarHeader}>
        <div className={styles.toolbar}>
          <Button
            ref={sidebarToggle}
            className={styles.sidebarToggle}
            aria-expanded={sidebarOpen}
            aria-controls='unscheduled-sidebar'
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-drop-day={sidebarOpen ? undefined : 'unscheduled'}
          >
            {sidebarOpen ? (
              <PanelLeftClose size={20} aria-hidden='true' />
            ) : (
              <PanelLeft size={20} aria-hidden='true' />
            )}
            Без даты ({unscheduled.length})
          </Button>
          <nav
            className={styles.navigation}
            aria-label='Навигация по календарю'
          >
            {monthButton(-1)}
            <span aria-live='polite'>
              {new Intl.DateTimeFormat('ru', {
                ...(view === 'day' ? { day: 'numeric' as const } : {}),
                month: 'long',
                year: 'numeric',
              })
                .format(month)
                .replace(/\s*г\.$/, '')}
            </span>
            {monthButton(1)}
          </nav>
          <Button
            className={styles.exportButton}
            disabled={!entries.some(({ task }) => taskDate(task))}
            onClick={async () => {
              const events = entries.flatMap(({ id, task }) => {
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
              const result = await exportCalendar(
                buildCalendar(events, calendarId),
              );
              if (result !== 'cancelled')
                setAnnouncement(
                  result === 'shared'
                    ? 'Календарь передан в меню обмена'
                    : 'Файл календаря скачан',
                );
            }}
          >
            <CalendarPlus size={19} aria-hidden='true' /> В календарь
          </Button>
        </div>
      </header>
      <div className={styles.viewSwitch} aria-label='Вид календаря'>
        {(
          [
            ['month', 'Месяц'],
            ['week', 'Неделя'],
            ['day', 'День'],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            aria-pressed={view === key}
            onClick={() => setView(key)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className={styles.workspace} data-sidebar-open={sidebarOpen}>
        <div
          className={styles.sidebarSlot}
          inert={!sidebarOpen}
          aria-hidden={!sidebarOpen}
        >
          <aside
            id='unscheduled-sidebar'
            className={
              styles.sidebar +
              (drop && !drop.direction && drop.day === null
                ? ' ' + styles.dropTarget
                : '')
            }
            aria-labelledby='unscheduled-title'
            data-drop-day='unscheduled'
          >
            <div className={styles.sidebarHeader}>
              <h3 id='unscheduled-title'>Без даты</h3>
              <Button
                className={styles.iconButton}
                onClick={() => {
                  setSidebarOpen(false);
                  sidebarToggle.current?.focus();
                }}
                aria-label='Скрыть панель'
              >
                <PanelLeftClose size={20} aria-hidden='true' />
              </Button>
            </div>
            {unscheduled.length ? (
              list(unscheduled, { day: null, time: null })
            ) : (
              <p className={styles.empty}>Перетащите сюда задачу без даты.</p>
            )}
          </aside>
        </div>
        <div
          ref={scroller}
          className={styles.scroller}
          tabIndex={0}
          role='region'
          aria-label='Календарь по датам и времени'
        >
          {view === 'month' ? (
            <div className={styles.monthGrid}>
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
                <div key={d} className={styles.weekdayLabel}>
                  {d}
                </div>
              ))}
              {Array.from(
                { length: (monthDates[0]!.getDay() + 6) % 7 },
                (_, i) => (
                  <div key={'blank' + i} className={styles.blankDay} />
                ),
              )}
              {monthDates.map((date) => {
                const day = dateKey(date);
                const items = entries.filter((e) => slotOf(e.task).day === day);
                return (
                  <div
                    key={day}
                    className={styles.monthDay}
                    data-drop-day={day}
                    data-today={day === today}
                    data-date-only='true'
                  >
                    <Button
                      className={styles.daySelect}
                      onClick={() => {
                        setMonth(date);
                        setView('day');
                      }}
                    >
                      <time
                        dateTime={day}
                        aria-current={day === today ? 'date' : undefined}
                      >
                        {date.getDate()}
                      </time>
                    </Button>
                    {items.map((e) => (
                      <div key={e.id} className={styles.monthEntry}>
                        {list([e], slotOf(e.task))}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <table
              className={styles.table}
              style={{
                width: view === 'day' ? '100%' : 76 + dates.length * 300,
              }}
            >
              <caption className={styles.srOnly}>
                Задачи по датам и времени
              </caption>
              <colgroup>
                <col style={{ width: 100 }} />
                {dates.map((date) => (
                  <col
                    key={dateKey(date)}
                    style={{ width: view === 'day' ? undefined : 300 }}
                  />
                ))}
              </colgroup>
              <thead>
                <tr>
                  <th scope='col' className={styles.corner}>
                    Время
                  </th>
                  {dates.map((date) => (
                    <th
                      key={dateKey(date)}
                      scope='col'
                      data-day={date.getDate()}
                      data-today={dateKey(date) === today}
                      aria-current={
                        dateKey(date) === today ? 'date' : undefined
                      }
                    >
                      <div className={styles.dateHeader}>
                        <time dateTime={dateKey(date)}>{date.getDate()}</time>
                        <span>{weekday.format(date)}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeRows.map((time) => (
                  <tr key={time || 'none'} data-time-row={time}>
                    <th scope='row' className={styles.timeHeader}>
                      {time ? <time dateTime={time}>{time}</time> : 'Весь день'}
                    </th>
                    {dates.map((date) => {
                      const day = dateKey(date);
                      const items = groups.get(day + '|' + time) ?? [];
                      const active =
                        !drop?.direction &&
                        drop?.day === day &&
                        drop.time === (time || null);
                      return (
                        <td
                          key={day}
                          data-drop-day={day}
                          data-today={day === today}
                          data-drop-time={time}
                          className={active ? styles.dropTarget : undefined}
                        >
                          {list(items, { day, time: time || null })}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {preview &&
        previewEntry &&
        createPortal(
          <div
            ref={floating}
            className={
              styles.floating +
              (view === 'month' ? ' ' + styles.monthCompact : '')
            }
            aria-hidden='true'
            inert
            style={{
              width: preview.width,
              transform:
                'translate3d(' + preview.x + 'px,' + preview.y + 'px,0)',
            }}
          >
            <ul className={styles.taskList}>
              {renderCard(
                previewEntry,
                slotOf(previewEntry.task),
                [previewEntry],
                true,
              )}
            </ul>
          </div>,
          document.body,
        )}
      <span className={styles.srOnly} role='status'>
        {announcement}
      </span>
    </section>
  );
}
