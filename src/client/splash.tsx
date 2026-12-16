import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { ChallengeSessionResponse } from '../shared/exception';
import { fetchDailyChallenge } from './api/exceptionApi';
import { SplashCard } from './components/splash/SplashCard';

export const Splash = () => {
  const [session, setSession] = useState<ChallengeSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const data = await fetchDailyChallenge(controller.signal);
        setSession(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Unable to load preview');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    void load();
    return () => controller.abort();
  }, []);

  return (
    <SplashCard
      challenge={session?.challenge ?? null}
      community={session?.community ?? null}
      solvedToday={session?.progress.finalResult?.passed ?? false}
      streak={session?.progress.streak ?? 0}
      loading={loading}
      error={error}
    />
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
