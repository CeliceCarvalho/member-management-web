export type CalendarView = 'week' | 'month';

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function todayInManaus() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Manaus', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(value('year'), value('month') - 1, value('day'), 12);
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function addMonths(date: Date, months: number) {
  const next = new Date(date.getFullYear(), date.getMonth() + months, 1, 12);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(date.getDate(), lastDay));
  return next;
}

export function periodStart(date: Date, view: CalendarView) {
  return view === 'month'
    ? new Date(date.getFullYear(), date.getMonth(), 1, 12)
    : addDays(date, -((date.getDay() + 6) % 7));
}

export function calendarDays(date: Date, view: CalendarView) {
  const start = periodStart(periodStart(date, view), 'week');
  const last = view === 'week' ? addDays(start, 6)
    : new Date(date.getFullYear(), date.getMonth() + 1, 0, 12);
  const end = addDays(periodStart(last, 'week'), 6);
  const days: Date[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}
