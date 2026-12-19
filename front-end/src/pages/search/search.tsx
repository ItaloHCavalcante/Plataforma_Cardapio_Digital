import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, CircularProgress } from '@mui/material';
import Dish from '@mui/icons-material/RestaurantMenu';
import RestauranteCard, { LinkRestaurante } from '../../components/RestauranteCard/restauranteCard';
import { foto, moeda } from '../../components/display';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import { produtoService, type Produto } from '../../services/produtoService';
import Dashboard from '../dashboard/dashboard';

function normalizar(texto: string) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

function Resultados({ termo }: { termo: string }) {
  const [lista, setLista] = useState<Estabelecimento[]>();
  const [itens, setItens] = useState<Produto[]>();
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    Promise.all([estabelecimentoService.listarTodos(), produtoService.buscarPorNome(termo)])
      .then(([restaurantes, produtos]) => {
        if (!ativo) return;
        setLista(restaurantes);
        setItens(produtos);
      })
      .catch(() => { if (ativo) setErro(true); });
    return () => { ativo = false; };
  }, [termo]);

  if (erro) return <Alert severity="error">Não foi possível realizar a busca. Tente novamente.</Alert>;
  if (!lista || !itens) return <CircularProgress aria-label="Buscando" />;

  const busca = normalizar(termo);
  const restaurantes = lista.filter(r => normalizar(r.nome).includes(busca));
  const lojas = new Map(lista.map(r => [r.id, r]));

  return <>
    <Link className="back" to="/dashboard">← Restaurantes</Link>
    <h1>Resultados para “{termo}”</h1>
    {restaurantes.length > 0 && <section>
      <h2 className="section-title">Restaurantes ({restaurantes.length})</h2>
      <div className="catalog">
        {restaurantes.map(item => <RestauranteCard key={item.id} item={item} />)}
      </div>
    </section>}
    {itens.length > 0 && <section>
      <h2 className="section-title">Itens do cardápio ({itens.length})</h2>
      <div className="dishes">
        {itens.map(item => {
          const loja = lojas.get(item.estabelecimentoId);
          if (!loja) return null;
          return <LinkRestaurante className="panel dish result" key={item.id} loja={loja} hash={'#item-' + item.id}>
              <div className="cover">{item.imagemUrl ? <img src={foto(item.imagemUrl)} alt="" /> : <Dish />}</div>
              <div className="details">
                <h3>{item.nome}</h3>
                <p>{loja.nome}{!loja.deliveryAtivo && ' · Delivery desativado'}</p>
                <strong>{moeda(item.preco)}</strong>
              </div>
            </LinkRestaurante>;
        })}
      </div>
    </section>}
    {!restaurantes.length && !itens.length && <div className="panel empty">
      <h2>Nenhum restaurante ou item encontrado</h2>
      <Link to="/search">Ver todos os restaurantes</Link>
    </div>}
  </>;
}

export default function Search() {
  const [params] = useSearchParams();
  const termo = params.get('q')?.trim();
  return termo ? <Resultados key={termo} termo={termo} /> : <Dashboard todos />;
}
