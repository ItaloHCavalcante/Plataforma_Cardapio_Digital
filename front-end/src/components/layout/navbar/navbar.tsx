import { useState } from 'react';
import { IconButton, Menu, MenuItem, Divider } from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';
import Search from '@mui/icons-material/Search';
import Account from '@mui/icons-material/AccountCircleOutlined';
import Place from '@mui/icons-material/PlaceOutlined';
import Cart from '@mui/icons-material/ShoppingBagOutlined';
import Orders from '@mui/icons-material/ReceiptLongOutlined';
import MenuBook from '@mui/icons-material/MenuBook';
import Store from '@mui/icons-material/Storefront';
import Stats from '@mui/icons-material/BarChart';
import Logout from '@mui/icons-material/Logout';
import logo from '../../../assets/images/orange-icon.png';
import { useAuth } from '../../../hooks/useAuth';

export default function Navbar() {
  const { signOut, user } = useAuth();
  const loja = user?.role === 'ROLE_RESTAURANTE';
  const perfil = loja ? 'Restaurante' : user?.role === 'ROLE_ADMIN' ? 'Administrador' : 'Cliente';
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [params] = useSearchParams();
  const query = params.get('q') || '';
  return <header className="topbar">
    <nav className="wrap" aria-label="Principal">
      <Link to="/dashboard"><img src={logo} alt="Cardapiu" /></Link>
      <form role="search" action="/search">
        <input key={query} name="q" defaultValue={query} type="search" placeholder="Buscar restaurantes ou itens" aria-label="Buscar restaurantes ou itens" />
        <IconButton type="submit" aria-label="Buscar"><Search /></IconButton>
      </form>
      {user?.role === 'ROLE_CLIENTE' && <IconButton component={Link} to="/meus-pedidos" color="inherit" aria-label="Meus pedidos" title="Meus pedidos"><Orders /></IconButton>}
      {loja && <IconButton component={Link} to="/comanda" color="inherit" aria-label="Comanda" title="Comanda"><Orders /></IconButton>}
      {user?.role === 'ROLE_CLIENTE' && <IconButton component={Link} to="/finalizar-pedido" color="inherit" aria-label="Carrinho" title="Carrinho"><Cart /></IconButton>}
      <IconButton color="inherit" aria-label="Minha conta" aria-haspopup="menu" aria-expanded={!!anchor} onClick={e => setAnchor(e.currentTarget)}><Account /></IconButton>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} onClick={() => setAnchor(null)}>
        {user?.email && <MenuItem disabled>{perfil} · {user.email}</MenuItem>}
        {user?.role === 'ROLE_CLIENTE' && <MenuItem component={Link} to="/meus-pedidos"><Orders />Meus pedidos</MenuItem>}
        {user?.role === 'ROLE_CLIENTE' && <MenuItem component={Link} to="/meu-endereco"><Place />Meu endereço</MenuItem>}
        {loja && <MenuItem component={Link} to="/cadastro-restaurante"><Store />Cadastrar restaurante</MenuItem>}
        {loja && <MenuItem component={Link} to="/meus-cardapios"><MenuBook />Meus cardápios</MenuItem>}
        {loja && <MenuItem component={Link} to="/comanda"><Orders />Comanda</MenuItem>}
        {loja && <MenuItem component={Link} to="/estatisticas"><Stats />Estatísticas</MenuItem>}
        <Divider />
        <MenuItem onClick={signOut}><Logout />Sair</MenuItem>
      </Menu>
    </nav>
  </header>;
}
