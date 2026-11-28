import { formatPrice } from '@/lib/formatPrice';
import type { HourlyRevenue } from '@/types';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

const OPEN_HOUR = 12;
const CLOSE_HOUR = 23;

type ChartPoint = HourlyRevenue & { label: string };

// The server only returns hours that had revenue, so fill the gaps with 0
// to get one bar for every working hour.
function fillHours(data: HourlyRevenue[]): ChartPoint[] {
  return Array.from({ length: CLOSE_HOUR - OPEN_HOUR + 1 }, (_, index) => {
    const hour = OPEN_HOUR + index;
    const point = data.find((item) => item.hour === hour);

    return {
      hour,
      revenue: point?.revenue ?? 0,
      label: `${hour}:00`,
    };
  });
}

export default function RevenueChart({ data, now }: { data: HourlyRevenue[]; now: Date }) {
  const filledData = fillHours(data);
  return (
    // висоту задаємо явно: ResponsiveContainer бере ширину від батька, а висота потрібна йому самому
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={filledData} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: 'var(--color-bg)' }} // підсвітка під стовпчиком при наведенні
          formatter={(value) => [formatPrice(Number(value)), 'Revenue']} // що написати в підказці
        />
        <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
          {filledData.map((entry) => (
            <Cell
              key={entry.hour}
              fill="var(--color-primary)"
              fillOpacity={entry.hour === now.getHours() ? 1 : 0.3}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
