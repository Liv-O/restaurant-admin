import type { Tone } from '@/components/ui/Badge';
import type { Role } from '@/types';

export const ROLE_TONES: Record<Role, Tone> = { admin: 'green', waiter: 'blue', kitchen: 'amber' };
