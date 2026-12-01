import type { TAGS } from '../features/menu/constants';
import type { RESERVATION_STATUSES } from '../features/reservations/constants';
import type { TABLE_STATUSES, ZONES } from '../features/floor/constants';
import type { ROLES } from '@/features/auth/constants';

// Every list endpoint wraps its items the same way: { data: [...], meta: { total } }.
export type ListResponse<T> = {
  data: T[];
  meta: { total: number };
};

export type Category = {
  id: string;
  name: string;
  sortOrder: number;
};

export type Tag = (typeof TAGS)[number];
export type Zone = (typeof ZONES)[number];

export type Dish = {
  id: string;
  name: string;
  description: string;
  price: number; // in cents: 1450 = $14.50
  category: Pick<Category, 'id' | 'name'>;
  tags: Tag[];
  isAvailable: boolean;
  imageUrl: string | null;
};

export type TableStatus = (typeof TABLE_STATUSES)[number];

export type TableBase = {
  id: string;
  number: number;
  seats: number;
  status: TableStatus;
  zone: Zone;
};

export type Table = TableBase &
  (
    | { status: 'free'; activeOrder: null; nextReservation: null }
    | { status: 'reserved'; activeOrder: null; nextReservation: NextReservation }
    | {
        status: 'busy';
        activeOrder: ActiveOrderSummary;
        nextReservation: NextReservation | null;
      }
  );
// | { status: 'busy' | 'bill'; guests: number; seatedAt: string; waiter: string }

export type OrderStatus = 'new' | 'cooking' | 'ready' | 'served' | 'paid' | 'cancelled';

export type OrderItem = {
  id: string;
  dishId: string;
  dishName: string;
  quantity: number;
  priceAtOrder: number; // in cents, frozen at order time — later menu price changes don't affect it
  note: string | null;
};

export type Order = {
  id: string;
  number: number; // human-friendly order number, e.g. 1048
  table: Pick<TableBase, 'id' | 'number'>;
  waiter: Pick<User, 'id' | 'name'>;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number; // in cents
  createdAt: string;
};

// Body for POST /orders. The schema is strict: no extra fields,
// and note is either a non-empty string or omitted (never '').
export type CreateOrderBody = {
  tableId: string;
  guests: number;
  items: (Pick<OrderItem, 'dishId' | 'quantity'> & { note?: string })[];
};

export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export type Reservation = {
  id: string;
  tableId: string | null;
  guestName: string;
  phone: string;
  guests: number;
  startsAt: string;
  status: ReservationStatus;
  note: string | null;
};

export type Role = (typeof ROLES)[number];

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

// GET /users (admin only). Staff are never deleted, only deactivated.
export type StaffMember = User & {
  isActive: boolean;
};

// Body for POST /users. Password must be at least 8 characters.
export type NewStaffMember = Pick<User, 'name' | 'email' | 'role'> & {
  password: string;
};

export type ActiveOrderSummary = {
  id: string;
  guests: number;
  waiterName: string;
  createdAt: string;
};

export type NextReservation = { id: string; guestName: string; startsAt: string; guests: number };

// One point of the revenue chart. Only hours with revenue come back, so gaps are possible.
export type HourlyRevenue = {
  hour: number; // 0–23, in the restaurant's timezone
  revenue: number; // cents
};

export type TopDish = {
  dishId: Dish['id'];
  name: Dish['name'];
  sold: number;
};

// GET /stats/today (admin only). All money values are in cents.
export type TodayStats = {
  revenue: number;
  ordersCount: number;
  openOrdersCount: number;
  tablesOccupied: number;
  tablesTotal: number;
  reservationsCount: number;
  revenueByHour: HourlyRevenue[];
  topDishes: TopDish[];
};

export type DishBody = {
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  tags?: Tag[];
};

// Body for POST /tables. PATCH takes the same fields, all optional.
export type TableBody = {
  number: number;
  seats: number;
  zone: Zone;
};
