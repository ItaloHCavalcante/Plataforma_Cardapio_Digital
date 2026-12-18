import { createContext } from 'react';

export interface Usuario {
  role: 'ROLE_CLIENTE' | 'ROLE_RESTAURANTE' | 'ROLE_ADMIN';
  usuarioId: number;
  email?: string;
  exp: number;
}

interface Session {
  signed: boolean;
  user: Usuario | null;
  signIn: (token: string) => void;
  signOut: () => void;
}

export const AuthContext = createContext<Session | null>(null);
