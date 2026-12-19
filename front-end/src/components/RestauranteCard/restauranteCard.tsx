import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import Pin from '@mui/icons-material/PlaceOutlined';
import Arrow from '@mui/icons-material/ArrowForward';
import Store from '@mui/icons-material/Storefront';
import type { Estabelecimento } from '../../services/estabelecimentoService';
import { foto } from '../display';

export function LinkRestaurante({ loja, className, children, hash = '' }: {
  loja: Estabelecimento; className: string; children: ReactNode; hash?: string;
}) {
  const { user } = useAuth();
  if (!loja.deliveryAtivo && user?.role === 'ROLE_CLIENTE') {
    return <article className={className} aria-disabled="true">{children}</article>;
  }
  return <Link className={className} to={'/restaurante/' + loja.id + hash}>{children}</Link>;
}

export default function RestauranteCard({ item }: { item: Estabelecimento }) {
  return <LinkRestaurante className="panel place" loja={item}>
    <div className="cover">{item.capaUrl ? <img src={foto(item.capaUrl)} alt="" /> : <Store />}</div>
    <div className="details">
      <h3>{item.nome}{item.deliveryAtivo && <Arrow />}</h3>
      {!item.deliveryAtivo && <strong>Delivery desativado</strong>}
      <p>{item.descricao}</p>
      {item.endereco && <small><Pin fontSize="small" />{item.endereco}</small>}
    </div>
  </LinkRestaurante>;
}
