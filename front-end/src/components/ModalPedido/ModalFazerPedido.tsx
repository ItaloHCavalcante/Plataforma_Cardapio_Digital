import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import type { Produto } from '../../services/produtoService';
import { carrinhoService } from '../../services/carrinhoService';
import { foto, moeda } from '../display';
import Quantidade from '../Quantidade';

interface Props {
  onClose: () => void;
  onAdded: () => void;
  produto: Produto;
  estabelecimentoId: number;
}

export default function ModalFazerPedido({ onClose, onAdded, produto, estabelecimentoId }: Props) {
  const [quantidade, setQuantidade] = useState(1);
  function adicionar() {
    const { id, nome, preco, imagemUrl } = produto;
    carrinhoService.adicionarItem({ id, nome, preco: Number(preco), quantidade, imagemUrl: imagemUrl || '', estabelecimentoId });
    onAdded();
    onClose();
  }
  return <Dialog open onClose={onClose} fullWidth maxWidth="xs">
    {produto.imagemUrl && <img className="dish-photo" alt="" src={foto(produto.imagemUrl)} />}
    <DialogTitle fontWeight="bold">{produto.nome}</DialogTitle>
    <DialogContent>
      {produto.descricao}
      <div className="amount">
        <Quantidade valor={quantidade} onChange={setQuantidade} />
        <strong>{moeda(produto.preco * quantidade)}</strong>
      </div>
    </DialogContent>
    <DialogActions sx={{ p: 2, pt: 0, flexWrap: 'wrap' }}>
      <Button onClick={onClose} color="inherit">Cancelar</Button>
      <Button onClick={adicionar} variant="contained">Adicionar</Button>
    </DialogActions>
  </Dialog>;
}
