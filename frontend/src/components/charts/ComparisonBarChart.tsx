import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { CategoryData } from '../../types';

interface Props {
  categories: CategoryData[];
}

export default function ComparisonBarChart({ categories }: Props) {
  // Show top 8 by user percentage
  const data = [...categories]
    .sort((a, b) => b.userPct - a.userPct)
    .slice(0, 8)
    .map(c => ({
      name: c.label,
      '내 피드': c.userPct,
      '전체 평균': c.globalPct,
      color: c.color,
    }));

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-200 mb-4 text-center">
        내 피드 vs 전체 인스타그램 비교
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip
            contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
            formatter={(value: number, name: string) => [`${value}%`, name]}
            itemStyle={{ color: '#e5e7eb' }}
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          />
          <Legend
            formatter={(value) => (
              <span style={{ color: '#9ca3af', fontSize: 12 }}>{value}</span>
            )}
          />
          <Bar dataKey="내 피드" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
          <Bar dataKey="전체 평균" fill="rgba(255,255,255,0.15)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
