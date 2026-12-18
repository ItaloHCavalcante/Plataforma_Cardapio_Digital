import { useEffect, useRef, useState } from 'react';
import { Alert, Button, CircularProgress, TextField } from '@mui/material';
import Photo from '@mui/icons-material/AddPhotoAlternateOutlined';
import { isAxiosError } from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { foto } from "./display";
import { estabelecimentoService, type Estabelecimento } from '../services/estabelecimentoService';
import { produtoService, type Produto } from '../services/produtoService';

interface Props {
  restauranteId?: number;
  atual?: Produto | Estabelecimento;
  onClose?: (saved: boolean) => void;
}

export default function Editor({ restauranteId, atual, onClose }: Props) {
  const original = atual && ('capaUrl' in atual ? atual.capaUrl : atual.imagemUrl);
  const { user } = useAuth();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(foto(original) || '');
  const [erro, setErro] = useState('');
  const [saving, setSaving] = useState(false);
  const [restaurante, setRestaurante] = useState('');
  const prato = restauranteId !== undefined;
  const voltar = prato ? '/restaurante/' + restauranteId : '/dashboard';

  useEffect(() => {
    if (restauranteId === undefined) return;
    estabelecimentoService.buscarPorId(restauranteId).then(rest => {
      if (Number(rest.usuarioId) === Number(user?.usuarioId)) setRestaurante(rest.nome);
      else navigate(voltar, { replace: true });
    }).catch(() => setErro('Não foi possível carregar o restaurante.'));
  }, [restauranteId, user, navigate, voltar]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    const nome = String(dados.get('nome'));
    const descricao = String(dados.get('descricao'));
    setSaving(true);
    setErro('');
    try {
      const file = input.current?.files?.[0];
      const url = file ? await estabelecimentoService.uploadImagem(file) : original || '';
      if (prato) {
        const preco = Number(String(dados.get('valor')).replace(',', '.'));
        if (atual) await produtoService.editar(atual.id, { nome, descricao, preco, imagemUrl: url });
        else await produtoService.criar({ nome, descricao, preco, imagemUrl: url, estabelecimentoId: restauranteId });
      } else {
        const data = { nome, descricao, cnpj: String(dados.get('cnpj')), endereco: String(dados.get('endereco')), capaUrl: url };
        if (atual) await estabelecimentoService.editar(atual.id, data);
        else await estabelecimentoService.criar(data);
      }
      if (onClose) onClose(true);
      else navigate(voltar);
    } catch (error) {
      setErro((isAxiosError(error) && error.response?.data?.message) || 'Não foi possível salvar. Confira os dados e tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  if (prato && !restaurante) return erro ? <Alert severity="error">{erro}</Alert> : <CircularProgress />;
  return <div className="editor">
    {onClose ? <Button color="inherit" onClick={() => onClose(false)}>← Voltar ao cardápio</Button> : <Link className="back" to={voltar}>← {restaurante || 'Restaurantes'}</Link>}
    <h1>{atual ? (prato ? 'Editar prato' : 'Editar restaurante') : prato ? 'Adicionar prato' : 'Cadastrar restaurante'}</h1>
    <form className="panel split" onSubmit={submit}>
      <div>
        <h3>{prato ? 'Foto do prato' : 'Capa do restaurante'}</h3>
        <input type="file" accept="image/*" ref={input} hidden onChange={event => {
          const file = event.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => setPreview(String(reader.result));
          reader.readAsDataURL(file);
        }} />
        <button type="button" className="upload" onClick={() => input.current?.click()}>
          {preview ? <img src={preview} alt="Prévia" /> : <Photo fontSize="large" />}
          {preview ? 'Trocar imagem' : 'Escolher imagem'}
        </button>
        <p>A foto é opcional. Prefira uma imagem bem iluminada.</p>
      </div>
      <div className="fields">
        <TextField name="nome" defaultValue={atual?.nome} label={prato ? 'Nome do prato' : 'Nome do restaurante'} required />
        {prato ? <TextField name="valor" defaultValue={atual && 'preco' in atual ? atual.preco : ''} label="Preço (R$)" placeholder="0,00" required
          slotProps={{ htmlInput: { inputMode: 'decimal', pattern: '[0-9]+([.,][0-9]{1,2})?' } }} /> : <>
          <TextField name="endereco" defaultValue={atual && 'endereco' in atual ? atual.endereco : ''} label="Endereço" required />
          <TextField name="cnpj" defaultValue={atual && 'cnpj' in atual ? atual.cnpj || '' : ''} label="CNPJ" required={!atual} />
        </>}
        <TextField name="descricao" defaultValue={atual?.descricao} label="Descrição" multiline rows={3} required />
        {erro && <Alert severity="error">{erro}</Alert>}
        <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Salvando…' : atual ? 'Salvar alterações' : prato ? 'Adicionar ao cardápio' : 'Cadastrar restaurante'}</Button>
      </div>
    </form>
  </div>;
}
