import { useParams } from 'react-router-dom';
import Editor from '../../components/Editor';

export default function AdicionarItem() {
  const { id } = useParams();
  return <Editor key={id} restauranteId={Number(id)} />;
}
