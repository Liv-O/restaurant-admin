import type { Category } from '@/types';
import { api } from './client';

export async function createCategory(name: string): Promise<Category> {
  const response = await api.post<Category>('/categories', { name });
  return response.data;
}

export async function renameCategory(id: string, name: string): Promise<Category> {
  const response = await api.patch<Category>(`/categories:${id}`, { name });
  return response.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete<Category>(`/categories:${id}`);
}
