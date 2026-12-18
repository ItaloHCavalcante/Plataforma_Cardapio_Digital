import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CriarCardapio from './pages/cardapios/CriarCardapio';
import MeusCardapios from './pages/cardapios/MeusCardapios';
import MeuEndereco from './pages/endereco/MeuEndereco';
import Login from './pages/login/login';
import Cadastro from './pages/cadastro/cadastro';
import { AuthProvider } from './context/authContext';
import { PrivateRoute, PorPerfil } from './router/privateRoute';
import Apresentation from './pages/apresentation/apresentation';
import Dashboard from './pages/dashboard/dashboard';
import Restaurante from './pages/perfil_Restaurante/restaurante';
import CadastroParceiro from './pages/cadastroRestaurante/CadastroParceiro';
import CadastroRestaurante from './pages/cadastroRestaurante/cadastroRestaurante';
import Search from './pages/search/search';
import AdicionarItem from './pages/AdicionarItemCardapio/AdicionarItemCardapio';
import Finalizar_pedido from './pages/carrinho_finalizar/finalizar_compra';
import Comanda, { MeusPedidos } from './pages/comanda/comanda';
import Estatisticas from './pages/estatisticas/Estatisticas';


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro-usuario" element={<Cadastro />} />
          <Route path="/cadastro-parceiro" element={<CadastroParceiro />} />
          <Route path="/home"  element={<Apresentation />} />
     

          <Route element={<PrivateRoute />}>
            <Route path="/restaurante" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/search" element={<Search />} />
            <Route path="/restaurante/:id" element={<Restaurante />} />
            <Route element={<PorPerfil role="ROLE_CLIENTE" />}>
              <Route path="/meus-pedidos" element={<MeusPedidos />} />
              <Route path="/meu-endereco" element={<MeuEndereco />} />
              <Route path="/finalizar-pedido"  element={<Finalizar_pedido />} />
            </Route>
            <Route element={<PorPerfil role="ROLE_RESTAURANTE" />}>
              <Route path="/meus-cardapios" element={<MeusCardapios />} />
              <Route path="/restaurante/:id/criar-cardapio" element={<CriarCardapio />} />
              <Route path="/cadastro-restaurante" element={<CadastroRestaurante />} />
              <Route path="/adicionar-item" element={<Navigate to="/dashboard" replace />} />
              <Route path="/restaurante/:id/adicionar-item" element={<AdicionarItem />} />
              <Route path="/comanda" element={<Comanda />} />
              <Route path="/estatisticas" element={<Estatisticas />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;