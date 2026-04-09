import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const EMOJI_CATEGORIES = [
  { icon: '👗', label: '패션/뷰티' },
  { icon: '🍔', label: '음식/맛집' },
  { icon: '✈️', label: '여행/풍경' },
  { icon: '💪', label: '피트니스' },
  { icon: '🎨', label: '아트/디자인' },
  { icon: '🐶', label: '반려동물' },
  { icon: '🎵', label: '엔터테인먼트' },
  { icon: '📚', label: '교육/정보' },
];

export default function LandingPage() {
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'instagram' | 'username'>('instagram');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const err = searchParams.get('error');
    if (err === 'access_denied') setError('인스타그램 로그인이 취소되었습니다.');
    else if (err === 'auth_failed') setError('인증에 실패했습니다. 다시 시도해주세요.');
  }, [searchParams]);

  const handleInstagramLogin = () => {
    window.location.href = '/api/auth/instagram';
  };

  const handleDemoLogin = async () => {
    if (!username.trim()) {
      setError('인스타그램 아이디를 입력해주세요.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      await axios.post('/api/auth/demo', { username: username.trim() }, { withCredentials: true });
      navigate('/dashboard');
    } catch {
      setError('오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-gradient relative overflow-hidden">
      {/* Background decorative blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-pink-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-orange-500/15 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
            style={{ background: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)' }}>
            📊
          </div>
          <span className="text-xl font-bold text-white">AlgoTrack</span>
        </div>
        <div className="text-sm text-gray-400">인스타그램 알고리즘 역추적</div>
      </nav>

      {/* Hero section */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 py-16">

        {/* Floating category pills */}
        <div className="absolute inset-0 pointer-events-none">
          {EMOJI_CATEGORIES.map((cat, i) => (
            <motion.div
              key={i}
              className="absolute glass-card px-3 py-2 text-sm flex items-center gap-2 text-gray-300"
              style={{
                left: `${10 + (i % 4) * 22 + (i > 3 ? 5 : 0)}%`,
                top: `${15 + (i < 4 ? 10 : 65) + (i % 2) * 5}%`,
              }}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span>{cat.icon}</span>
              <span className="hidden sm:inline">{cat.label}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="max-w-2xl w-full text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{ background: 'rgba(131,58,180,0.2)', border: '1px solid rgba(131,58,180,0.4)' }}>
            <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse-slow" />
            <span className="text-purple-300">AI 기반 알고리즘 분석</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            내 인스타 알고리즘,{' '}
            <span className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)' }}>
              역추적
            </span>
            해드립니다
          </h1>

          <p className="text-lg text-gray-400 mb-4 leading-relaxed">
            나의 피드에 어떤 콘텐츠가 몇 %로 뜨는지 분석하고,<br />
            전체 인스타그램 유저 평균과 비교해보세요.
          </p>
          <p className="text-sm text-gray-500 mb-12">
            게시물 해시태그와 캡션을 AI로 분석하여 콘텐츠 카테고리를 자동 분류합니다.
          </p>

          {/* Login card */}
          <motion.div
            className="glass-card p-8 mx-auto max-w-md"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            {/* Tab switcher */}
            <div className="flex rounded-xl overflow-hidden mb-6 bg-white/5">
              <button
                onClick={() => setActiveTab('instagram')}
                className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                  activeTab === 'instagram'
                    ? 'bg-white/10 text-white'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                인스타그램 로그인
              </button>
              <button
                onClick={() => setActiveTab('username')}
                className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                  activeTab === 'username'
                    ? 'bg-white/10 text-white'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                데모 분석
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'instagram' ? (
                <motion.div
                  key="instagram"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-gray-400 text-left">
                    인스타그램 계정으로 안전하게 로그인하여 내 게시물을 자동으로 분석합니다.
                  </p>
                  <button onClick={handleInstagramLogin} className="instagram-btn w-full justify-center text-base py-4">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                    </svg>
                    Instagram으로 로그인
                  </button>
                  <p className="text-xs text-gray-600 text-center">
                    읽기 권한만 요청합니다. 게시물을 수정하거나 삭제하지 않습니다.
                  </p>

                  <div className="border-t border-white/5 pt-4">
                    <p className="text-xs text-amber-500/80 text-center">
                      ⚠️ Meta 개발자 앱 설정이 필요합니다.{' '}
                      <button onClick={() => setActiveTab('username')} className="underline hover:text-amber-400">
                        데모 모드로 체험하기 →
                      </button>
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="username"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-gray-400 text-left">
                    인스타그램 아이디를 입력하면 데모 분석 결과를 보여드립니다.
                    <br />
                    <span className="text-gray-600">(실제 API 연동 없이 시뮬레이션 데이터)</span>
                  </p>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                    <input
                      type="text"
                      placeholder="instagram_username"
                      value={username}
                      onChange={e => setUsername(e.target.value.replace(/^@/, ''))}
                      onKeyDown={e => e.key === 'Enter' && handleDemoLogin()}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/8 transition-all"
                    />
                  </div>
                  <button
                    onClick={handleDemoLogin}
                    disabled={isLoading}
                    className="w-full py-4 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #833AB4, #FD1D1D)' }}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.3"/>
                          <path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
                        </svg>
                        분석 중...
                      </span>
                    ) : '알고리즘 분석하기 →'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <motion.p
                className="mt-4 text-sm text-red-400 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {error}
              </motion.p>
            )}
          </motion.div>

          {/* Feature highlights */}
          <motion.div
            className="grid grid-cols-3 gap-4 mt-12 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {[
              { icon: '📊', title: '10가지 카테고리', desc: '패션, 음식, 여행 등 분류' },
              { icon: '🔍', title: '전체 비교 분석', desc: '글로벌 평균 대비 비교' },
              { icon: '🧠', title: 'AI 알고리즘 추적', desc: '해시태그 기반 분류' },
            ].map((f, i) => (
              <div key={i} className="glass-card p-4 text-center">
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="text-sm font-semibold text-white mb-1">{f.title}</div>
                <div className="text-xs text-gray-500">{f.desc}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
