import { useContext } from 'react';
import { AuthContext } from '../context/session';

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('AuthProvider ausente');
    return context;
}