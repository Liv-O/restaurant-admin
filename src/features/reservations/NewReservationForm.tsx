import Button from '@/components/ui/Button';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import FormField from '@/components/ui/FormField';
import { differenceInMinutes, format, isBefore, parse } from 'date-fns';
import { RESERVATION_DURATION_MINUTES, TIME_SLOTS } from './constants';
import useReservations from './useReservations';
import type { Reservation } from '@/types';
import useTables from '../floor/useTables';
import { ZONES_LABELS } from '../floor/constants';

const MIN_QTY = 1;
const MAX_QTY = 20;

// date 'yyyy-MM-dd' + time 'HH:mm' → Date; undefined while either field is empty
function toDateTime(date: string | undefined, time: string | undefined): Date | undefined {
  if (!date || !time) return undefined;
  return parse(`${date} ${time}`, 'yyyy-MM-dd HH:mm', new Date());
}

type NewReservationFormProps = {
  onClose: () => void;
  chosenDate: Date;
  onSave: (data: Omit<Reservation, 'id'>) => void;
  isPending?: boolean;
  reservationData?: Reservation;
};

const newReservationSchema = z
  .object({
    guestName: z
      .string()
      .trim()
      .min(1, 'Guest name is required')
      .min(2, 'Guest name must be at least 2 characters')
      .max(100, 'Guest name must be at most 100 characters'),
    guestPhone: z
      .string()
      .regex(
        /^\+?(\d{1,3})?[-.\s]?\(?\d{1,4}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/,
        'Invalid phone number',
      ),
    date: z.string().min(1, 'Pick a date'),
    time: z.string().min(1, 'Pick a time'),
    partySize: z
      .number()
      .int()
      .min(MIN_QTY, `At least ${MIN_QTY}`)
      .max(MAX_QTY, `No more than ${MAX_QTY}`),
    tableId: z.string().optional(),
    status: z.enum(['pending', 'confirmed']),
    note: z.string().max(200, 'Note must be at most 200 characters').optional(),
  })
  .refine(
    ({ date, time }) => {
      const dateTime = toDateTime(date, time);
      if (!dateTime) return true; // порожні поля вже ловлять .min(1) вище
      return !isBefore(dateTime, new Date());
    },
    { error: 'This time has already passed', path: ['time'] },
  );

type NewReservationValues = z.infer<typeof newReservationSchema>;

export default function NewReservationForm({
  onClose,
  chosenDate,
  onSave,
  reservationData,
  isPending = false,
}: NewReservationFormProps) {
  let defaultValues: NewReservationValues = {
    guestName: '',
    guestPhone: '',
    date: format(chosenDate, 'yyyy-MM-dd'),
    time: '',
    partySize: 2,
    tableId: '',
    status: 'pending',
    note: '',
  };
  if (reservationData) {
    defaultValues = {
      guestName: reservationData.guestName,
      guestPhone: reservationData.phone,
      date: format(reservationData.startsAt, 'yyyy-MM-dd'),
      time: format(reservationData.startsAt, 'HH:mm'),
      partySize: reservationData.guests,
      tableId: reservationData.tableId ?? '',
      status: reservationData.status as 'pending' | 'confirmed',
      note: reservationData.note ?? '',
    };
  }

  const {
    register, // підключити поле
    handleSubmit, // обгортка для сабміту
    formState: { errors },

    control, // підглянути значення поля
    setValue, // змінити значення поля з коду
    setError, // показати свою помилку на полі, як від Zod
  } = useForm<NewReservationValues>({ defaultValues, resolver: zodResolver(newReservationSchema) });

  const { data: tables = [] } = useTables();
  const quantity = useWatch({ control, name: 'partySize' });
  const selectedTableId = useWatch({ control, name: 'tableId' });
  const selectedTable = tables.find((table) => table.id === selectedTableId);
  const isTableTooSmall = !!selectedTable && selectedTable.seats < quantity;

  const { data: reservations = [] } = useReservations();
  const date = useWatch({ control, name: 'date' });
  const time = useWatch({ control, name: 'time' });
  const chosenDateTime = toDateTime(date, time);

  // tableId → start of the booking that overlaps the chosen time
  const bookedTables = new Map<string, string>();
  if (chosenDateTime) {
    for (const r of reservations) {
      const isActive = r.status === 'pending' || r.status === 'confirmed';
      const isOtherReservation = r.id !== reservationData?.id; // не конфліктувати з собою
      const overlaps =
        Math.abs(differenceInMinutes(r.startsAt, chosenDateTime)) < RESERVATION_DURATION_MINUTES;
      if (isActive && isOtherReservation && r.tableId && overlaps) {
        bookedTables.set(r.tableId, r.startsAt);
      }
    }
  }

  function onSubmit(data: NewReservationValues) {
    if (selectedTable && selectedTable.seats < data.partySize) {
      setError('tableId', {
        message: `Table T${selectedTable.number} seats only ${selectedTable.seats}`,
      });
      return; // не зберігаємо
    }
    // The table could have been picked before the time changed: a disabled option stays selected
    if (data.tableId && bookedTables.has(data.tableId)) {
      setError('tableId', { message: 'This table is booked at that time' });
      return;
    }

    const newReservation: Omit<Reservation, 'id'> = {
      tableId: data.tableId || null,
      guestName: data.guestName,
      phone: data.guestPhone,
      guests: data.partySize,
      // schema guarantees both fields are filled here
      startsAt: toDateTime(data.date, data.time)!.toISOString(),
      status: data.status,
      note: data.note || null,
    };

    onSave(newReservation);
  }

  // Keep the reservation's current table even if it's too small now,
  // otherwise the select silently falls back to "No table" and saving drops it.
  const suitableTables = tables.filter(
    (table) => table.seats >= quantity || table.id === reservationData?.tableId,
  );
  function changeQuantity(delta: number) {
    setValue('partySize', quantity + delta, { shouldValidate: true });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3.5">
        <FormField label="Guest Name *" error={errors.guestName?.message} errorId="guestName-error">
          <input
            className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
            aria-describedby="guestName-error"
            aria-invalid={!!errors.guestName}
            placeholder="Enter guest name"
            {...register('guestName')}
          />
        </FormField>

        <FormField
          label="Guest Phone *"
          error={errors.guestPhone?.message}
          errorId="guestPhone-error"
        >
          <input
            className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
            aria-describedby="guestPhone-error"
            aria-invalid={!!errors.guestPhone}
            placeholder="Enter guest phone"
            {...register('guestPhone')}
          />
        </FormField>

        <FormField label="Date *" error={errors.date?.message} errorId="date-error">
          <input
            className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
            aria-describedby="date-error"
            aria-invalid={!!errors.date}
            type="date"

            min={format(new Date(), 'yyyy-MM-dd')}

            {...register('date')}
          />
        </FormField>
        <FormField label="Time *" error={errors.time?.message} errorId="time-error">
          <select
            className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
            aria-describedby="time-error"
            aria-invalid={!!errors.time}
            {...register('time')}
          >
            <option value="" disabled>
              Select time
            </option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </FormField>
        <div className="flex flex-col gap-1.5">
          <span id="partySize-label" className="text-[13px] font-bold">
            Party Size *
          </span>
          <div
            className="flex h-11 items-center overflow-hidden rounded-[10px] border border-input"
            aria-labelledby="partySize-label"
            role="group"
          >
            <button
              type="button"
              aria-label="Fewer guests"
              className="size-11 shrink-0 bg-bg text-center font-bold disabled:cursor-not-allowed disabled:opacity-40"
              onClick={() => changeQuantity(-1)}
              disabled={quantity <= MIN_QTY}
            >
              -
            </button>
            <span
              aria-live="polite"
              className="flex-1 text-center font-medium text-ink"
            >{`${quantity} ${quantity === 1 ? 'guest' : 'guests'}`}</span>
            <button
              type="button"
              aria-label="More guests"
              className="size-11 shrink-0 bg-bg text-center font-bold disabled:cursor-not-allowed disabled:opacity-40"
              onClick={() => changeQuantity(1)}
              disabled={quantity >= MAX_QTY}
            >
              +
            </button>
          </div>
          {errors.partySize?.message && (
            <span id="partySize-error" className="text-xs font-semibold text-danger">
              {errors.partySize?.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <FormField label="Table" error={errors.tableId?.message} errorId="tableId-error">
            <select
              className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
              aria-describedby="tableId-error tableId-hint"
              aria-invalid={!!errors.tableId || isTableTooSmall}
              {...register('tableId')}
            >
              <option value="">No table</option>
              {suitableTables.map((table) => {
                const bookedAt = bookedTables.get(table.id);
                return (
                  <option key={table.id} value={table.id} disabled={!!bookedAt}>
                    T{table.number} · {table.seats} seats · {ZONES_LABELS[table.zone]}
                    {table.seats < quantity && ' — too small'}
                    {bookedAt && ` — booked at ${format(bookedAt, 'HH:mm')}`}
                  </option>
                );
              })}
            </select>
          </FormField>
          {/* Hint before submit; once the submit error is shown, it says the same, so hide the hint */}
          {isTableTooSmall && !errors.tableId && (
            <span id="tableId-hint" className="text-xs text-danger">
              Table T{selectedTable.number} seats only {selectedTable.seats} guests — choose a
              bigger table
            </span>
          )}
        </div>
        {reservationData && (
          <fieldset className="col-span-2 flex flex-col gap-1.5">
            <legend className="mb-1.5 text-[13px] font-bold">Status</legend>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-tone-gray p-1">
              <label>
                <input
                  type="radio"
                  value="pending"
                  className="peer sr-only"
                  {...register('status')}
                />
                <span className="flex h-9.5 items-center justify-center rounded-[9px] text-sm font-semibold text-muted peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                  Pending
                </span>
              </label>
              <label>
                <input
                  type="radio"
                  value="confirmed"
                  className="peer sr-only"
                  {...register('status')}
                />
                <span className="flex h-9.5 items-center justify-center rounded-[9px] text-sm font-semibold text-muted peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                  Confirmed
                </span>
              </label>
            </div>
          </fieldset>
        )}

        <FormField
          label="Note"
          error={errors.note?.message}
          errorId="note-error"
          className="col-span-2"
        >
          <textarea
            rows={3}
            {...register('note')}
            aria-invalid={!!errors.note}
            aria-describedby="note-error"
            className="resize-none rounded-[10px] border border-input px-3 py-2.5 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
          />
        </FormField>
      </div>
      <div className="mt-2 flex justify-end gap-2.5 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? 'Saving...' : reservationData ? `Save Changes` : `Create Reservation`}
        </Button>
      </div>
    </form>
  );
}
