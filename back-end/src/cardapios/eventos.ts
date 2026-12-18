import type { Response } from 'express';

// Cada conexão recebe somente um aviso. O conteúdo é relido com os filtros de publicação.
const assinantes = new Map<number, Set<Response>>();

export function acompanhar(loja: number, res: Response) {
  const grupo = assinantes.get(loja) ?? new Set<Response>();
  assinantes.set(loja, grupo);
  grupo.add(res);
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'X-Accel-Buffering': 'no',
  });
  res.write('retry: 3000\ndata: conectado\n\n');
  const pulso = setInterval(() => res.write(': ativo\n\n'), 20000);
  res.on('close', () => {
    clearInterval(pulso);
    grupo.delete(res);
    if (!grupo.size) assinantes.delete(loja);
  });
}

export function avisarCardapios(loja: number) {
  assinantes.get(loja)?.forEach(res => res.write('data: atualizar\n\n'));
}
