import { updateDish } from '@/api/dishes';
import type { DishBody } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useUpdateDish() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<DishBody> }) =>
      updateDish(id, changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast.success('Dish updated');
    },
    onError: (error) => {
      toast.error(`Error updating dish: ${error.message}`);
    },
  });
}
