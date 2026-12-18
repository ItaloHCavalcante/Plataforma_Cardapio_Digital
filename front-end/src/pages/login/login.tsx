import { useState } from 'react';
import { Alert, Button, Checkbox, FormControlLabel, TextField } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { authService, cadastroService } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import CamposEndereco from '../../components/CamposEndereco';
import { lerEndereco } from '../../services/endereco';
import logo from '../../assets/images/orange-icon.png';
import Footer from '../../components/layout/footer/footer';

export default function Login({ cadastro = false }) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [comEndereco, setComEndereco] = useState(false);
  const { state } = useLocation();
  const destino = /^\/restaurante\/\d+$/.test(state?.destino) ? state.destino : '/dashboard';
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email'));
    const senha = String(form.get('senha'));
    setLoading(true);
    setErro('');
    try {
      const data = cadastro
        ? await cadastroService.cadastro(String(form.get('nome')), email, senha, comEndereco ? lerEndereco(form) : undefined)
        : await authService.login(email, senha);
      signIn(data.token);
      navigate(destino, { replace: true });
    } catch (error) {
      setErro((isAxiosError(error) && error.response?.data?.message) || 'Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return <div className="app-shell">
    <main className="access">
      <div className="wrap">
        <Link to="/home"><img src={logo} alt="Cardapiu" /></Link>
        <form className="panel fields" onSubmit={submit}>
          <div>
            <h1>{cadastro ? 'Crie sua conta' : 'Boas-vindas!'}</h1>
            <p>{cadastro ? 'Crie seu perfil de cliente para fazer pedidos.' : 'Entre na sua conta para continuar.'}</p>
          </div>
          {cadastro && <TextField name="nome" autoComplete="name" required label="Nome" />}
          <TextField name="email" autoComplete="email" required type="email" label="E-mail" />
          <TextField name="senha" autoComplete={cadastro ? 'new-password' : 'current-password'} required type="password" label="Senha" />
          {cadastro && <FormControlLabel label="Cadastrar endereço de entrega" control={
            <Checkbox checked={comEndereco} onChange={e => setComEndereco(e.target.checked)} />
          } />}
          {cadastro && comEndereco && <CamposEndereco />}
          {erro && <Alert severity="error">{erro}</Alert>}
          <Button type="submit" variant="contained" disabled={loading}>{loading ? 'Aguarde…' : cadastro ? 'Criar conta' : 'Entrar'}</Button>
          <div className="access-link">{cadastro ? 'Já tem uma conta? ' : 'Ainda não tem uma conta? '}
            <Link state={state} to={cadastro ? '/login' : '/cadastro-usuario'}>{cadastro ? 'Entrar' : 'Cadastre-se'}</Link>
          </div>
        </form>
      </div>
    </main>
    <Footer />
  </div>;
}
