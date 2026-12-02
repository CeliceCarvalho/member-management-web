import { api } from './api';
import type { Member, Page } from './types';

export type MemberListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
  group_id?: string;
};

export async function listMembersPage(params: MemberListParams = {}) {
  const response = await api.get<Page<Member>>('/members/', { params });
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

export async function listMembers(params: MemberListParams = {}) {
  const page = await listMembersPage({ page_size: 200, ...params });
  return page.items;
}

export async function getMember(memberId: string) {
  const response = await api.get<Member>(`/members/${memberId}`);
  return response.data;
}

export type MemberCreatePayload = {
  name: string;
  tax_id?: string | null;
  birth_date: string;
  phone?: string | null;
  email?: string | null;
  photo_url?: string | null;
  category: string;
  group_ids?: string[];
};

export async function createMember(payload: MemberCreatePayload) {
  const response = await api.post<Member>('/members/', payload);
  return response.data;
}

export async function createMemberWithPhoto(payload: MemberCreatePayload, photo?: File | null) {
  const formData = new FormData();
  formData.append('name', payload.name);
  if (payload.tax_id) formData.append('tax_id', payload.tax_id);
  formData.append('birth_date', payload.birth_date);
  formData.append('category', payload.category);

  if (payload.phone) formData.append('phone', payload.phone);
  if (payload.email) formData.append('email', payload.email);
  if (payload.photo_url) formData.append('photo_url', payload.photo_url);
  payload.group_ids?.forEach((groupId) => formData.append('group_ids', groupId));
  if (photo) formData.append('photo', photo);

  const response = await api.post<Member>('/members/', formData);
  return response.data;
}

export async function updateMember(memberId: string, payload: Partial<MemberCreatePayload> & { status?: string }) {
  const response = await api.patch<Member>(`/members/${memberId}`, payload);
  return response.data;
}

export async function deleteMember(memberId: string) {
  await api.delete(`/members/${memberId}`);
}
