import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data when a page opens and whenever `request` changes. `request` must be a stable function that
 * resolves to { success, ... } or { success: false, error }. Earlier data stays on screen during a reload.
 */
export default function useRequest(request) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    latest.current += 1;
    const turn = latest.current;
    setState((before) => ({ ...before, loading: true }));
    const result = await request();
    if (turn !== latest.current) return; // A newer request has taken over, or the page has closed.
    setState((before) => (result.success
      ? { data: result, error: null, loading: false }
      : { data: before.data, error: result.error, loading: false }));
  }, [request]);

  useEffect(() => {
    reload();
    return () => { latest.current += 1; };
  }, [reload]);

  return { ...state, reload };
}
