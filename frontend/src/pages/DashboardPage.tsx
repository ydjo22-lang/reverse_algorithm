import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { AnalysisResult } from '../types';
import MyPieChart from '../components/charts/MyPieChart';
import ComparisonBarChart from '../components/charts/ComparisonBarChart';
import MyRadarChart from '../components/charts/MyRadarChart';
import DiffBarChart from '../components/charts/DiffBarChart';

type Tab = 'overview' | 'comparison' | 'radar' | 'deviation';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'overview', label: '내 피드 분포', icon: '🍩' },
  { id: 'comparison', label: '전체 비교', icon: '📊' },
  { id: 'radar', label: '레이더', icon: '🕸️' },
  { id: 'deviation', label: '편차 분석', icon: '📐' },
];

function LoadingScreen() {
  const steps = ['게시물 가져오는 중...', '해시태그 분석 중...', '카테고리 분류 중...', '차트 생성 중...'];
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % steps.length), 800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="min-h-screen bg-dark-gradient flex flex-col items-center justify-center gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin" />
        <div className="absolute inset-3 rounded-full border-4 border-pink-500/20 border-b-pink-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">📊</div>
      </div>
      <div className="text-center">
        <p className="text-white font-semibold text-lg mb-2">알고리즘 분석 중</p>
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-gray-400 text-sm"
        >
          {steps[step]}
        </motion.p>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="glass-card p-5">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-bold" style={{ color }}>{value}</p>
      {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
    </div>
  );
}

