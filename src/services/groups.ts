import { api } from './api';
import type { Group, Page } from './types';

export type GroupListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  type?: string;
  active?: boolean;
};

export async function listGroupsPage(params: GroupListParams = {}) {
  const response = await api.get<Page<Group>>('/groups/', { params });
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

export async function listGroups(params: GroupListParams = {}) {
  const page = await listGroupsPage({ page_size: 200, ...params });
  return page.items;
}

export type GroupCreatePayload = {
  name: string;
  type: string;
  weekday?: string | null;
  time?: string | null;
  recurring_location?: string | null;
  leader_id?: string | null;
  co_leader_id?: string | null;
  member_ids?: string[];
};

export async function createGroup(payload: GroupCreatePayload) {
  const response = await api.post<Group>('/groups/', payload);
  return response.data;
}

export async function getGroup(groupId: string) {
  const response = await api.get<Group>(`/groups/${groupId}`);
  return response.data;
}

export async function updateGroup(groupId: string, payload: Partial<GroupCreatePayload> & { active?: boolean }) {
  const response = await api.patch<Group>(`/groups/${groupId}`, payload);
  return response.data;
}

export async function deleteGroup(groupId: string) {
  await api.delete(`/groups/${groupId}`);
}
