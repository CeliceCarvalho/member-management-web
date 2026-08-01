import { api } from './api';

export type ImageUploadResponse = {
  object_name: string;
  url: string;
};

export async function uploadMemberPhoto(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<ImageUploadResponse>('/uploads/member-photo', formData);
  return response.data;
}
