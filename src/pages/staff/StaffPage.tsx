import Modal from '@/components/Modal';
import PageHeader from '@/components/PageHeader';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import FilterChip from '@/components/ui/FilterChip';
import Switch from '@/components/ui/Switch';
import { ROLES } from '@/features/auth/constants';
import useMe from '@/features/auth/useMe';
import { ROLE_TONES } from '@/features/staff/constants';
import RoleForm from '@/features/staff/RoleForm';
import StaffForm from '@/features/staff/StaffForm';
import useCreateStaffMember from '@/features/staff/useCreateStaffMember';
import useStaff from '@/features/staff/useStaff';
import useUpdateStaffMember from '@/features/staff/useUpdateStaffMember';
import type { Role, StaffMember } from '@/types';
import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';

type StaffModal = { mode: 'closed' } | { mode: 'create' } | { mode: 'edit'; member: StaffMember };

const ROLE_FILTERS: ('All' | Role)[] = ['All', ...ROLES];

export default function StaffPage() {
  const { data: staff = [] } = useStaff();
  const { data: me } = useMe();
  const { mutate: updateStaffMember, isPending: isUpdating } = useUpdateStaffMember();
  const { mutate: createStaffMember, isPending: isCreating } = useCreateStaffMember();
  const [roleFilter, setRoleFilter] = useState<'All' | Role>('All');
  const [modal, setModal] = useState<StaffModal>({ mode: 'closed' });

  if (!me) return null;

  const visibleStaff =
    roleFilter === 'All' ? staff : staff.filter((member) => member.role === roleFilter);
  const activeCount = staff.filter((member) => member.isActive).length;

  return (
    <>
      <PageHeader
        title="Staff"
        subtitle={`${staff.length} people · ${activeCount} active`}
        action={
          <Button onClick={() => setModal({ mode: 'create' })}>
            <Plus className="size-4" aria-hidden="true" />
            Add member
          </Button>
        }
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {ROLE_FILTERS.map((role) => (
          <FilterChip
            key={role}
            className="capitalize"
            isActive={roleFilter === role}
            onClick={() => setRoleFilter(role)}
          >
            {role}
          </FilterChip>
        ))}
      </div>

      <Card className="mt-6 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-input text-left text-[11px] tracking-wider text-muted uppercase">
              <th className="px-5 py-3 font-bold">Name</th>
              <th className="px-5 py-3 font-bold">Role</th>
              <th className="px-5 py-3 font-bold">Active</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-input">
            {visibleStaff.map((member) => {
              const isMe = member.id === me.id;
              const initials = member.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();

              return (
                <tr key={member.id} className={member.isActive ? '' : 'opacity-50'}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                        {initials}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="font-semibold text-ink">
                          {member.name}
                          {isMe && (
                            <span className="ml-1.5 text-xs font-normal text-muted">· You</span>
                          )}
                        </span>
                        <span className="truncate text-xs text-muted">{member.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={ROLE_TONES[member.role]} className="capitalize">
                      {member.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Switch
                      checked={member.isActive}
                      disabled={isMe}
                      onChange={(e) => {
                        updateStaffMember({
                          id: member.id,
                          changes: { isActive: e.target.checked },
                        });
                      }}
                      aria-label={`${member.name} is active`}
                    />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      disabled={isMe}
                      aria-label={`Change role of ${member.name}`}
                      onClick={() => setModal({ mode: 'edit', member })}
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visibleStaff.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">No staff members.</p>
        )}
      </Card>

      {/* модалки create / edit — крок 14.7 */}
      {modal.mode === 'create' && (
        <Modal title="Add staff member" onClose={() => setModal({ mode: 'closed' })}>
          <StaffForm
            onSave={(body) => {
              createStaffMember(body, {
                onSuccess: () => {
                  setModal({ mode: 'closed' });
                },
              });
            }}
            isSaving={isCreating}
          />
        </Modal>
      )}
      {modal.mode === 'edit' && (
        <Modal title="Change role" onClose={() => setModal({ mode: 'closed' })}>
          <RoleForm
            onCancel={() => setModal({ mode: 'closed' })}
            member={modal.member}
            onSave={(role) => {
              updateStaffMember(
                {
                  id: modal.member.id,
                  changes: { role },
                },
                { onSuccess: () => setModal({ mode: 'closed' }) },
              );
            }}
            isSaving={isUpdating}
          />
        </Modal>
      )}
    </>
  );
}
