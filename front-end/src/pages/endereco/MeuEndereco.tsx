import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, CircularProgress } from '@mui/material';
import CamposEndereco from '../../components/CamposEndereco';
import { lerEndereco, meuEndereco, salvarEndereco, type Endereco } from '../../services/endereco';

export default function MeuEndereco() {
  const [endereco, setEndereco] = useState<Endereco | null>();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [salvo, setSalvo] = useState(false);
  const [params] = useSearchParams();
  const carrinho = params.get('voltar') === 'carrinho';
  const navigate = useNavigate();

  useEffect(() => {
    meuEndereco().then(setEndereco).catch(() => setErro('Não foi possível carregar seu endereço.'));
  }, []);

  async function salvar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSalvando(true);
    setErro('');
    try {
      await salvarEndereco(lerEndereco(new FormData(event.currentTarget)));
      if (carrinho) navigate('/finalizar-pedido', { replace: true });
      else setSalvo(true);
    } catch {
      setErro('Não foi possível salvar. Confira os campos e tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  return <div className="address-page">
    <Link className="back" to={carrinho ? '/finalizar-pedido' : '/dashboard'}>← {carrinho ? 'Carrinho' : 'Restaurantes'}</Link>
    <h1>Meu endereço</h1>
    <p>Este será o endereço padrão para suas próximas entregas.</p>
    {endereco === undefined ? erro ? <Alert severity="error">{erro}</Alert> : <CircularProgress /> :
      <form className="panel fields" onSubmit={salvar} onChange={() => setSalvo(false)}>
        <CamposEndereco endereco={endereco} />
        {erro && <Alert severity="error">{erro}</Alert>}
        {salvo && <Alert severity="success">Endereço salvo no seu perfil.</Alert>}
        <Button type="submit" variant="contained" disabled={salvando}>
          {salvando ? 'Salvando…' : carrinho ? 'Salvar e voltar ao carrinho' : 'Salvar endereço'}
        </Button>
      </form>}
  </div>;
}
