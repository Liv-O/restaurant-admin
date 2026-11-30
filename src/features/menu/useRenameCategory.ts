import { renameCategory } from '@/api/categories';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useRenameCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameCategory(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      // Dishes carry category.name, so they must be refetched too
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast.success('Category renamed');
    },
    onError: (error) => toast.error(error.message),
  });
}
