export type EventStatus =
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'PENDING_REGISTRATION';

export type Event = {
  id: string;
  name: string;
  date: string;
  start_time: string;
  end_time: string | null;
  location: string | null;
  recurring: boolean;
  weekdays: string[];
  status: EventStatus;
  created_at: string;
  group_ids: string[];
  attendance_member_ids: string[];
};

export type Group = {
  id: string;
  name: string;
  type: string;
  weekday: string | null;
  time: string | null;
  recurring_location: string | null;
  leader_id: string | null;
  co_leader_id: string | null;
  active: boolean;
  member_ids: string[];
};

export type Member = {
  id: string;
  name: string;
  tax_id: string | null;
  birth_date: string;
  phone: string | null;
  email: string | null;
  photo_url: string | null;
  category: string;
  age: number;
  status: string;
  presence?: 'FREQUENT' | 'ABSENT';
  attendance_rate?: number;
  registration_date: string;
  group_ids: string[];
};

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
};
