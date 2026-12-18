import { Link } from 'react-router-dom';
import Pin from '@mui/icons-material/PlaceOutlined';
import Arrow from '@mui/icons-material/ArrowForward';
import Store from '@mui/icons-material/Storefront';
import type { Estabelecimento } from '../../services/estabelecimentoService';
import { foto } from '../display';

export default function RestauranteCard({ item }: { item: Estabelecimento }) {
  return <Link className="panel place" to={'/restaurante/' + item.id}>
    <div className="cover">{item.capaUrl ? <img src={foto(item.capaUrl)} alt="" /> : <Store />}</div>
    <div className="details">
      <h3>{item.nome}<Arrow /></h3>
      <p>{item.descricao}</p>
      {item.endereco && <small><Pin fontSize="small" />{item.endereco}</small>}
    </div>
  </Link>;
}
