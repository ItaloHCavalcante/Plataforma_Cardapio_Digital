import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, CircularProgress } from '@mui/material';
import { cardapios, modelos, type Modelo } from '../../services/cardapios';
import './cardapios.css';

function Previa({ id, modelo }: { id: number; modelo: Modelo }) {
  const [html, setHtml] = useState('');
  const [erro, setErro] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    cardapios.previa(id, modelo, abort.signal).then(setHtml).catch(() => {
      if (!abort.signal.aborted) setErro(true);
    });
    return () => abort.abort();
  }, [id, modelo]);

  if (erro) return <Alert severity="error">Não foi possível carregar a prévia deste restaurante.</Alert>;
  return html ? <iframe title="Prévia do cardápio" sandbox="" srcDoc={html} /> : <CircularProgress />;
}

export default function CriarCardapio() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const [modelo, selecionar] = useState<Modelo>('CLASSICO');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(false);

  async function salvar() {
    setSalvando(true);
    setErro(false);
    try {
      const menu = await cardapios.salvar(id, modelo);
      navigate('/meus-cardapios', { state: { salvo: menu.codigo } });
    } catch {
      setErro(true);
      setSalvando(false);
    }
  }

  return <>
    <Link className="back" to={'/restaurante/' + id}>← Voltar ao restaurante</Link>
    <div className="section-title">
      <h1>Criar cardápio</h1>
      <Link to="/meus-cardapios">Meus cardápios →</Link>
    </div>
    <div className="menu-editor">
      <div className="fields">
        <fieldset disabled={salvando}>
          <legend>Escolha um modelo</legend>
          {(Object.keys(modelos) as Modelo[]).map(tipo =>
            <label key={tipo} className="menu-choice">
              <span className={'sample ' + tipo} aria-hidden="true">Aa</span>
              <span><strong>{modelos[tipo].nome}</strong><small>{modelos[tipo].texto}</small></span>
              <input type="radio" name="modelo" checked={modelo === tipo} onChange={() => selecionar(tipo)} />
            </label>)}
        </fieldset>
        <p>Ao salvar, você cria um link público sem login. Alterações nos pratos e nos preços aparecem automaticamente.</p>
        {erro && <Alert severity="error">Não foi possível salvar o cardápio. Confira o restaurante e tente de novo.</Alert>}
        <Button variant="contained" disabled={salvando} onClick={salvar}>{salvando ? 'Salvando…' : 'Salvar cardápio'}</Button>
      </div>
      <div className="menu-preview">
        <Previa key={id + modelo} id={id} modelo={modelo} />
      </div>
    </div>
  </>;
}
