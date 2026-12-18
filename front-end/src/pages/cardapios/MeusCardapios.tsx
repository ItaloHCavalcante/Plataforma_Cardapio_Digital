import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton } from '@mui/material';
import Delete from '@mui/icons-material/DeleteOutline';
import Download from '@mui/icons-material/Download';
import MenuBook from '@mui/icons-material/MenuBook';
import QRCodeRestaurante from '../../components/QRCodeRestaurante';
import { cardapios, modelos, type Cardapio } from '../../services/cardapios';
import { estabelecimentoService, type Estabelecimento } from '../../services/estabelecimentoService';
import { foto } from '../../components/display';
import './cardapios.css';

function Publicacao({ menu, remover }: { menu: Cardapio; remover: () => void }) {
  const [dialogo, abrir] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const titulo = modelos[menu.modelo].nome;
  const caminho = '/cardapio/' + menu.codigo;

  async function executar(acao: 'pdf' | 'excluir') {
    setOcupado(true);
    setErro('');
    try {
      if (acao === 'pdf') await cardapios.baixar(menu);
      else {
        await cardapios.excluir(menu.codigo);
        remover();
      }
    } catch {
      setErro(acao === 'pdf' ? 'Falha ao gerar o PDF. Tente novamente.' : 'Não foi possível excluir o cardápio.');
    } finally {
      abrir(false);
      setOcupado(false);
    }
  }

  return <article className="panel menu-publication">
    <div className={'menu-cover ' + menu.modelo}>
      {menu.estabelecimento.capaUrl && <img src={foto(menu.estabelecimento.capaUrl)} alt="" />}
      <h2>{menu.estabelecimento.nome}</h2>
    </div>
    <div className="menu-tools">
      <div className="line">
        <h3>{titulo}</h3>
        <IconButton aria-label={'Excluir modelo ' + titulo} disabled={ocupado} onClick={() => abrir(true)}><Delete /></IconButton>
      </div>
      <Button variant="contained" href={caminho} target="_blank" rel="noopener">Abrir cardápio ↗</Button>
      <div className="menu-buttons">
        <Button color="inherit" disabled={ocupado} startIcon={<Download />} onClick={() => executar('pdf')}>
          {ocupado && !dialogo ? 'Gerando…' : 'Baixar PDF'}
        </Button>
        <QRCodeRestaurante id={menu.estabelecimentoId} nome={menu.estabelecimento.nome + ' · ' + titulo} codigo={menu.codigo} />
      </div>
      {erro && <Alert severity="error">{erro}</Alert>}
    </div>
    <Dialog open={dialogo} onClose={() => !ocupado && abrir(false)}>
      <DialogTitle>Excluir o cardápio {titulo}?</DialogTitle>
      <DialogContent>O link e os QR Codes deste modelo deixarão de funcionar. Os pratos de {menu.estabelecimento.nome} serão mantidos.</DialogContent>
      <DialogActions>
        <Button color="inherit" disabled={ocupado} onClick={() => abrir(false)}>Cancelar</Button>
        <Button color="error" disabled={ocupado} onClick={() => executar('excluir')}>Excluir</Button>
      </DialogActions>
    </Dialog>
  </article>;
}

export default function MeusCardapios() {
  const [lista, setLista] = useState<Cardapio[]>();
  const [lojas, setLojas] = useState<Estabelecimento[]>([]);
  const [erro, setErro] = useState(false);
  const { state } = useLocation();

  useEffect(() => {
    Promise.all([cardapios.listar(), estabelecimentoService.listarTodos()]).then(([menus, restaurantes]) => {
      setLista(menus);
      setLojas(restaurantes);
    }).catch(() => setErro(true));
  }, []);

  if (erro) return <Alert severity="error">Não foi possível carregar seus cardápios.</Alert>;
  if (!lista) return <CircularProgress />;

  return <>
    <h1>Meus cardápios</h1>
    <p>O QR Code acompanha as mudanças do restaurante. Baixe outro PDF sempre que precisar de uma cópia atualizada.</p>
    {lista.some(menu => menu.codigo === state?.salvo) &&
      <Alert severity="success" sx={{ mt: 2 }}>Cardápio salvo. Você já pode compartilhar o QR Code.</Alert>}
    {!lojas.length && <div className="panel empty"><Link to="/cadastro-restaurante">Cadastre seu restaurante para começar →</Link></div>}
    {lojas.map(loja => {
      const menus = lista.filter(menu => menu.estabelecimentoId === loja.id);
      return <section className="menu-section" key={loja.id}>
        <div className="section-title">
          <h2>{loja.nome}</h2>
          <Button component={Link} variant="outlined" startIcon={<MenuBook />} to={'/restaurante/' + loja.id + '/criar-cardapio'}>Criar cardápio</Button>
        </div>
        {menus.length ? <div className="menu-library">
          {menus.map(menu => <Publicacao key={menu.codigo} menu={menu}
            remover={() => setLista(atual => atual?.filter(m => m.codigo !== menu.codigo))} />)}
        </div> : <div className="panel empty">
          <MenuBook /><h3>Nenhum cardápio salvo</h3><p>Escolha um modelo para publicar os pratos desta loja.</p>
        </div>}
      </section>;
    })}
  </>;
}
