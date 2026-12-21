import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

// const { user, signIn, register, signOut } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
