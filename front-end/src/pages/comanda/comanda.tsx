import { useState, useEffect } from 'react';
import { Alert, Button, CircularProgress, MenuItem, TextField, Snackbar } from '@mui/material';
import Orders from '@mui/icons-material/ReceiptLongOutlined';
import { Link } from 'react-router-dom';
import { pedidoService, type PedidoDetalhado } from '../../services/pedidoService';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import { useAuth } from '../../hooks/useAuth';
import { moeda } from '../../components/display';

const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const statusPedido = {
  PENDENTE: 'Pendente',
  EM_PREPARO: 'Em preparo',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
};

export function MeusPedidos() {
  return <>
    <div className="section-title">
      <div><h1>Meus pedidos</h1><p>Acompanhe o preparo e consulte suas compras anteriores.</p></div>
      <Link to="/dashboard">Ver restaurantes →</Link>
    </div>
    <Pedidos />
  </>;
}

function Pedidos({ id }: { id?: number }) {
  const loja = id !== undefined;
  const [historico, setHistorico] = useState(false);
  const [lista, setLista] = useState<PedidoDetalhado[]>();
  const [erro, setErro] = useState('');
  const [busy, setBusy] = useState<number>();
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    if (busy) return;
    let ativo = true;
    let timer: number;
    async function carregar() {
      try {
        const dados = id === undefined
          ? await pedidoService.listarMeus()
          : await pedidoService.listarPorEstabelecimento(id);
        if (!ativo) return;
        setLista(dados);
        setErro('');
      } catch {
        if (ativo) setErro('Não foi possível atualizar os pedidos. Tentaremos novamente em instantes.');
      } finally {
        if (ativo) timer = window.setTimeout(carregar, 10000);
      }
    }
    carregar();
    return () => { ativo = false; window.clearTimeout(timer); };
  }, [id, busy]);

  async function atualizar(pedido: number, status: 'EM_PREPARO' | 'CONCLUIDO') {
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

  if (!lista) return erro ? <Alert severity="error">{erro}</Alert> : <CircularProgress />;
  const andamento = lista.filter(p => p.status === 'PENDENTE' || p.status === 'EM_PREPARO');
  if (loja) andamento.sort((a, b) => Number(b.status === 'EM_PREPARO') - Number(a.status === 'EM_PREPARO'));
  const concluidos = lista.filter(p => p.status === 'CONCLUIDO')
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const pedidos = historico ? concluidos : andamento;
  return <>
    <div className="order-filters" role="group" aria-label="Filtrar por situação">
      <button aria-pressed={!historico} onClick={() => setHistorico(false)}>Em andamento <span>{andamento.length}</span></button>
      <button aria-pressed={historico} onClick={() => setHistorico(true)}>{loja ? 'Concluídas' : 'Concluídos'} <span>{concluidos.length}</span></button>
    </div>
    {erro && <Alert severity="warning">{erro}</Alert>}
    {!pedidos.length && <div className="panel empty">
      <Orders />
      <h2>{historico ? 'Nenhum pedido concluído' : 'Nenhum pedido em andamento'}</h2>
      <p>{historico ? 'Os pedidos finalizados aparecerão aqui.' : 'Novos pedidos aparecerão aqui automaticamente.'}</p>
    </div>}
    <div className="dishes">
      {pedidos.map(p => <article className="panel ticket" key={p.id}>
        <div className="line">
          <h3>Pedido #{p.id}</h3>
          <small data-status={p.status}>{statusPedido[p.status]}</small>
        </div>
        <time dateTime={p.createdAt}>Pedido em {dataHora.format(new Date(p.createdAt))}</time>
        {historico && <time dateTime={p.updatedAt}>Concluído em {dataHora.format(new Date(p.updatedAt))}</time>}
        <p><strong>{loja ? p.usuario?.nome : p.estabelecimento?.nome}</strong><br />{p.mesa ? 'Mesa ' + p.mesa : p.endereco}</p>
        <ul>{p.itens.map(item => <li className="line" key={item.id}>
          <span>{item.quantidade} × {item.produto.nome}</span>
          <span>{moeda(item.quantidade * item.precoUnitario)}</span>
        </li>)}</ul>
        <h3 className="line">Total <span>{moeda(p.total)}</span></h3>
        {loja && !historico && <div className="actions">
          {p.status === 'PENDENTE' && <Button variant="outlined" disabled={!!busy} onClick={() => atualizar(p.id, 'EM_PREPARO')}>Iniciar preparo</Button>}
          <Button variant="contained" disabled={!!busy} onClick={() => atualizar(p.id, 'CONCLUIDO')}>Concluir pedido</Button>
        </div>}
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
