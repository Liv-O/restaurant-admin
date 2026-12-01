import z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NewStaffMember } from '@/types';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { ROLES } from '@/features/auth/constants';

type StaffFormProps = { onSave: (body: NewStaffMember) => void; isSaving: boolean };

const staffFormSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name'),
  email: z.email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
  role: z.enum(ROLES),
});

type StaffValues = z.infer<typeof staffFormSchema>;

// Waiters are the role that gets added most often
const defaultValues: StaffValues = {
  name: '',
  email: '',
  password: '',
  role: 'waiter',
};

const inputClassName =
  'h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft';

export default function StaffForm({ onSave, isSaving }: StaffFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffValues>({
    defaultValues,
    resolver: zodResolver(staffFormSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
      <FormField label="Name" error={errors.name?.message} errorId="staff-name-error">
        <input
          className={inputClassName}
          aria-invalid={!!errors.name}
          aria-describedby="staff-name-error"
          {...register('name')}
        />
      </FormField>

      <FormField label="Email" error={errors.email?.message} errorId="staff-email-error">
        <input
          type="email"
          autoComplete="off"
          className={inputClassName}
          aria-invalid={!!errors.email}
          aria-describedby="staff-email-error"
          {...register('email')}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3.5">
        <FormField label="Password" error={errors.password?.message} errorId="staff-password-error">
          <input
            type="password"
            autoComplete="new-password"
            className={inputClassName}
            aria-invalid={!!errors.password}
            aria-describedby="staff-password-error"
            {...register('password')}
          />
        </FormField>

        <FormField label="Role" error={errors.role?.message} errorId="staff-role-error">
          <select
            className={inputClassName}
            aria-invalid={!!errors.role}
            aria-describedby="staff-role-error"
            {...register('role')}
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-line pt-4">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Add member'}
        </Button>
      </div>
    </form>
  );
}
