import { useLayoutEffect, useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { isAxiosError } from 'axios';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import logo from '../../assets/images/orange-icon.png';
import Footer from '../../components/layout/footer/footer';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

export default function CadastroParceiro() {
  const { user, signIn } = useAuth();
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const navigate = useNavigate();

  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);

  if (!salvando && user?.role === 'ROLE_RESTAURANTE') return <Navigate to="/cadastro-restaurante" replace />;

  async function cadastrar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    setSalvando(true);
    setErro('');
    try {
      const { data } = await api.post<{ token: string; restauranteId: number }>('/usuarios/restaurante', {
        nome: dados.get('responsavel'),
        email: dados.get('email'),
        senha: dados.get('senha'),
        restaurante: {
          nome: dados.get('nome'),
          cnpj: dados.get('cnpj'),
          endereco: dados.get('endereco'),
          descricao: dados.get('descricao'),
        },
      });
      signIn(data.token);
      window.scrollTo(0, 0);
      navigate('/restaurante/' + data.restauranteId, { replace: true });
    } catch (error) {
      setErro((isAxiosError(error) && error.response?.data?.message) || 'Não foi possível cadastrar o restaurante. Tente novamente.');
      setSalvando(false);
    }
  }

  return <div className="app-shell">
    <header className="topbar">
      <nav className="wrap">
        <Link to="/home"><img src={logo} alt="Cardapiu" /></Link>
        <Button component={Link} to="/login">Entrar</Button>
      </nav>
    </header>
    <main className="wrap content">
      <div className="editor">
        <Link className="back" to="/home">← Início</Link>
        <h1>Cadastre seu restaurante</h1>
        <p>Crie sua conta de responsável e comece a montar o cardápio.</p>
        {user && <Alert severity="info" sx={{ mt: 2 }}>Use outro e-mail. Ao concluir, você entrará na nova conta de restaurante.</Alert>}
        <form className="panel split" onSubmit={cadastrar}>
          <section className="fields">
            <h2>Seu acesso</h2>
            <TextField name="responsavel" label="Nome do responsável" autoComplete="name" required />
            <TextField name="email" label="E-mail" type="email" autoComplete="email" required />
            <TextField name="senha" label="Senha" type="password" autoComplete="new-password" required
              helperText="Use pelo menos 6 caracteres." slotProps={{ htmlInput: { minLength: 6 } }} />
          </section>
          <section className="fields">
            <h2>Seu restaurante</h2>
            <TextField name="nome" label="Nome do restaurante" autoComplete="organization" required />
            <TextField name="cnpj" label="CNPJ" placeholder="00.000.000/0000-00" required />
            <TextField name="endereco" label="Endereço" required />
            <TextField name="descricao" label="Descrição" multiline rows={3} required />
            {erro && <Alert severity="error">{erro}</Alert>}
            <Button type="submit" variant="contained" disabled={salvando}>
              {salvando ? 'Cadastrando…' : 'Criar perfil do restaurante'}
            </Button>
          </section>
        </form>
      </div>
    </main>
    <Footer />
  </div>;
}
