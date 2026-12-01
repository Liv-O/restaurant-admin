import { updateUser } from '@/api/users';
import type { StaffMember } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useUpdateStaffMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changes,
    }: {
      id: string;
      changes: Partial<Pick<StaffMember, 'role' | 'isActive'>>;
    }) => updateUser(id, changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Staff member updated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to update staff member: ${error.message}`);
    },
  });
}
