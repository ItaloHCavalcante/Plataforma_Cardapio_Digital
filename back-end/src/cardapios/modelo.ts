import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Estabelecimento, ModeloCardapio, Produto } from '../../generated/prisma';

type Prato = Pick<Produto, 'nome' | 'descricao' | 'preco' | 'imagemUrl'>;
type Loja = Pick<Estabelecimento, 'id' | 'nome' | 'endereco' | 'descricao' | 'capaUrl'> & { produtos: Prato[] };
const css = readFileSync('src/cardapios/modelos.css', 'utf8');
const script = readFileSync('src/cardapios/atualizar.js', 'utf8');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const arquivoLocal = /^\/(demo|uploads)\/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|gif)$/i;

function texto(valor: string | null) {
  return (valor ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderizar(loja: Loja, modelo: ModeloCardapio, modo: 'previa' | 'publico' | 'pdf', imagens = new Map<string, string>()) {
  function foto(url: string | null) {
    if (!url || !arquivoLocal.test(url)) return '';
    const src = modo === 'pdf' ? imagens.get(url) : url;
    return src ? '<img src="' + src + '" alt="">' : '';
  }

  const pratos = loja.produtos.map((p, i) => `
    <article>
      ${modelo === 'CLASSICO' ? '<span class="numero">' + String(i + 1).padStart(2, '0') + '</span>' : foto(p.imagemUrl)}
      <div class="texto">
        <div class="linha"><h2>${texto(p.nome)}</h2><strong>${moeda.format(p.preco)}</strong></div>
        ${p.descricao ? '<p>' + texto(p.descricao) + '</p>' : ''}
      </div>
    </article>`).join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${texto(loja.nome)} • Cardápio</title>
  <style>${css}</style>
</head>
<body class="${modelo}">
  <main>
    <header>
      ${foto(loja.capaUrl)}
      <div>
        <div class="marca">Cardápio</div>
        <h1>${texto(loja.nome)}</h1>
        ${loja.descricao ? '<p>' + texto(loja.descricao) + '</p>' : ''}
        ${loja.endereco ? '<address>' + texto(loja.endereco) + '</address>' : ''}
      </div>
    </header>
    <section>${pratos || '<p>Em breve, novos pratos por aqui.</p>'}</section>
    <footer>${modo === 'publico' && pratos ? '<a href="/restaurante/' + loja.id + '">Fazer pedido →</a>' : ''}<span>Cardapiu</span></footer>
  </main>
  ${modo === 'publico' ? '<script>' + script + '</script>' : ''}
</body>
</html>`;
}

export async function gerarPdf(loja: Loja, modelo: ModeloCardapio): Promise<Buffer> {
  const imagens = new Map<string, string>();
  const fotos = [loja.capaUrl, ...loja.produtos.map(p => p.imagemUrl)];
  for (const url of new Set(modelo === 'CLASSICO' ? fotos.slice(0, 1) : fotos)) {
    if (!url || !arquivoLocal.test(url)) continue;
    const bytes = await readFile(join(process.cwd(), url)).catch(() => null);
    if (!bytes) continue;
    const tipo = url.split('.').pop()!.toLowerCase().replace(/^jpg$/, 'jpeg');
    imagens.set(url, 'data:image/' + tipo + ';base64,' + bytes.toString('base64'));
  }
  const html = renderizar(loja, modelo, 'pdf', imagens);
  return new Promise((resolve, reject) => {
    const child = execFile('weasyprint', ['--allowed-protocols', 'data', '--dpi', '160', '-', '-'],
      { encoding: 'buffer', timeout: 45000, maxBuffer: 50 * 1024 * 1024 },
      (error, pdf) => error ? reject(error) : resolve(pdf));
    child.stdin?.on('error', reject);
    child.stdin?.end(html);
  });
}
