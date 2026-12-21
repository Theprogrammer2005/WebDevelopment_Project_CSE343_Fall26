import { useEffect, useState } from 'react';
import { api } from './api.js';

// Loads data for a page: const { data, error, loading, reload } = useApi('/events');
export function useApi(path) {
  const [result, setResult] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true; // ignore the answer if the page has moved on to another path
    api(path).then(
      (data) => current && setResult({ path, data }),
      (error) => current && setResult({ path, error: error.message }),
    );
    return () => {
      current = false;
    };
  }, [path, version]);

  const { data, error } = result.path === path ? result : {};

  function reload() {
    if (error) setResult({});
    setVersion((v) => v + 1);
  }

  return { data, error, loading: !data && !error, reload };
}
