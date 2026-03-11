'use client';

import { useEffect } from 'react';
import { CURRENT_BUILD_VERSION } from '@/generated/buildVersion';

const CHECK_INTERVAL_MS = 45000;

function forceFreshReload() {
  const currentUrl = new URL(window.location.href);
  currentUrl.searchParams.set('__refresh', String(Date.now()));
  window.location.replace(currentUrl.toString());
}

async function fetchLiveVersion(): Promise<string | null> {
  try {
    const response = await fetch(`/build-version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'cache-control': 'no-cache',
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return typeof data?.version === 'string' ? data.version : null;
  } catch {
    return null;
  }
}

export default function AutoDeployRefresh() {
  useEffect(() => {
    let mounted = true;

    const checkForNewBuild = async () => {
      if (!mounted) return;
      const liveVersion = await fetchLiveVersion();

      if (liveVersion && liveVersion !== CURRENT_BUILD_VERSION) {
        forceFreshReload();
      }
    };

    const timer = window.setInterval(checkForNewBuild, CHECK_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        checkForNewBuild();
      }
    };

    document.addEventListener('visibilitychange', onVisible);

    return () => {
      mounted = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return null;
}