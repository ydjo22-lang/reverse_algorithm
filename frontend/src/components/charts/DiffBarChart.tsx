import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { CategoryData } from '../../types';

interface Props {
  categories: CategoryData[];
}

export default function DiffBarChart({ categories }: Props) {
  const data = [...categories]
    .sort((a, b) => b.diff - a.diff)
    .map(c => ({
      name: c.label,
      diff: c.diff,
      color: c.diff >= 0 ? c.color : '#6b7280',
    }));

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-200 mb-2 text-center">
        전체 평균 대비 편차 (%)
      </h3>
      <p className="text-xs text-gray-500 text-center mb-4">
        양수 = 평균보다 많이 노출 &nbsp;·&nbsp; 음수 = 평균보다 적게 노출
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={58}
          />
          <ReferenceLine x={0} stroke="rgba(255,255,255,0.2)" />
          <Tooltip
            contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
            formatter={(value: number) => [`${value > 0 ? '+' : ''}${value}%`, '전체 대비']}
            itemStyle={{ color: '#e5e7eb' }}
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          />
          <Bar dataKey="diff" radius={[0, 6, 6, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
