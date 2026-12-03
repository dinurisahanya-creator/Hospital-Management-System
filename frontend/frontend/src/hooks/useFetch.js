import { useEffect, useState } from "react";
import { getErrorMessage } from "../services/api";

// const { data, meta, loading, error, reload } = useFetch(() => service.list(), [deps])
export default function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fn()
      .then((r) => alive && setState({ data: r.data, meta: r.meta || null, loading: false, error: null }))
      .catch((e) => alive && setState({ data: null, meta: null, loading: false, error: getErrorMessage(e) }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
