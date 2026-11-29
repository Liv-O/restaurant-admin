import type { Role } from '@/types';
import useMe from './useMe';

export default function useHasRole(roles: Role[]): boolean {
  const { data: me } = useMe();
  return !!me && roles.includes(me.role);
}
