import { createTable } from '@/api/tables';
import type { TableBody } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useCreateTable() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: TableBody) => createTable(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      // Stats show tablesTotal, so they change too
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Table added');
    },
    onError: (error) => {
      toast.error(`Error adding table: ${error.message}`);
    },
  });
}
