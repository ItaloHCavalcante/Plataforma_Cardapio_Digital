import { Link } from 'react-router-dom';
import ArrowForward from '@mui/icons-material/ArrowForward';
import QrCode from '@mui/icons-material/QrCode';
import Tune from '@mui/icons-material/Tune';
import TrendingUp from '@mui/icons-material/TrendingUp';
import { useAuth } from '../../hooks/useAuth';
import logo from '../../assets/images/orange-icon.png';
import prato from '../../assets/images/background.jpg';
import chef from '../../assets/images/chef-background.jpg';
import './apresentation.css';

const imagens = import.meta.glob<string>(
  '../../assets/funcionalidades/*.{png,jpg,jpeg,webp}',
  { eager: true, import: 'default' },
);

const vantagens = [
  {
    arquivo: 'cardapio-digital',
    titulo: 'Cardápio digital',
    texto: 'Seu cliente lê o QR Code da mesa e acessa o cardápio direto no celular.',
    icone: QrCode,
    exemplo: <><img src={chef} alt="" /><div><strong>Cardápio da casa</strong>Confira nossos pratos</div><QrCode /></>,
  },
  {
    arquivo: 'gestao-em-tempo-real',
    titulo: 'Gestão em tempo real',
    texto: 'Atualize pratos e preços em um só lugar. Seus clientes veem as mudanças na hora.',
    icone: Tune,
    exemplo: <div><strong>Itens do cardápio</strong>
      <span>Filé na brasa <b>R$ 49,90</b><i /></span>
      <span>Batata rústica <b>R$ 18,00</b><i /></span>
    </div>,
  },
  {
    arquivo: 'aumento-nas-vendas',
    titulo: 'Aumento nas vendas',
    texto: 'Destaque os pratos da casa com fotos e descrições que ajudam o cliente a escolher.',
    icone: TrendingUp,
    exemplo: <><img src={prato} alt="" /><div><strong>Filé na brasa</strong>R$ 49,90</div></>,
  },
];

export default function Apresentation() {
  const { signed, user } = useAuth();

  return (
    <div className="home">
      <header>
        <nav className="home-wrap" aria-label="Principal">
          <Link to="/home"><img className="home-logo" src={logo} alt="Cardapiu" /></Link>
          <a href="#vantagens">Vantagens</a>
          <Link to="/dashboard">Restaurantes</Link>
          {user?.role === 'ROLE_RESTAURANTE' && <Link to="/cadastro-restaurante">Cadastre seu restaurante</Link>}
          {!signed && <Link to="/cadastro-usuario">Criar conta</Link>}
          {!signed && <Link className="home-login" to="/login">Entrar</Link>}
        </nav>
      </header>

      <main>
        <section className="home-hero">
          <div className="home-wrap">
            <h1>Transforme seu<br /> negócio com o <em>Cardapiu</em></h1>
            <p>Crie seu cardápio digital, atualize preços e receba pedidos em um só lugar.</p>
            <Link className="home-start" to={user?.role === 'ROLE_RESTAURANTE' ? '/cadastro-restaurante' : '/cadastro-parceiro'}>
              Começar agora <ArrowForward fontSize="small" />
            </Link>
          </div>
        </section>

        <section id="vantagens" className="home-wrap">
          <h2>Quais as vantagens do Cardapiu<br /> para o seu restaurante?</h2>
          <div className="home-grid">
            {vantagens.map(({ arquivo, titulo, texto, icone: Icone, exemplo }) => {
              const imagem = Object.entries(imagens).find(([path]) => path.includes('/' + arquivo + '.'))?.[1];
              return (
                <article key={arquivo}>
                  <div className="home-preview">
                    {imagem ? <img src={imagem} alt={titulo} loading="lazy" /> : (
                      <div className={'home-example ' + arquivo} aria-hidden="true">{exemplo}</div>
                    )}
                  </div>
                  <h3><Icone />{titulo}</h3>
                  <p>{texto}</p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer>
        <div className="home-wrap">
          <span>© {new Date().getFullYear()} Cardapiu. Todos os direitos reservados.</span>
          <span>Desenvolvido por Miguel Araújo e Italo Henrique.</span>
        </div>
      </footer>
    </div>
  );
}
