import { useState } from 'react';
import type { Role, StaffMember } from '@/types';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { ROLES } from '@/features/auth/constants';

type RoleFormProps = {
  member: StaffMember;
  onSave: (role: Role) => void;
  isSaving: boolean;
  onCancel: () => void;
};

const inputClassName =
  'h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none';

export default function RoleForm({ member, onSave, isSaving, onCancel }: RoleFormProps) {
  const [role, setRole] = useState<Role>(member.role);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        {member.name} · {member.email}
      </p>

      <FormField label="Role" errorId="staff-role-error">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          className={inputClassName}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
      </FormField>

      <div className="flex justify-end gap-2.5 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={isSaving || role === member.role} onClick={() => onSave(role)}>
          {isSaving ? 'Saving…' : 'Save role'}
        </Button>
      </div>
    </div>
  );
}
