'use client';

import { useEffect, useState } from 'react';
import { queryFor, resolveTool } from '@/lib/tools/preferences';

const KEY = 'logym-tools';

function readStore() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') return { unit: 'kg', tools: {} };
    return {
      unit: parsed.unit === 'lb' ? 'lb' : 'kg',
      tools: parsed.tools && typeof parsed.tools === 'object' ? parsed.tools : {},
    };
  } catch {
    return { unit: 'kg', tools: {} };
  }
}

function writeStore(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing or a full disk. The calculator still works for this visit.
  }
}

export function useToolState(slug) {
  const [state, setState] = useState(() => resolveTool(slug, {
    params: new URLSearchParams(),
    saved: null,
    preferredUnit: 'kg',
  }));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const store = readStore();
    setState(resolveTool(slug, {
      params: new URLSearchParams(window.location.search),
      saved: store.tools[slug] ?? null,
      preferredUnit: store.unit,
    }));
    setReady(true);

    function onPop() {
      setState(resolveTool(slug, {
        params: new URLSearchParams(window.location.search),
        saved: null,
        preferredUnit: 'kg',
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
    const search = new URLSearchParams(queryFor(slug, state)).toString();
    const next = search ? `${window.location.pathname}?${search}` : window.location.pathname;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next !== current) window.history.replaceState(null, '', next);
  }, [ready, slug, state]);

  return [state, setState];
}
