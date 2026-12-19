import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { Alert, CircularProgress } from '@mui/material';
import RestauranteCard from '../../components/RestauranteCard/restauranteCard';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';

export default function Dashboard({ todos = false }) {
  const { user } = useAuth();
  const cliente = user?.role === 'ROLE_CLIENTE';
  const [dados, setLista] = useState<Estabelecimento[]>([]);
  const lista = cliente ? dados.filter(r => r.deliveryAtivo) : dados;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    estabelecimentoService.listarTodos().then(setLista).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);
  return <>
    {cliente && !todos ? <section className="banner">
      <h1>O que vamos<br /> <em>pedir hoje?</em></h1>
      <p>Escolha um restaurante e explore o cardápio.</p>
    </section> : todos && <Link className="back" to="/dashboard">← Restaurantes</Link>}
    <div className="section-title">
      {!cliente ? <h1>{user?.role === 'ROLE_ADMIN' ? 'Administrar restaurantes' : 'Meus restaurantes'}</h1> : !todos ? <h2>Restaurantes em destaque</h2> : <h1>Todos os restaurantes</h1>}
      {cliente && !todos && <Link to="/search">Ver todos →</Link>}
    </div>
    {loading ? <CircularProgress /> : error ? <Alert severity="error">Não foi possível carregar os restaurantes.</Alert> :
      lista.length ? <div className="catalog">
        {(cliente && !todos ? lista.slice(0, 7) : lista).map(item => <RestauranteCard key={item.id} item={item} />)}
      </div> : <div className="panel empty">
        <h2>Nenhum restaurante encontrado</h2>
        {user?.role === 'ROLE_RESTAURANTE' && <Link to="/cadastro-restaurante">Cadastrar restaurante</Link>}
      </div>}
  </>;
}
