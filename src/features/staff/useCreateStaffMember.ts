import { createUser } from '@/api/users';
import type { NewStaffMember } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function useCreateStaffMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userData: NewStaffMember) => createUser(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Staff member created successfully');
    },
    onError: (error) => {
      toast.error(`Failed to create staff member: ${error.message}`);
    },
  });
}
