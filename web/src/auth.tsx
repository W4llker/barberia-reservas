import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, tokenStore } from './api/client';
import { Usuario } from './api/types';

interface Auth { usuario: Usuario | null; cargando: boolean; login: (e: string, p: string) => Promise<void>; logout: () => Promise<void> }
const Ctx = createContext<Auth>(null as unknown as Auth);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    (async () => {
      try { if (tokenStore.get()) setUsuario(await api.me()); } catch { tokenStore.clear(); } finally { setCargando(false); }
    })();
  }, []);
  const login = async (email: string, password: string) => {
    const r = await api.login(email, password);
    tokenStore.set(r.token);
    setUsuario(r.usuario);
  };
  const logout = async () => { await api.logout(); setUsuario(null); };
  return <Ctx.Provider value={{ usuario, cargando, login, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
