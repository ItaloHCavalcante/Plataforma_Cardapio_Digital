import { useEffect, useState } from 'react';
import { Alert, CircularProgress } from '@mui/material';
import Money from '@mui/icons-material/PaymentsOutlined';
import Orders from '@mui/icons-material/ReceiptLongOutlined';
import Stats from '@mui/icons-material/TrendingUp';
import Store from '@mui/icons-material/Storefront';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { estabelecimentoService } from '../../services/estabelecimentoService';
import { pedidoService, type Pedido } from '../../services/pedidoService';
import { moeda } from '../../components/display';

export default function Estatisticas() {
  const { user } = useAuth();
  const [dados, setDados] = useState<{ id: number; nome: string; pedidos: number; total: number }[]>();
  const [erro, setErro] = useState(false);
  useEffect(() => {
    async function carregar() {
      const lista = await estabelecimentoService.listarTodos();
      const meus = lista.filter(r => Number(r.usuarioId) === Number(user?.usuarioId));
      return Promise.all(meus.map(async ({ id, nome }) => {
        const pedidos: Pedido[] = await pedidoService.listarPorEstabelecimento(id);
        const vendas = pedidos.filter(p => p.status === 'CONCLUIDO');
        return { id, nome, pedidos: vendas.length, total: vendas.reduce((s, p) => s + Number(p.total), 0) };
      }));
    }
    carregar().then(setDados).catch(() => setErro(true));
  }, [user]);

  if (erro) return <Alert severity="error">Não foi possível carregar as estatísticas.</Alert>;
  if (!dados) return <CircularProgress />;
  const total = dados.reduce((s, r) => s + r.total, 0);
  const pedidos = dados.reduce((s, r) => s + r.pedidos, 0);
  const indicadores = [
    { titulo: 'Faturamento', valor: moeda(total), Icon: Money },
    { titulo: 'Pedidos concluídos', valor: pedidos, Icon: Orders },
    { titulo: 'Ticket médio', valor: moeda(pedidos ? total / pedidos : 0), Icon: Stats },
    { titulo: 'Restaurantes', valor: dados.length, Icon: Store },
  ];
  return <>
    <h1>Estatísticas</h1>
    <p>Resumo de todos os pedidos concluídos nos seus restaurantes.</p>
    <div className="catalog metrics">
      {indicadores.map(({ titulo, valor, Icon }) => <div className="panel" key={titulo}>
        <Icon /><p>{titulo}</p><h2>{valor}</h2>
      </div>)}
    </div>
    <section className="panel">
      <h2>Vendas por restaurante</h2>
      {dados.map(r => <div className="line sales" key={r.id}>
        <Link to={'/restaurante/' + r.id}>{r.nome}</Link>
        <span>{r.pedidos} {r.pedidos === 1 ? 'pedido' : 'pedidos'}</span>
        <strong>{moeda(r.total)}</strong>
      </div>)}
      {!dados.length && <Link className="back" to="/cadastro-restaurante">Cadastrar restaurante →</Link>}
    </section>
  </>;
}
