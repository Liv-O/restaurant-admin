import { deleteDish } from '@/api/dishes';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useDeleteDish() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDish(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast.success('Dish deleted');
    },
    onError: (error) => {
      toast.error(`Error deleting dish: ${error.message}`);
    },
  });
}
