import type { ListResponse, NewStaffMember, StaffMember } from '@/types';
import { api } from './client';

export async function getUsers(): Promise<StaffMember[]> {
  const response = await api.get<ListResponse<StaffMember>>('/users');
  return response.data.data;
}

export async function createUser(body: NewStaffMember): Promise<StaffMember> {
  const response = await api.post<StaffMember>('/users', body);
  return response.data;
}

export async function updateUser(
  id: string,
  changes: Partial<Pick<StaffMember, 'role' | 'isActive'>>,
): Promise<StaffMember> {
  const response = await api.patch<StaffMember>(`/users/${id}`, changes);
  return response.data;
}
