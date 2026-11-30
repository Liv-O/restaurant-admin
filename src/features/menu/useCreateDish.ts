import { createDish } from '@/api/dishes';
import type { DishBody } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useCreateDish() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: DishBody) => createDish(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      toast.success('Dish added');
    },
    onError: (error) => {
      toast.error(`Error adding dish: ${error.message}`);
    },
  });
}
