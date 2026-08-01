import { api } from './api';

export type EventAttendanceReport = {
  event_id: string;
  generated_at: string;
  total_present: number;
  attendance_rate: number;
};

export type MemberAttendanceReport = {
  member_id: string;
  generated_at: string;
  total_present: number;
  attendance_rate: number;
  total_events: number;
};

export type GroupAttendanceReport = {
  group_id: string;
  generated_at: string;
  total_present: number;
  attendance_rate: number;
  total_members: number;
  total_events: number;
};

export type EventMonthlySummary = {
  generated_at: string;
  year: number;
  month: number;
  total_events: number;
  previous_month_total_events: number;
  total_events_change_percent: number;
  average_attendance_rate: number;
};

export type MembersSummary = {
  generated_at: string;
  total_active_members: number;
  new_visitors_this_month: number;
  weekly_average_attendance_rate: number;
};

export async function getEventAttendanceReport(eventId: string) {
  const response = await api.get<EventAttendanceReport>(`/reports/attendance/by-event/${eventId}`);
  return response.data;
}

export async function getMemberAttendanceReport(memberId: string) {
  const response = await api.get<MemberAttendanceReport>(`/reports/attendance/by-member/${memberId}`);
  return response.data;
}

export async function getGroupAttendanceReport(groupId: string) {
  const response = await api.get<GroupAttendanceReport>(`/reports/attendance/by-group/${groupId}`);
  return response.data;
}

export async function getEventMonthlySummary() {
  const response = await api.get<EventMonthlySummary>('/reports/events/monthly-summary');
  return response.data;
}

export async function getMembersSummary() {
  const response = await api.get<MembersSummary>('/reports/members/summary');
  return response.data;
}
