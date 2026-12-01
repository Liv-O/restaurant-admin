import { getUsers } from '@/api/users';
import { useQuery } from '@tanstack/react-query';

export default function useStaff() {
  return useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  });
}
