import { deleteTable } from '@/api/tables';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useDeleteTable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTable(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      // Stats show tablesTotal, so they change too
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Table deleted');
    },
    onError: (error) => {
      toast.error(`Error deleting table: ${error.message}`);
    },
  });
}
