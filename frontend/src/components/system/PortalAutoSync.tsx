'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const SYNC_INTERVAL_MS = 10000;
const MIN_IDLE_MS = 12000;

function forceFreshReload() {
  const currentUrl = new URL(window.location.href);
  currentUrl.searchParams.set('__sync', String(Date.now()));
  window.location.replace(currentUrl.toString());
}

function isAuthRoute(pathname: string): boolean {
  return [
    '/login',
    '/register',
    '/first-login',
    '/forgot-password',
    '/reset-password',
    '/activate',
  ].some((segment) => pathname.includes(segment));
}

function isPortalRoute(pathname: string): boolean {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/teacher') ||
    pathname.startsWith('/student') ||
    pathname.startsWith('/parent')
  );
}

function hasFocusedInput(): boolean {
  const active = document.activeElement;
  if (!active) return false;

  const tagName = active.tagName.toLowerCase();
  const isFormInput = tagName === 'input' || tagName === 'textarea' || tagName === 'select';
  const isEditable = (active as HTMLElement).isContentEditable;
  return isFormInput || isEditable;
}

export default function PortalAutoSync() {
  const pathname = usePathname();
  const lastInteractionRef = useRef<number>(Date.now());

  useEffect(() => {
    const markInteraction = () => {
      lastInteractionRef.current = Date.now();
    };

    window.addEventListener('pointerdown', markInteraction);
    window.addEventListener('keydown', markInteraction);
    window.addEventListener('touchstart', markInteraction, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', markInteraction);
      window.removeEventListener('keydown', markInteraction);
      window.removeEventListener('touchstart', markInteraction);
    };
  }, []);

  useEffect(() => {
    if (!isPortalRoute(pathname) || isAuthRoute(pathname)) {
      return;
    }

    const timerId = window.setInterval(() => {
      if (document.visibilityState !== 'visible') {
        return;
      }

      if (hasFocusedInput()) {
        return;
      }

      const idleForMs = Date.now() - lastInteractionRef.current;
      if (idleForMs < MIN_IDLE_MS) {
        return;
      }

      forceFreshReload();
    }, SYNC_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [pathname]);

  return null;
}