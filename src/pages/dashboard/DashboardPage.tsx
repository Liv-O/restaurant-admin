import PageHeader from '@/components/PageHeader';
import Badge from '@/components/ui/Badge';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import RevenueChart from '@/features/dashboard/RevenueChart';
import useTodayStats from '@/features/dashboard/useTodayStats';
import useTables from '@/features/floor/useTables';
import { getTableLabel } from '@/features/floor/utils';
import useOrders from '@/features/kitchen/useOrders';
import { ORDER_STATUS_STYLES } from '@/features/orders/constants';
import { RESERVATION_STATUS_TONES } from '@/features/reservations/constants';
import useReservations from '@/features/reservations/useReservations';
import { useNow } from '@/hooks/useNow';
import { formatElapsed } from '@/lib/formatElapsed';
import { formatPrice } from '@/lib/formatPrice';
import { compareAsc, compareDesc, differenceInMinutes, format, isAfter, isToday } from 'date-fns';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

type StatCardProps = {
  label: string;
  value: ReactNode;
  hint: ReactNode;
};

function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-input bg-surface p-5">
      <h2 className="text-[11px] font-bold tracking-wider text-muted uppercase">{label}</h2>
      <p className="font-display text-4xl font-semibold text-ink">{value}</p>
      <p className="text-xs text-muted">{hint}</p>
    </section>
  );
}

export default function DashboardPage() {
  const { data: stats } = useTodayStats();
  const { data: orders = [] } = useOrders();
  const { data: reservations = [] } = useReservations();
  const { data: tables = [] } = useTables();
  const now = useNow(60_000);

  if (!stats) return <FullPageSpinner />;
  const occupiedPercent =
    stats.tablesTotal > 0 ? Math.round((stats.tablesOccupied / stats.tablesTotal) * 100) : 0;
  const upcomingReservations = reservations
    ?.filter((r) => {
      const istoday = isToday(r.startsAt);
      const isStatus = r.status === 'confirmed' || r.status === 'pending';
      const isNew = isAfter(r.startsAt, now);
      return istoday && isStatus && isNew;
    })
    .sort((a, b) => compareAsc(a.startsAt, b.startsAt))
    .slice(0, 4);
  const nextReservation = upcomingReservations[0];
  const activeOrders = orders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'paid')
    .sort((a, b) => compareDesc(a.createdAt, b.createdAt))
    .slice(0, 5);
  const maxSold = Math.max(...stats.topDishes.map((d) => d.sold));

  return (
    <>
      <PageHeader
        title="Today at a glance"
        subtitle={format(now, 'EEEE, d MMMM')}
        action={
          <Link
            to="/floor"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
          >
            <Plus className="size-4" aria-hidden="true" />
            New order
          </Link>
        }
      />

      {/* 4 картки */}
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Revenue today"
          value={formatPrice(stats.revenue)}
          hint="Paid orders only"
        />
        <StatCard
          label="Orders"
          value={stats.ordersCount}
          hint={`${stats.openOrdersCount} open right now`}
        />
        <StatCard
          label="Tables occupied"
          value={`${stats.tablesOccupied} / ${stats.tablesTotal}`}
          hint={`${occupiedPercent}% of the floor`}
        />
        <StatCard
          label="Reservations"
          value={stats.reservationsCount}
          hint={
            nextReservation
              ? `Next at ${format(nextReservation.startsAt, 'HH:mm')} · party of ${nextReservation.guests}`
              : 'No more today'
          }
        />
      </div>

      {/* Графік + топ страв */}
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="flex flex-col gap-4 rounded-2xl border border-input bg-surface p-5 xl:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-bold">Revenue by hour</h2>
            <span className="text-xs text-muted">Today, 12:00–23:00</span>
          </div>
          <RevenueChart data={stats.revenueByHour} now={now} />
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-input bg-surface p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-bold">Top dishes</h2>
            <Link
              to="/menu"
              className="text-xs font-semibold text-primary underline underline-offset-2"
            >
              Menu
            </Link>
          </div>
          {stats.topDishes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No paid orders yet today.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {stats.topDishes.map((dish) => (
                <li className="flex flex-col gap-1.5" key={dish.dishId}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-ink">{dish.name}</span>
                    <span className="text-muted">{dish.sold} sold</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-tone-gray">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(dish.sold / maxSold) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Активні замовлення + наступні бронювання */}
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <section className="flex flex-col gap-3 rounded-2xl border border-input bg-surface p-5 xl:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-bold">Active orders</h2>
            <Link
              to="/kitchen"
              className="text-xs font-semibold text-primary underline underline-offset-2"
            >
              Open kitchen view
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-input text-left text-[11px] tracking-wider text-muted uppercase">
                <th className="py-2 font-bold">Order</th>
                <th className="py-2 font-bold">Table</th>
                <th className="py-2 font-bold">Items</th>
                <th className="py-2 font-bold">Waiter</th>
                <th className="py-2 font-bold">Status</th>
                <th className="py-2 text-right font-bold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-input">
              {activeOrders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 font-bold">#{order.number}</td>
                  <td className="py-3">T{order.table.number}</td>
                  <td className="max-w-64 truncate py-3 pr-4">
                    {order.items.map((i) => `${i.dishName} x${i.quantity}`).join(', ')}
                  </td>
                  <td className="py-3 text-muted">{order.waiter.name}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${ORDER_STATUS_STYLES[order.status].className}`}
                    >
                      {ORDER_STATUS_STYLES[order.status].label}
                    </span>
                  </td>
                  <td className="py-3 text-right text-muted">
                    {formatElapsed(differenceInMinutes(now, order.createdAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {activeOrders.length === 0 && (
            <p className="py-6 text-center text-sm text-muted">No active orders.</p>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-input bg-surface p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-bold">Next reservations</h2>
            <Link
              to="/reservations"
              className="text-xs font-semibold text-primary underline underline-offset-2"
            >
              See all
            </Link>
          </div>
          <ul className="flex flex-col divide-y divide-input">
            {upcomingReservations.map((r) => (
              <li className="flex items-center gap-3 py-3" key={r.id}>
                <span className="shrink-0 rounded-lg bg-bg px-2.5 py-1.5 text-sm font-bold">
                  {format(r.startsAt, 'HH:mm')}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold text-ink">{r.guestName}</span>
                  <span className="truncate text-xs text-muted">
                    {`${r.guests} guests · ${getTableLabel(r.tableId, tables)}`}
                  </span>
                </div>
                <Badge tone={RESERVATION_STATUS_TONES[r.status]}>{r.status}</Badge>
              </li>
            ))}
          </ul>
          {upcomingReservations.length === 0 && (
            <p className="py-6 text-center text-sm text-muted">No more reservations today.</p>
          )}
        </section>
      </div>
    </>
  );
}
