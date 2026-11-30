import z from 'zod';
import { TAG_LABELS, TAGS } from './constants';
import type { Dish, DishBody } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import FormField from '@/components/ui/FormField';
import Button from '@/components/ui/Button';
import useCategories from './useCategories';

type DishFormProps = {
  dish?: Dish;
  onSave: (body: DishBody) => void;
  isSaving: boolean;
  onDelete?: () => void;
};

const dishFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Dish name is required')
    .max(100, 'Dish name must be at most 100 characters'),
  description: z.string().trim().optional(),
  categoryId: z.string().trim().min(1, 'Choose a category'),
  price: z.number({ error: 'Enter a price' }).min(0, 'Price cannot be negative'),
  tags: z.array(z.enum(TAGS)),
});

type DishValues = z.infer<typeof dishFormSchema>;

export default function DishForm({ onSave, dish, isSaving, onDelete }: DishFormProps) {
  const defaultValues: DishValues = {
    name: dish?.name ?? '',
    description: dish?.description ?? '',
    categoryId: dish?.category.id ?? '',
    price: dish ? dish.price / 100 : Number.NaN,
    tags: dish?.tags ?? [],
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DishValues>({
    defaultValues,
    resolver: zodResolver(dishFormSchema),
  });
  const { data: categories = [] } = useCategories();

  function onSubmit(values: DishValues) {
    onSave({ ...values, price: Math.round(values.price * 100) });
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Name" error={errors.name?.message} errorId="dish-name-error">
        <input
          className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
          aria-invalid={!!errors.name}
          aria-describedby="dish-name-error"
          {...register('name')}
        />
      </FormField>

      <FormField
        label="Description"
        error={errors.description?.message}
        errorId="dish-description-error"
      >
        <textarea
          rows={3}
          className="resize-none rounded-[10px] border border-input px-3 py-2.5 text-[15px] font-normal focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none"
          aria-describedby="dish-description-error"
          {...register('description')}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3.5">
        <FormField
          label="Category"
          error={errors.categoryId?.message}
          errorId="dish-category-error"
        >
          <select
            className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
            aria-invalid={!!errors.categoryId}
            aria-describedby="dish-category-error"
            {...register('categoryId')}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Price, $" error={errors.price?.message} errorId="dish-price-error">
          <input
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            className="h-11 rounded-[10px] border border-input px-3 text-[15px] font-medium focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none aria-invalid:border-danger aria-invalid:bg-danger-soft"
            aria-invalid={!!errors.price}
            aria-describedby="dish-price-error"
            {...register('price', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-bold">Tags</legend>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <label key={tag} className="cursor-pointer">
              <input type="checkbox" value={tag} {...register('tags')} className="peer sr-only" />
              <span className="flex h-9 items-center rounded-full border border-input px-3.5 text-sm font-semibold text-muted peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                {TAG_LABELS[tag]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex justify-end gap-2.5 border-t border-line pt-4">
        {onDelete && (
          <Button variant="danger-ghost" className="mr-auto" onClick={onDelete}>
            Delete dish
          </Button>
        )}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : dish ? 'Save changes' : 'Add dish'}
        </Button>
      </div>
    </form>
  );
}
