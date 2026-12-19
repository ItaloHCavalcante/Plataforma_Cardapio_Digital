import { useState } from 'react';
import { Alert, Button, FormControlLabel, IconButton, MenuItem, Stack, Switch, TextField } from '@mui/material';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';
import { estabelecimentoService, type Estabelecimento } from '../services/estabelecimentoService';

export function Atendimento({ loja, onSave }: { loja: Estabelecimento; onSave: (loja: Estabelecimento) => void }) {
  const [deliveryAtivo, setDelivery] = useState(loja.deliveryAtivo);
  const [mesas, setMesas] = useState(loja.mesas);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(false);
  const nomes = mesas.map(m => m.trim().toLowerCase());
  const mudou = deliveryAtivo !== loja.deliveryAtivo || mesas !== loja.mesas;
  const invalido = nomes.includes('') || new Set(nomes).size !== nomes.length;

  async function salvar() {
    setSalvando(true);
    setErro(false);
    try {
      const { data } = await estabelecimentoService.atendimento(loja.id, {
        deliveryAtivo, mesas: deliveryAtivo ? loja.mesas : mesas,
      });
      setMesas(data.mesas);
      onSave(data);
    } catch {
      setErro(true);
    } finally {
      setSalvando(false);
    }
  }

  return <Stack className="panel" spacing={2} sx={{ mt: 2 }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap">
      <h2>Atendimento</h2>
      <FormControlLabel label={deliveryAtivo ? 'Delivery ativo' : 'Delivery desativado'}
        control={<Switch checked={deliveryAtivo} disabled={salvando} onChange={e => setDelivery(e.target.checked)} />} />
    </Stack>
    {!deliveryAtivo && <>
      <p>Seu restaurante ficará fora da lista de delivery. Use o QR Code do perfil para receber pedidos nas mesas.</p>
      <div className="mesas">
        {mesas.map((mesa, i) => {
          const repetida = nomes.indexOf(nomes[i]) !== i;
          return <Stack direction="row" alignItems="center" key={i}>
            <TextField fullWidth size="small" label="Número ou nome da mesa" value={mesa}
              disabled={salvando} slotProps={{ htmlInput: { maxLength: 40 } }}
              error={repetida} helperText={repetida && 'Mesa repetida'}
              onChange={e => setMesas(mesas.map((m, j) => i === j ? e.target.value : m))} />
            <IconButton aria-label={'Remover mesa ' + mesa} disabled={salvando}
              onClick={() => setMesas(mesas.filter((_, j) => i !== j))}><Close /></IconButton>
          </Stack>;
        })}
        <Button startIcon={<Add />} variant="outlined" disabled={salvando} onClick={() => setMesas([...mesas, ''])}>Adicionar mesa</Button>
      </div>
      {!mesas.length && <Alert severity="warning">Sem mesas cadastradas, os clientes só poderão consultar o cardápio.</Alert>}
    </>}
    {erro && <Alert severity="error">Não foi possível salvar o atendimento. Tente novamente.</Alert>}
    {mudou && <Button sx={{ alignSelf: 'flex-start' }} variant="contained" disabled={salvando || (!deliveryAtivo && invalido)}
      onClick={salvar}>{salvando ? 'Salvando…' : 'Salvar atendimento'}</Button>}
  </Stack>;
}

export function EscolherMesa({ mesas, valor, onChange }: {
  mesas: string[]; valor: string; onChange: (mesa: string) => void;
}) {
  if (!mesas.length) return <Alert severity="info">Pedidos indisponíveis. Consulte a equipe do restaurante.</Alert>;
  return <TextField select required fullWidth label="Escolha sua mesa" value={valor}
    onChange={e => onChange(e.target.value)}>
    {mesas.map(m => <MenuItem key={m} value={m}>Mesa {m}</MenuItem>)}
  </TextField>;
}
