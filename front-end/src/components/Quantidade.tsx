import { IconButton } from '@mui/material';
import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';
import Delete from '@mui/icons-material/DeleteOutline';

interface Props {
  valor: number;
  onChange: (valor: number) => void;
  removivel?: boolean;
}

export default function Quantidade({ valor, onChange, removivel }: Props) {
  const excluir = removivel && valor === 1;
  return <div className="quantity">
    <IconButton aria-label={excluir ? 'Remover item' : 'Diminuir quantidade'} disabled={!removivel && valor === 1} onClick={() => onChange(valor - 1)}>
      {excluir ? <Delete /> : <Remove />}
    </IconButton>
    <strong>{valor}</strong>
    <IconButton aria-label="Aumentar quantidade" onClick={() => onChange(valor + 1)}><Add /></IconButton>
  </div>;
}
