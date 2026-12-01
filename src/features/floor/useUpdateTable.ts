import { updateTable } from '@/api/tables';
import type { TableBody } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useUpdateTable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<TableBody> }) =>
      updateTable(id, changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      // Stats show tablesTotal, so they change too
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Table updated');
    },
    onError: (error) => {
      toast.error(`Error updating table: ${error.message}`);
    },
  });
}
