import { useState } from 'react';

// Runs something the person started, like saving a form, and tracks "busy" and "error" for it.
export function useAction(action) {
  const [state, setState] = useState({ busy: false, error: '' });

  async function run(...args) {
    setState({ busy: true, error: '' });
    try {
      await action(...args);
      setState({ busy: false, error: '' });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  }

  return { ...state, run };
}
