import { api } from './api';
import type { Event, Page } from './types';

export type EventListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  group_id?: string;
  date_from?: string;
  date_to?: string;
};

export async function listEventsPage(params: EventListParams = {}) {
  const response = await api.get<Page<Event>>('/events/', { params });
  if (Array.isArray(response.data)) {
    return {
      items: response.data,
      total: response.data.length,
      page: params.page ?? 1,
      page_size: params.page_size ?? response.data.length,
    };
  }
  return response.data;
}

export async function listEvents(params: EventListParams = {}) {
  const page = await listEventsPage({ page_size: 200, ...params });
  return page.items;
}

export async function getEvent(eventId: string) {
  const response = await api.get<Event>(`/events/${eventId}`);
  return response.data;
}

export async function saveEventAttendance(eventId: string, memberIds: string[]) {
  const response = await api.patch<Event>(`/events/${eventId}`, {
    attendance_member_ids: memberIds,
  });
  return response.data;
}

export type EventCreatePayload = {
  name: string;
  date: string;
  start_time: string;
  end_time?: string | null;
  location?: string | null;
  recurring?: boolean;
  weekdays?: string[];
  status?: string;
  group_ids?: string[];
  attendance_member_ids?: string[];
};

export async function createEvent(payload: EventCreatePayload) {
  const response = await api.post<Event>('/events/', payload);
  return response.data;
}

export async function updateEvent(eventId: string, payload: Partial<EventCreatePayload>) {
  const response = await api.patch<Event>(`/events/${eventId}`, payload);
  return response.data;
}

export async function deleteEvent(eventId: string) {
  await api.delete(`/events/${eventId}`);
}
