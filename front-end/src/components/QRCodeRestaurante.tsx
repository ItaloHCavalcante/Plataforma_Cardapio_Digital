import { useRef, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import QrCode from '@mui/icons-material/QrCode';
import Download from '@mui/icons-material/Download';
import { QRCodeCanvas } from 'qrcode.react';

export default function QRCodeRestaurante({ id, nome, codigo }: { id: number; nome: string; codigo?: string }) {
  const [aberto, setAberto] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const url = new URL(codigo ? '/cardapio/' + codigo : '/restaurante/' + id, window.location.origin);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);

  function baixar() {
    if (!canvas.current) return;
    const link = document.createElement('a');
    link.href = canvas.current.toDataURL('image/png');
    link.download = 'cardapiu-' + (codigo ?? id) + '.png';
    link.click();
  }

  return <>
    <Button color="inherit" startIcon={<QrCode />} onClick={() => setAberto(true)}>QR Code</Button>
    <Dialog open={aberto} onClose={() => setAberto(false)} fullWidth maxWidth="xs" aria-labelledby="qr-titulo">
      <DialogTitle id="qr-titulo">Cardápio de {nome}</DialogTitle>
      <DialogContent sx={{ textAlign: 'center', overflowWrap: 'anywhere' }}>
        <QRCodeCanvas ref={canvas} value={url.href} level="M" marginSize={4} size={768}
          title={'Cardápio de ' + nome} style={{ display: 'block', margin: 'auto', width: '100%', maxWidth: 288, height: 'auto' }} />
        <a href={url.href} style={{ color: '#994400' }}>{url.href}</a>
        {local && <Alert severity="info" sx={{ mt: 2, textAlign: 'left' }}>
          Este link só funciona neste computador. Para usar no celular, abra o site por um endereço acessível ao aparelho e gere o código novamente.
        </Alert>}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', p: 2 }}>
        <Button color="inherit" onClick={() => setAberto(false)}>Fechar</Button>
        <Button variant="contained" startIcon={<Download />} onClick={baixar}>Baixar PNG</Button>
      </DialogActions>
    </Dialog>
  </>;
}
