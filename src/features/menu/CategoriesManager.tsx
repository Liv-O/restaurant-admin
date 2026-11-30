import Button from '@/components/ui/Button';
import { Pencil, Trash2, X } from 'lucide-react';
import useCreateCategory from './useCreateCategory';
import { useState, type FormEvent } from 'react';
import useCategories from './useCategories';
import useRenameCategory from './useRenameCategory';
import useDeleteCategory from './useDeleteCategory';

export default function CategoriesManager() {
  const { mutate: createCategory, isPending: isCreating } = useCreateCategory();
  const { mutate: editCategory, isPending: isEditing } = useRenameCategory();
  const { mutate: deleteCategory, isPending: isDeleting } = useDeleteCategory();
  const [newName, setNewName] = useState<string>('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const { data: categories } = useCategories();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    createCategory(newName.trim(), { onSuccess: () => setNewName('') });
  }
  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          className="h-10 min-w-0 flex-1 rounded-[10px] border border-input px-3 text-sm focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 focus-visible:outline-none"
        />
        <Button type="submit" size="sm" disabled={isCreating || newName.trim() === ''}>
          Add
        </Button>
      </form>

      <ul className="flex flex-col divide-y divide-input">
        {categories?.map((category) => (
          <li key={category.id} className="flex h-12 items-center gap-2">
            {editing?.id === category.id ? (
              <>
                <input
                  autoFocus
                  value={editing.name}
                  onChange={(e) => setEditing({ id: category.id, name: e.target.value })}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-input px-2.5 text-sm focus-visible:border-primary focus-visible:outline-none"
                />
                <Button
                  size="sm"
                  onClick={() =>
                    editCategory(
                      { id: editing.id, name: editing.name },
                      { onSuccess: () => setEditing(null) },
                    )
                  }
                  disabled={isEditing}
                >
                  Save
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Cancel rename"
                  onClick={() => setEditing(null)}
                >
                  <X className="size-4" />
                </Button>
              </>
            ) : (
              <>
                <span className="flex-1 truncate text-sm font-medium text-ink">
                  {category.name}
                </span>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Rename ${category.name}`}
                  onClick={() => setEditing({ id: category.id, name: category.name })}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="danger-ghost"
                  aria-label={`Delete ${category.name}`}
                  onClick={() => deleteCategory(category.id)}
                  disabled={isDeleting}
                >
                  <Trash2 className="size-4" />
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
