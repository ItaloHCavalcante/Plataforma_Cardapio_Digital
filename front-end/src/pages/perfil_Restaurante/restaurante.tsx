import { Atendimento, EscolherMesa } from '../../components/Atendimento';
import { carrinhoService } from '../../services/carrinhoService';
import QRCodeRestaurante from '../../components/QRCodeRestaurante';
import { useState, useEffect } from 'react';
import { Alert, Button, CircularProgress, Snackbar, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import Editor from '../../components/Editor';
import MenuBook from '@mui/icons-material/MenuBook';
import Add from '@mui/icons-material/Add';
import Dish from '@mui/icons-material/RestaurantMenu';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import { produtoService, type Produto } from '../../services/produtoService';
import ModalFazerPedido from '../../components/ModalPedido/ModalFazerPedido';
import { foto, moeda } from '../../components/display';

export default function Restaurante() {
  const { id } = useParams();
  const { hash } = useLocation();
  const { user } = useAuth();
  const [restaurante, setRestaurante] = useState<Estabelecimento>();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [error, setError] = useState(false);
  const [produto, setProduto] = useState<Produto | null>(null);
  const navigate = useNavigate();
  const [edicao, editar] = useState<Produto | Estabelecimento>();
  const [exclusao, excluir] = useState<Produto | Estabelecimento>();
  const [falha, setFalha] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [versao, atualizar] = useState(0);
  const [mesa, setMesa] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([estabelecimentoService.buscarPorId(Number(id)), produtoService.listarPorEstabelecimento(Number(id))])
      .then(([rest, itens]) => {
        if (active) {
          const atual = carrinhoService.obterCarrinho()[0];
          setMesa(!rest.deliveryAtivo && atual?.estabelecimentoId === rest.id && atual.mesa && rest.mesas.includes(atual.mesa) ? atual.mesa : '');
          setRestaurante(rest);
          setProdutos(itens);
        }
      }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [id, versao]);

  useEffect(() => {
    if (hash && produtos.length) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' });
    }
  }, [hash, produtos]);

  if (error) return <Alert severity="error">Não foi possível carregar o cardápio.</Alert>;
  if (!restaurante) return <CircularProgress />;
  const dono = user?.role === 'ROLE_RESTAURANTE' && user.usuarioId === restaurante.usuarioId;
  const cliente = user?.role === 'ROLE_CLIENTE';
  const gerencia = dono || user?.role === 'ROLE_ADMIN';

  if (edicao) return <Editor atual={edicao} restauranteId={'preco' in edicao ? restaurante.id : undefined}
    onClose={saved => {
      editar(undefined);
      if (saved) atualizar(v => v + 1);
    }} />;

  async function confirmar() {
    if (!exclusao) return;
    setSalvando(true);
    try {
      if ('preco' in exclusao) {
        await produtoService.deletar(exclusao.id);
        setProdutos(lista => lista.filter(p => p.id !== exclusao.id));
      } else {
        await estabelecimentoService.excluir(exclusao.id);
        navigate('/dashboard', { replace: true });
      }
      excluir(undefined);
    } catch {
      setFalha(true);
    } finally {
      setSalvando(false);
    }
  }

  function acoes(item: Produto | Estabelecimento) {
    const tipo = 'preco' in item ? 'prato' : 'restaurante';
    return <div className="management">
      {dono && !('preco' in item) && <QRCodeRestaurante id={item.id} nome={item.nome} />}
      {dono && <Button color="inherit" onClick={() => editar(item)}>Editar {tipo}</Button>}
      <Button color="error" onClick={() => { setFalha(false); excluir(item); }}>Excluir {tipo}</Button>
    </div>;
  }

  return <>
    <Link className="back" to="/dashboard">← Restaurantes</Link>
    <section className="panel profile">
      {restaurante.capaUrl && <img src={foto(restaurante.capaUrl)} alt="" />}
      <div>
        <h1>{restaurante.nome}</h1>
        <p>{restaurante.descricao}</p>
        <small>{restaurante.endereco}</small>
        {gerencia && acoes(restaurante)}
      </div>
    </section>
    {dono && <Atendimento key={restaurante.id} loja={restaurante} onSave={setRestaurante} />}
    {cliente && !restaurante.deliveryAtivo && <section className="panel fields" style={{ marginTop: 16 }}>
      <h2>Pedido na mesa</h2>
      <EscolherMesa mesas={restaurante.mesas} valor={mesa} onChange={valor => {
        setMesa(valor);
        carrinhoService.selecionarMesa(restaurante.id, valor);
      }} />
    </section>}
    <div className="section-title">
      <h2>Cardápio</h2>
      {dono && <div className="menu-create">
        <Button component={Link} color="inherit" to="/meus-cardapios">Meus cardápios</Button>
        <Button component={Link} variant="outlined" startIcon={<MenuBook />} to={'/restaurante/' + id + '/criar-cardapio'}>Criar cardápio</Button>
        <Button component={Link} variant="contained" startIcon={<Add />} to={'/restaurante/' + id + '/adicionar-item'}>Adicionar prato</Button>
      </div>}
    </div>
    {!produtos.length && <div className="panel empty">Ainda não há pratos neste cardápio.</div>}
    <div className="dishes">
      {produtos.map(item => <article id={'item-' + item.id} aria-current={hash === '#item-' + item.id ? 'location' : undefined} className="panel dish" key={item.id}>
        <div className="cover">{item.imagemUrl ? <img src={foto(item.imagemUrl)} alt="" /> : <Dish />}</div>
        <div className="details">
          <h3>{item.nome}</h3>
          <p>{item.descricao}</p>
          <strong>{moeda(item.preco)}</strong>
          {gerencia && acoes(item)}
        </div>
        {cliente && <button className="order-add" disabled={!restaurante.deliveryAtivo && !mesa} type="button" aria-label={'Pedir ' + item.nome} onClick={() => setProduto(item)}><Add /></button>}
      </article>)}
    </div>
    <Dialog open={!!exclusao} onClose={() => !salvando && excluir(undefined)}>
      <DialogTitle>Excluir {exclusao?.nome}?</DialogTitle>
      <DialogContent>
        {exclusao && 'preco' in exclusao ? 'O prato sairá do cardápio.' : 'O restaurante e seus pratos sairão do catálogo.'}
        {' '}Os pedidos anteriores serão preservados.
        {falha && <Alert severity="error">Não foi possível concluir a exclusão.</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" disabled={salvando} onClick={() => excluir(undefined)}>Cancelar</Button>
        <Button variant="contained" color="error" disabled={salvando} onClick={confirmar}>Excluir</Button>
      </DialogActions>
    </Dialog>
    {produto && <ModalFazerPedido produto={produto} mesa={mesa || undefined} estabelecimentoId={restaurante.id}
      onClose={() => setProduto(null)} onAdded={() => setAdded(true)} />}
    <Snackbar open={added} onClose={() => setAdded(false)} autoHideDuration={4000} message="Item adicionado" action={<Button component={Link} to="/finalizar-pedido">Ver carrinho</Button>} />
  </>;
}
