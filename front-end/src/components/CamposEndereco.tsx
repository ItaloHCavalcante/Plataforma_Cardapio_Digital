import { TextField } from '@mui/material';
import type { Endereco } from '../services/endereco';

const campos = [
  ['cidade', 'Cidade', 100],
  ['bairro', 'Bairro', 100],
  ['rua', 'Rua', 160],
  ['numero', 'Número', 20],
] as const;

export default function CamposEndereco({ endereco }: { endereco?: Endereco | null }) {
  return <div className="address-fields">
    {campos.map(([nome, label, maxLength]) => <TextField
      key={nome} name={nome} label={label} required fullWidth
      defaultValue={endereco?.[nome] ?? ''}
      slotProps={{ htmlInput: { maxLength, pattern: '.*\\S.*', title: 'Preencha este campo.' } }}
    />)}
  </div>;
}
