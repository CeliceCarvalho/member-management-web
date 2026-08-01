import type { Event } from '../services/types';

export function formatDateParts(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  return {
    month: parsed.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase(),
    day: parsed.toLocaleDateString('pt-BR', { day: '2-digit' }),
  };
}

export function formatTimeRange(startTime: string, endTime: string | null) {
  const start = startTime.slice(0, 5);
  const end = endTime?.slice(0, 5);
  return end ? `${start} - ${end}` : start;
}

export function isEventHappeningNow(event: Event) {
  if (event.status === 'IN_PROGRESS') {
    return true;
  }

  const now = new Date();
  const start = new Date(`${event.date}T${event.start_time}`);
  const end = event.end_time ? new Date(`${event.date}T${event.end_time}`) : null;

  if (Number.isNaN(start.getTime())) {
    return false;
  }

  return end ? now >= start && now <= end : now >= start;
}

export function findPreferredEvent(events: Event[]) {
  const running = events.find(isEventHappeningNow);

  if (running) {
    return { event: running, reason: 'Evento em andamento' };
  }

  const latest = [...events].sort((a, b) => {
    const first = new Date(`${a.date}T${a.start_time}`).getTime();
    const second = new Date(`${b.date}T${b.start_time}`).getTime();
    return second - first;
  })[0];

  return latest ? { event: latest, reason: 'Último evento' } : null;
}
