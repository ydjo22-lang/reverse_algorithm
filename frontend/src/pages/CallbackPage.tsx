import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// This page is only shown briefly if the OAuth callback redirects here
// instead of directly to /dashboard. Normally the backend redirects.
export default function CallbackPage() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/dashboard', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-dark-gradient flex items-center justify-center">
      <div className="text-center">
        <svg className="animate-spin w-10 h-10 mx-auto mb-4 text-purple-400" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.3"/>
          <path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
        </svg>
        <p className="text-gray-400">인스타그램 인증 처리 중...</p>
      </div>
    </div>
  );
}
