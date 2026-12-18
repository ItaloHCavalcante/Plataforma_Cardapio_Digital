import { useState, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { AuthContext, type Usuario } from './session';

const chave = '@Cardapiu:token';

function restaurar() {
  const token = localStorage.getItem(chave);
  if (!token) return null;
  try {
    const user = jwtDecode<Usuario>(token);
    return user.role && user.exp > Date.now() / 1000 ? user : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(restaurar);

  function signIn(token: string) {
    const usuario = jwtDecode<Usuario>(token);
    if (user?.usuarioId !== usuario.usuarioId) localStorage.removeItem('@Cardapiu:carrinho');
    localStorage.setItem(chave, token);
    setUser(usuario);
  }

  function signOut() {
    localStorage.removeItem(chave);
    localStorage.removeItem('@Cardapiu:carrinho');
    setUser(null);
  }

  return <AuthContext.Provider value={{ signed: !!user, user, signIn, signOut }}>
    {children}
  </AuthContext.Provider>;
}
