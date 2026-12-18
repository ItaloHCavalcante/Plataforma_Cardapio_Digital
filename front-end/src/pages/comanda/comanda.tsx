import { useState, useEffect } from 'react';
import { Alert, Button, CircularProgress, MenuItem, TextField, Snackbar } from '@mui/material';
import Orders from '@mui/icons-material/ReceiptLongOutlined';
import { Link } from 'react-router-dom';
import { pedidoService, type Pedido } from '../../services/pedidoService';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import { useAuth } from '../../hooks/useAuth';
import { moeda } from '../../components/display';

interface ComandaPedido extends Pedido {
  usuario?: { nome: string };
  itens: { id: number; quantidade: number; produto: { nome: string } }[];
}

function Pedidos({ id }: { id: number }) {
  const [lista, setLista] = useState<ComandaPedido[]>();
  const [erro, setErro] = useState('');
  const [busy, setBusy] = useState<number>();
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        const dados: ComandaPedido[] = await pedidoService.listarPorEstabelecimento(id);
        if (!ativo) return;
        setLista(dados.filter(p => ['PENDENTE', 'EM_PREPARO'].includes(p.status))
          .sort((a, b) => Number(b.status === 'EM_PREPARO') - Number(a.status === 'EM_PREPARO')));
        setErro('');
      } catch {
        if (ativo) setErro('Não foi possível atualizar a comanda.');
      }
    }
    if (!busy) carregar();
    const timer = setInterval(carregar, 10000);
    return () => { ativo = false; clearInterval(timer); };
  }, [id, busy]);

  async function atualizar(pedido: number, status: Pedido['status']) {
    setBusy(pedido);
    try {
      await pedidoService.atualizarStatus(pedido, status);
      setMensagem('Pedido #' + pedido + (status === 'CONCLUIDO' ? ' concluído.' : ' em preparo.'));
    } catch {
      setMensagem('Não foi possível alterar o pedido.');
    } finally {
      setBusy(undefined);
    }
  }

  if (erro) return <Alert severity="error">{erro}</Alert>;
  if (!lista) return <CircularProgress />;
  return <>
    {!lista.length && <div className="panel empty"><Orders /><h2>Nenhum pedido pendente</h2><p>Novos pedidos aparecerão aqui automaticamente.</p></div>}
    <div className="dishes">
      {lista.map(p => <article className="panel ticket" key={p.id}>
        <div className="line"><h3>Pedido #{p.id}</h3><small>{p.status === 'PENDENTE' ? 'Pendente' : 'Em preparo'}</small></div>
        <p>{p.usuario?.nome || 'Cliente'} · {p.endereco}</p>
        <ul>{p.itens.map(item => <li key={item.id}>{item.quantidade} × {item.produto.nome}</li>)}</ul>
        <h3 className="line">Total <span>{moeda(p.total)}</span></h3>
        <div className="actions">
          {p.status === 'PENDENTE' && <Button variant="outlined" disabled={!!busy} onClick={() => atualizar(p.id, 'EM_PREPARO')}>Iniciar preparo</Button>}
          <Button variant="contained" disabled={!!busy} onClick={() => atualizar(p.id, 'CONCLUIDO')}>Concluir pedido</Button>
        </div>
      </article>)}
    </div>
    <Snackbar open={!!mensagem} message={mensagem} onClose={() => setMensagem('')} autoHideDuration={4000} />
  </>;
}

export default function Comanda() {
  const { user } = useAuth();
  const [lista, setLista] = useState<Estabelecimento[]>();
  const [id, setId] = useState<number>();
  const [erro, setErro] = useState(false);

  useEffect(() => {
    estabelecimentoService.listarTodos().then(dados => {
      const meus = dados.filter(r => Number(r.usuarioId) === Number(user?.usuarioId));
      setLista(meus);
      setId(meus[0]?.id);
    }).catch(() => setErro(true));
  }, [user]);

  if (erro) return <Alert severity="error">Não foi possível carregar seus restaurantes.</Alert>;
  if (!lista) return <CircularProgress />;
  return <>
    <div className="section-title">
      <div><h1>Comanda digital</h1><p>Acompanhe os pedidos e atualize o preparo.</p></div>
      {id && <TextField select label="Restaurante" value={id} onChange={e => setId(Number(e.target.value))} sx={{ width: 'min(100%, 320px)' }}>
        {lista.map(rest => <MenuItem key={rest.id} value={rest.id}>{rest.nome}</MenuItem>)}
      </TextField>}
    </div>
    {id ? <Pedidos key={id} id={id} /> : <div className="panel empty">
      <h2>Você ainda não tem um restaurante</h2>
      <Link to="/cadastro-restaurante">Cadastrar restaurante →</Link>
    </div>}
  </>;
}
