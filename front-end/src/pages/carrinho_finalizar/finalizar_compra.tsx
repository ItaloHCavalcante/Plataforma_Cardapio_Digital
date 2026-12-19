import { useEffect, useState } from 'react';
import { Button, Alert, RadioGroup, Radio, FormControlLabel, CircularProgress } from '@mui/material';
import Cart from '@mui/icons-material/ShoppingBagOutlined';
import { Link, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { pedidoService } from '../../services/pedidoService';
import { carrinhoService } from '../../services/carrinhoService';
import { EscolherMesa } from '../../components/Atendimento';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import CamposEndereco from '../../components/CamposEndereco';
import { lerEndereco, meuEndereco, type Endereco } from '../../services/endereco';
import Quantidade from '../../components/Quantidade';
import { foto, moeda } from '../../components/display';

export default function FinalizarPedido() {
  const navigate = useNavigate();
  const [items, setItems] = useState(carrinhoService.obterCarrinho);
  const [salvo, setSalvo] = useState<Endereco | null>();
  const [outro, setOutro] = useState(false);
  const [erroPerfil, setErroPerfil] = useState(false);
  const [loja, setLoja] = useState<Estabelecimento | null>();
  const [mesa, setMesa] = useState(items[0]?.mesa ?? '');
  const id = items[0]?.estabelecimentoId;
  useEffect(() => {
    if (!id) return;
    estabelecimentoService.buscarPorId(id).then(rest => {
      setLoja(rest);
      if (!rest.deliveryAtivo) return;
      meuEndereco().then(setSalvo).catch(() => {
        setErroPerfil(true);
        setSalvo(null);
      });
    }).catch(() => setLoja(null));
  }, [id]);
  const delivery = loja?.deliveryAtivo;
  const mesaValida = loja?.mesas.includes(mesa);
  const pronto = loja && (delivery ? salvo !== undefined : mesaValida);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const total = items.reduce((sum, item) => sum + item.preco * item.quantidade, 0);

  async function confirmar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pronto) return;
    setError('');
    setSaving(true);
    try {
      await pedidoService.criar({
        estabelecimentoId: items[0].estabelecimentoId,
        mesa: delivery ? undefined : mesa,
        endereco: !delivery || (salvo && !outro) ? undefined : lerEndereco(new FormData(event.currentTarget)),
        itens: items.map(i => ({ produtoId: i.id, quantidade: i.quantidade })),
      });
      carrinhoService.limparCarrinho();
      navigate('/meus-pedidos', { replace: true });
    } catch (e) {
      setError((isAxiosError(e) && e.response?.data?.message) || 'Erro ao processar o pedido. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  if (!items.length) return <div className="panel empty">
    <Cart /><h1>Seu carrinho está vazio</h1>
    <Button component={Link} variant="contained" to="/dashboard">Explorar restaurantes</Button>
  </div>;

  return <>
    <Link className="back" to={'/restaurante/' + items[0].estabelecimentoId}>← Voltar ao cardápio</Link>
    <h1>Finalizar pedido</h1>
    <div className="split checkout">
      <section className="panel">
        <h2>Seu carrinho</h2>
        {items.map(item => <div className="cart-line" key={item.id}>
          {item.imagemUrl && <img src={foto(item.imagemUrl)} alt="" />}
          <div><h3>{item.nome}</h3><p>{moeda(item.preco)} por unidade</p></div>
          <Quantidade removivel valor={item.quantidade} onChange={n => setItems(carrinhoService.atualizarQuantidade(item.id, n))} />
          <strong>{moeda(item.preco * item.quantidade)}</strong>
        </div>)}
      </section>
      <form className="panel fields" onSubmit={confirmar}>
        {loja === undefined ? <CircularProgress size={24} /> : !loja ?
          <Alert severity="error">Não foi possível consultar o restaurante. Recarregue a página.</Alert> :
          !delivery ? <>
            <h2>Pedido na mesa</h2>
            <EscolherMesa mesas={loja.mesas} valor={mesaValida ? mesa : ''} onChange={valor => {
              setMesa(valor);
              carrinhoService.selecionarMesa(loja.id, valor);
            }} />
          </> : <>
            <h2>Entrega</h2>
            {salvo === undefined ? <CircularProgress size={24} /> : <>
              {salvo ? <RadioGroup aria-label="Endereço de entrega" value={outro ? 'outro' : 'salvo'}
                onChange={e => setOutro(e.target.value === 'outro')}>
                <FormControlLabel value="salvo" control={<Radio />} label="Usar endereço salvo" />
                <div className="saved-address">
                  <strong>{salvo.rua}, {salvo.numero}</strong>
                  <div>{salvo.bairro}, {salvo.cidade}</div>
                  <Link to="/meu-endereco?voltar=carrinho">Editar endereço salvo</Link>
                </div>
                <FormControlLabel value="outro" control={<Radio />} label="Usar outro endereço" />
              </RadioGroup> : erroPerfil
                ? <Alert severity="warning">Não foi possível consultar o perfil. Informe o endereço abaixo.</Alert>
                : <Link to="/meu-endereco?voltar=carrinho">Salvar um endereço no perfil</Link>}
              {(!salvo || outro) && <div className="fields">
                <p>Ao confirmar o pedido, este será seu novo endereço padrão.</p>
                <CamposEndereco />
              </div>}
            </>}
            <div className="line">Subtotal <span>{moeda(total)}</span></div>
            <div className="line">Entrega estimada <span>{moeda(5)}</span></div>
            <h3 className="line">Total estimado <span>{moeda(total + 5)}</span></h3>
          </>}
        {loja && !delivery && <h3 className="line">Total <span>{moeda(total)}</span></h3>}
        {error && <Alert severity="error">{error}</Alert>}
        <Button type="submit" variant="contained" disabled={saving || !pronto}>{saving ? 'Enviando…' : 'Confirmar pedido'}</Button>
      </form>
    </div>
  </>;
}
