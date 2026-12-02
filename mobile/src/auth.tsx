// Sesión de la app: token en SecureStore, usuario en memoria. Decide qué pila se muestra.
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, setOnUnauthorized, tokenStore } from '@/api/client';
import { Usuario } from '@/api/types';

interface Auth {
  usuario: Usuario | null; cargando: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const Ctx = createContext<Auth>(null as unknown as Auth);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setOnUnauthorized(() => setUsuario(null));
    (async () => {
      try { if (await tokenStore.get()) setUsuario(await api.me()); } catch { await tokenStore.clear(); }
      finally { setCargando(false); }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const r = await api.login(email, password);
    await tokenStore.set(r.token);
    setUsuario(r.usuario);
  };
  const logout = async () => { await api.logout(); setUsuario(null); };

  return <Ctx.Provider value={{ usuario, cargando, login, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