function CategoryRanking({ data }: { data: AnalysisResult }) {
  return (
    <div className="glass-card p-6">
      <h3 className="text-sm font-semibold text-gray-300 mb-4">카테고리별 상세 비교</h3>
      <div className="space-y-3">
        {data.categories.map((cat, i) => (
          <motion.div
            key={cat.key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                <span className="text-sm text-gray-300">{cat.label}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-white font-semibold">{cat.userPct}%</span>
                <span className="text-gray-600">vs</span>
                <span className="text-gray-500">{cat.globalPct}%</span>
                <span className={`font-semibold w-12 text-right ${cat.diff >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {cat.diff >= 0 ? '+' : ''}{cat.diff}%
                </span>
              </div>
            </div>
            <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden">
              {/* Global average marker */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white/30 z-10"
                style={{ left: `${Math.min(cat.globalPct * 3.5, 100)}%` }}
              />
              {/* User bar */}
              <motion.div
                className="h-full rounded-full"
                style={{ background: cat.color }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(cat.userPct * 3.5, 100)}%` }}
                transition={{ duration: 0.8, delay: i * 0.04, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        ))}
      </div>
      <p className="text-xs text-gray-600 mt-3">| 흰 선 = 전체 평균</p>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get<AnalysisResult>('/api/analyze/me', { withCredentials: true })
      .then(res => setData(res.data))
      .catch(err => {
        if (err.response?.status === 401) navigate('/', { replace: true });
        else setError('분석 데이터를 불러오지 못했습니다.');
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = async () => {
    await axios.post('/api/auth/logout', {}, { withCredentials: true }).catch(() => {});
    navigate('/');
  };

  if (loading) return <LoadingScreen />;
  if (error) return (
    <div className="min-h-screen bg-dark-gradient flex items-center justify-center">
      <div className="text-center glass-card p-8">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-white underline">홈으로 돌아가기</button>
      </div>
    </div>
  );
  if (!data) return null;

  const top1 = data.topCategories[0];
  const topOver = data.overRepresented[0];
  const topUnder = data.underRepresented[0];

  return (
    <div className="min-h-screen bg-dark-gradient">
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-32 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
              style={{ background: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)' }}>
              📊
            </div>
            <span className="text-lg font-bold">AlgoTrack</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div className="w-7 h-7 rounded-full flex items-center justify-center bg-white/10 text-base">
                👤
              </div>
              <span>@{data.user.username}</span>
              {data.user.isDemo && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-400">데모</span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">

        {/* Summary banner */}
        <motion.div
          className="glass-card p-6 mb-8"
          style={{ borderColor: 'rgba(131,58,180,0.3)', background: 'rgba(131,58,180,0.08)' }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-start gap-4">
            <div className="text-3xl">🧠</div>
            <div>
              <p className="text-sm text-purple-400 font-semibold mb-1">알고리즘 분석 결과</p>
              <p className="text-white text-base leading-relaxed"
                dangerouslySetInnerHTML={{ __html: data.summary }} />
            </div>
          </div>
        </motion.div>

        {/* Stat cards */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard
            label="주요 카테고리"
            value={top1?.label ?? '-'}
            sub={`전체의 ${top1?.userPct ?? 0}%`}
            color={top1?.color ?? '#fff'}
          />
          <StatCard
            label="과대 노출 (vs 평균)"
            value={topOver ? `+${topOver.diff}%` : '없음'}
            sub={topOver?.label}
            color="#4ade80"
          />
          <StatCard
            label="과소 노출 (vs 평균)"
            value={topUnder ? `${topUnder.diff}%` : '없음'}
            sub={topUnder?.label}
            color="#f87171"
          />
          <StatCard
            label="분석 게시물"
            value={`${data.user.analyzedCount ?? data.user.mediaCount}개`}
            sub={data.user.isDemo ? '시뮬레이션 데이터' : '최근 50개 기준'}
            color="#a78bfa"
          />
        </motion.div>

        {/* Chart tabs */}
        <motion.div
          className="glass-card overflow-hidden mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Tab bar */}
          <div className="flex border-b border-white/5">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3.5 text-sm font-medium transition-all relative ${
                  activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <span className="hidden sm:inline">{tab.icon} </span>
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ background: 'linear-gradient(90deg, #833AB4, #FD1D1D)' }}
                    layoutId="activeTab"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Chart area */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <MyPieChart categories={data.categories} title="내 피드 콘텐츠 분포" dataKey="userPct" />
                <MyPieChart categories={data.categories} title="전체 인스타그램 분포" dataKey="globalPct" />
              </div>
            )}
            {activeTab === 'comparison' && (
              <ComparisonBarChart categories={data.categories} />
            )}
            {activeTab === 'radar' && (
              <MyRadarChart categories={data.categories} />
            )}
            {activeTab === 'deviation' && (
              <DiffBarChart categories={data.categories} />
            )}
          </div>
        </motion.div>

        {/* Category ranking table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <CategoryRanking data={data} />
        </motion.div>

        {/* Insight cards */}
        {(data.overRepresented.length > 0 || data.underRepresented.length > 0) && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            {data.overRepresented.length > 0 && (
              <div className="glass-card p-5" style={{ borderColor: 'rgba(74,222,128,0.2)' }}>
                <p className="text-xs text-green-400 font-semibold mb-3">📈 평균 대비 많이 뜨는 콘텐츠</p>
                <div className="space-y-2">
                  {data.overRepresented.slice(0, 3).map(c => (
                    <div key={c.key} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                        <span className="text-sm text-gray-300">{c.label}</span>
                      </div>
                      <span className="text-sm font-semibold text-green-400">+{c.diff}%</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  알고리즘이 이 카테고리를 선호하고 있습니다.
                </p>
              </div>
            )}
            {data.underRepresented.length > 0 && (
              <div className="glass-card p-5" style={{ borderColor: 'rgba(248,113,113,0.2)' }}>
                <p className="text-xs text-red-400 font-semibold mb-3">📉 평균 대비 적게 뜨는 콘텐츠</p>
                <div className="space-y-2">
                  {data.underRepresented.slice(0, 3).map(c => (
                    <div key={c.key} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                        <span className="text-sm text-gray-300">{c.label}</span>
                      </div>
                      <span className="text-sm font-semibold text-red-400">{c.diff}%</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  이 카테고리는 알고리즘에서 덜 노출되고 있습니다.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Footer note */}
        <p className="text-xs text-gray-700 text-center mt-8">
          AlgoTrack · 본 서비스는 Instagram Basic Display API를 활용하며,
          사용자 게시물의 해시태그/캡션을 분석합니다. 실제 피드 데이터는 Meta API에서 제공되지 않습니다.
        </p>
      </main>
    </div>
  );
}
