import { Plus, Pencil } from 'lucide-react';
import { useState } from 'react';

import PageHeader from '@/components/PageHeader';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

import { TAG_LABELS, TAG_TONES } from '@/features/menu/constants';
import { formatPrice } from '@/lib/formatPrice';
import FilterChip from '@/components/ui/FilterChip';
import Switch from '@/components/ui/Switch';
import useDishes from '@/features/menu/useDishes';
import useUpdateDishAvailability from '@/features/menu/useUpdateDishAvailability';
import useCategories from '@/features/menu/useCategories';
import type { Category, Dish, DishBody, Tag } from '@/types';
import useHasRole from '@/features/auth/useHasRole';
import Modal from '@/components/Modal';
import DishForm from '@/features/menu/DishForm';
import useCreateDish from '@/features/menu/useCreateDish';
import useUpdateDish from '@/features/menu/useUpdateDish';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import useDeleteDish from '@/features/menu/useDeleteDish';
import CategoriesManager from '@/features/menu/CategoriesManager';

type CategoryFilter = 'All' | Category['id'];
type DishModal =
  | { mode: 'closed' }
  | { mode: 'create' }
  | { mode: 'edit'; dish: Dish }
  | { mode: 'delete'; dish: Dish }
  | { mode: 'categories' };

export default function MenuPage() {
  const { data: dishes = [], isPending: isDishesPending, error } = useDishes();
  const { mutate: updateDishAvailability } = useUpdateDishAvailability();
  const { data: categories = [] } = useCategories();
  const isAdmin = useHasRole(['admin']);
  const canToggleAvailability = useHasRole(['admin', 'kitchen']);

  const [selectedFilter, setSelectedFilter] = useState<CategoryFilter>('All');
  const [modalMode, setModalMode] = useState<DishModal>({ mode: 'closed' });
  const { mutate: createDish, isPending: isCreating } = useCreateDish();
  const { mutate: editDish, isPending: isEditing } = useUpdateDish();
  const { mutate: deleteDish, isPending: isDeleting } = useDeleteDish();

  const visibleDishes =
    selectedFilter === 'All'
      ? dishes
      : dishes.filter((dish) => dish.category.id === selectedFilter);

  const unavailableDishesCount = dishes.filter((dish) => !dish.isAvailable).length;
  const totalDishesCount = dishes.length;

  function toggleAvailability(id: string, isAvailable: boolean) {
    updateDishAvailability({ id, isAvailable });
  }

  function sameTags(a: Tag[], b: Tag[] | undefined) {
    if (b === undefined) {
      if (a.length !== 0) return false;
      else return true;
    }
    return a.length === b.length && a.every((tag) => b.includes(tag));
  }
  function handleEditDish(dish: Dish, body: DishBody) {
    const changes: Partial<DishBody> = {};
    if (dish.name !== body.name) changes.name = body.name;
    if (dish.description !== body.description) changes.description = body.description;
    if (dish.category.id !== body.categoryId) changes.categoryId = body.categoryId;
    if (dish.price !== body.price) changes.price = body.price;
    if (!sameTags(dish.tags, body.tags)) changes.tags = body.tags;

    if (Object.keys(changes).length === 0) {
      setModalMode({ mode: 'closed' });
      return;
    }
    editDish({ id: dish.id, changes }, { onSuccess: () => setModalMode({ mode: 'closed' }) });
  }

  return (
    <>
      <PageHeader
        title="Menu"
        subtitle={`${totalDishesCount} dishes · ${unavailableDishesCount} unavailable today`}
        action={
          isAdmin && (
            <Button
              onClick={() => {
                setModalMode({ mode: 'create' });
              }}
            >
              <Plus size={18} /> Add dish
            </Button>
          )
        }
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <FilterChip isActive={selectedFilter === 'All'} onClick={() => setSelectedFilter('All')}>
          All
        </FilterChip>

        {categories.map((category) => (
          <FilterChip
            key={category.id}
            isActive={selectedFilter === category.id}
            onClick={() => setSelectedFilter(category.id)}
          >
            {category.name}
          </FilterChip>
        ))}

        {isAdmin && (
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => setModalMode({ mode: 'categories' })}
          >
            Manage categories
          </Button>
        )}
      </div>
      <Card className="mt-6 overflow-hidden py-6">
        {isDishesPending && <p className="py-10 text-center text-muted">Loading dishes...</p>}
        {error && <p className="py-10 text-center text-muted">Error loading dishes</p>}
        {!isDishesPending && !error && visibleDishes.length === 0 && (
          <p className="py-10 text-center text-muted">No dishes found.</p>
        )}
        {!isDishesPending && !error && visibleDishes.length > 0 && (
          <Table
            columns={
              isAdmin
                ? ['Dish', 'Category', 'Price', 'Availability', '']
                : ['Dish', 'Category', 'Price', 'Availability']
            }
          >
            <Table.Header />
            <Table.Body
              data={visibleDishes}
              render={(dish) => (
                <Table.Row className={`${dish.isAvailable ? '' : 'opacity-60'}`} key={dish.id}>
                  <Table.Cell>
                    <div className="flex flex-col gap-1">
                      <p className="text-base font-bold">{dish.name}</p>
                      <p>{dish.description}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {dish.tags.map((tag) => (
                          <Badge tone={TAG_TONES[tag]} key={tag}>
                            {TAG_LABELS[tag]}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{dish.category.name}</Table.Cell>
                  <Table.Cell>{formatPrice(dish.price)}</Table.Cell>
                  <Table.Cell>
                    <Switch
                      className="mr-2"
                      checked={dish.isAvailable}
                      disabled={!canToggleAvailability}
                      onChange={(e) => toggleAvailability(dish.id, e.target.checked)}
                      aria-label={dish.name}
                    />
                    {/* {dish.isAvailable ? 'Available' : 'Unavailable'} */}
                  </Table.Cell>
                  {isAdmin && (
                    <Table.Cell>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Edit ${dish.name}`}
                        onClick={() => setModalMode({ mode: 'edit', dish })}
                      >
                        <Pencil />
                      </Button>
                    </Table.Cell>
                  )}
                </Table.Row>
              )}
            />
          </Table>
        )}
      </Card>
      {modalMode.mode === 'create' && (
        <Modal onClose={() => setModalMode({ mode: 'closed' })} title="Add dish">
          <DishForm
            onSave={(body) =>
              createDish(body, { onSuccess: () => setModalMode({ mode: 'closed' }) })
            }
            isSaving={isCreating}
          />
        </Modal>
      )}
      {modalMode.mode === 'edit' && (
        <Modal onClose={() => setModalMode({ mode: 'closed' })} title="Edit dish">
          <DishForm
            onSave={(body) => handleEditDish(modalMode.dish, body)}
            isSaving={isEditing}
            dish={modalMode.dish}
            onDelete={() => setModalMode({ mode: 'delete', dish: modalMode.dish })}
          />
        </Modal>
      )}
      {modalMode.mode === 'delete' && (
        <Modal onClose={() => setModalMode({ mode: 'closed' })} title="Delete dish?">
          <ConfirmDialog
            message={`Delete "${modalMode.dish.name}"? It will disappear from the menu, past orders stay unchanged.`}
            confirmLabel={isDeleting ? 'Deleting…' : 'Delete dish'}
            cancelLabel="Keep dish"
            onConfirm={() => {
              deleteDish(modalMode.dish.id, { onSuccess: () => setModalMode({ mode: 'closed' }) });
            }}
            onCancel={() => setModalMode({ mode: 'closed' })}
          />
        </Modal>
      )}
      {modalMode.mode === 'categories' && (
        <Modal onClose={() => setModalMode({ mode: 'closed' })} title="Categories">
          <CategoriesManager />
        </Modal>
      )}
    </>
  );
}
