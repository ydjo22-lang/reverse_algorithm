import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { CategoryData } from '../../types';

interface Props {
  categories: CategoryData[];
}

export default function MyRadarChart({ categories }: Props) {
  const data = categories.map(c => ({
    category: c.label,
    '내 피드': c.userPct,
    '전체 평균': c.globalPct,
  }));

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-200 mb-4 text-center">
        카테고리 레이더 차트
      </h3>
      <ResponsiveContainer width="100%" height={340}>
        <RadarChart data={data} outerRadius="70%">
          <PolarGrid stroke="rgba(255,255,255,0.08)" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 'auto']}
            tick={{ fill: '#9ca3af', fontSize: 10 }}
            axisLine={false}
          />
          <Radar
            name="내 피드"
            dataKey="내 피드"
            stroke="#833AB4"
            fill="#833AB4"
            fillOpacity={0.35}
            strokeWidth={2}
          />
          <Radar
            name="전체 평균"
            dataKey="전체 평균"
            stroke="#F77737"
            fill="#F77737"
            fillOpacity={0.15}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <Tooltip
            contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
            formatter={(value: number, name: string) => [`${value}%`, name]}
            itemStyle={{ color: '#e5e7eb' }}
          />
          <Legend
            formatter={(value) => (
              <span style={{ color: '#9ca3af', fontSize: 12 }}>{value}</span>
            )}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
