import z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Table, TableBody, Zone } from '@/types';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import { ZONES, ZONES_LABELS } from './constants';

type TableFormProps = {
  table?: Table;
  defaultZone: Zone;
  onSave: (body: TableBody) => void;
  isSaving: boolean;
  onBack: () => void;
  onDelete?: () => void;
};

const tableFormSchema = z.object({
  number: z
    .number({ error: 'Enter a table number' })
    .int('Whole number only')
    .positive('Must be above 0'),
  seats: z
    .number({ error: 'Enter the number of seats' })
    .int('Whole number only')
    .positive('Must be above 0')
    .max(20, 'At most 20 seats'),
  zone: z.enum(ZONES),
});

type TableValues = z.infer<typeof tableFormSchema>;

const inputClassName =
  'h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft';

export default function TableForm({
  table,
  defaultZone,
  onSave,
  isSaving,
  onBack,
  onDelete,
}: TableFormProps) {
  const defaultValues: TableValues = {
    number: table?.number ?? Number.NaN,
    seats: table?.seats ?? Number.NaN,
    zone: table?.zone ?? defaultZone,
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TableValues>({
    defaultValues,
    resolver: zodResolver(tableFormSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3.5">
        <FormField label="Table number" error={errors.number?.message} errorId="table-number-error">
          <input
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            className={inputClassName}
            aria-invalid={!!errors.number}
            aria-describedby="table-number-error"
            {...register('number', { valueAsNumber: true })}
          />
        </FormField>

        <FormField label="Seats" error={errors.seats?.message} errorId="table-seats-error">
          <input
            type="number"
            min="1"
            max="20"
            step="1"
            inputMode="numeric"
            className={inputClassName}
            aria-invalid={!!errors.seats}
            aria-describedby="table-seats-error"
            {...register('seats', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <FormField label="Zone" error={errors.zone?.message} errorId="table-zone-error">
        <select
          className={inputClassName}
          aria-invalid={!!errors.zone}
          aria-describedby="table-zone-error"
          {...register('zone')}
        >
          {ZONES.map((zone) => (
            <option key={zone} value={zone}>
              {ZONES_LABELS[zone]}
            </option>
          ))}
        </select>
      </FormField>

      <div className="flex justify-end gap-2.5 border-t border-line pt-4">
        {onDelete && (
          <Button variant="danger-ghost" className="mr-auto" onClick={onDelete}>
            Delete table
          </Button>
        )}
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : table ? 'Save changes' : 'Add table'}
        </Button>
      </div>
    </form>
  );
}
