// Servidor estático mínimo, só para desenvolvimento local.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('.', import.meta.url));
const porta = Number(process.env.PORT) || 5181;
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

createServer(async (req, res) => {
  try {
    const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const arquivo = normalize(join(raiz, caminho === '/' ? 'index.html' : caminho));
    const tipo = tipos[extname(arquivo)];
    if (!arquivo.startsWith(raiz) || arquivo.includes(`${sep}.`) || !tipo) throw new Error('fora do site');
    const corpo = await readFile(arquivo);
    res.writeHead(200, { 'Content-Type': tipo.startsWith('text/') ? `${tipo}; charset=utf-8` : tipo, 'Cache-Control': 'no-store' });
    res.end(corpo);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
  }
}).listen(porta, '127.0.0.1', () => console.log(`Ativa Veículos em http://localhost:${porta}`));
