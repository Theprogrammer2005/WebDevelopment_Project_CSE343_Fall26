import { useEffect, useState } from 'react';
import { api, setToken } from '../lib/api.js';
import { AuthContext } from '../lib/useAuth.js';

// Keeps the person signed in. Each app passes its own role, so the two apps have separate sessions.
export default function AuthProvider({ role, children }) {
  const storageKey = `${role}-session`;

  const [user, setUser] = useState(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    setToken(saved?.token);
    return saved?.user ?? null;
  });

  function startSession(session) {
    localStorage.setItem(storageKey, JSON.stringify(session));
    setToken(session.token);
    setUser(session.user);
  }

  function signOut() {
    localStorage.removeItem(storageKey);
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    const onExpired = () => {
      localStorage.removeItem(storageKey);
      setToken(null);
      setUser(null);
    };
    window.addEventListener('session-expired', onExpired);
    return () => window.removeEventListener('session-expired', onExpired);
  }, [storageKey]);

  const send = async (path, values) =>
    startSession(await api(path, { method: 'POST', body: { ...values, role } }));

  const auth = {
    user,
    signOut,
    signIn: (values) => send('/auth/login', values),
    register: (values) => send('/auth/register', values),
  };
  return <AuthContext value={auth}>{children}</AuthContext>;
}
