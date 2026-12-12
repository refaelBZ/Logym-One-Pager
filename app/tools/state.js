'use client';

import { useEffect, useRef, useState } from 'react';
import { parseStore, resolveTool, shareQuery } from '@/lib/tools/preferences';

export const STORAGE_KEY = 'logym-tools';

function readStore() {
  try {
    return parseStore(localStorage.getItem(STORAGE_KEY));
  } catch {
    return { unit: 'kg', tools: {} };
  }
}

function writeStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Private browsing or a full disk. The calculator still works for this visit.
  }
}

function safeResolve(slug, input) {
  try {
    return resolveTool(slug, input);
  } catch {
    return resolveTool(slug, {
      params: new URLSearchParams(),
      saved: null,
      preferredUnit: input.preferredUnit === 'lb' ? 'lb' : 'kg',
    });
  }
}

export function useToolState(slug) {
  const [state, setState] = useState(() => safeResolve(slug, {
    params: new URLSearchParams(),
    saved: null,
    preferredUnit: 'kg',
  }));
  const [ready, setReady] = useState(false);
  const skipUrlWrite = useRef(true);

  useEffect(() => {
    const store = readStore();
    setState(safeResolve(slug, {
      params: new URLSearchParams(window.location.search),
      saved: store.tools[slug] ?? null,
      preferredUnit: store.unit,
    }));
    setReady(true);

    function onPop() {
      const nextStore = readStore();
      setState(safeResolve(slug, {
        params: new URLSearchParams(window.location.search),
        saved: null,
        preferredUnit: nextStore.unit,
      }));
    }

    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [slug]);

  useEffect(() => {
    if (!ready) return;
    const store = readStore();
    if (state.unit === 'kg' || state.unit === 'lb') store.unit = state.unit;
    store.tools[slug] = state;
    writeStore(store);
    if (skipUrlWrite.current) {
      skipUrlWrite.current = false;
      return;
    }
    const search = shareQuery(slug, state);
    const next = search ? `${window.location.pathname}?${search}` : window.location.pathname;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next !== current) window.history.replaceState(null, '', next);
  }, [ready, slug, state]);

  return [state, setState, ready];
}
