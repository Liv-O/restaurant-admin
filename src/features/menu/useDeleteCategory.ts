import { deleteCategory } from '@/api/categories';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast.success('Category deleted');
    },
    // 409 here means the category still has dishes, the server explains it
    onError: (error) => toast.error(error.message),
  });
}
