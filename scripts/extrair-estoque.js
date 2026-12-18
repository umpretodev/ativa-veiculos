// Extrai o estoque da Ativa no portal Veículos Aqui.
// Como usar: abra https://www.veiculosaqui.com.br/?area=resultado-busca&acao=search&cliente_id=2648&anuncio=yes
// no navegador, cole este arquivo no console e salve o JSON copiado em scripts/estoque.json.
// Depois rode: node scripts/gerar-estoque.mjs
(async () => {
  const LOJA = 2648;
  const busca = (pagina) => fetch(`/?area=resultado-busca&acao=search&cliente_id=${LOJA}&anuncio=yes&filtro=&T0=${pagina}`).then((r) => r.text());
  const ids = new Set();
  for (let pagina = 0; pagina < 10; pagina++) {
    const achados = [...(await busca(pagina)).matchAll(/cad_veiculo_cliente_id=(\d+)/g)].map((m) => Number(m[1]));
    const novos = achados.filter((id) => !ids.has(id));
    if (!novos.length) break;
    novos.forEach((id) => ids.add(id));
  }
  // Os cartões "Mais anúncios da loja" também trazem ids; só ficam os da listagem.
  const campo = (h, rotulo) => {
    const m = h.match(new RegExp(`<strong>${rotulo}\\s*:?\\s*</strong>\\s*<span class="fr[^"]*">(?:<span>)?([^<]*)`));
    return m ? m[1].trim() : '';
  };
  const titulo = (s) => s.toLowerCase().replace(/(^|[\s/(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
  const numero = (s) => { const n = Number(String(s).replace(/[^\d,]/g, '').replace(',', '.')); return n ? Math.round(n) : null; };
  const dados = await Promise.all([...ids].map(async (id) => {
    const h = await fetch(`/?area=resultado-detalhe&cad_veiculo_cliente_id=${id}`).then((r) => r.text());
    const corpo = h.split('<!-- /detalheLayout -->')[0];
    // anúncios antigos usam o prefixo "veiculoaqui" (sem s); guarda o nome completo do arquivo
    const fotos = [...new Set(corpo.match(/\.\/fotos\/veiculos?aqui[\w.-]+\.(?:jpe?g|png|webp)/gi) || [])].map((f) => f.replace('./fotos/', ''));
    const d = new DOMParser().parseFromString(corpo, 'text/html');
    const itens = [...d.querySelectorAll('#listaItens li')].map((l) => l.textContent.replace(/\s+/g, ' ').trim());
    const opcionais = [...d.querySelectorAll('#listaOpcionais li, #listaOpcionais dd span')].map((e) => e.textContent.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
    const obs = ([...d.querySelectorAll('[class*=obs], [id*=obs], [class*=Obs]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean)[0] || '')
      .replace(/^OBSERVAÇÕES:\s*/, '').replace(/\s*CONTATO\/WHATS.*$/, '').replace(/\s*Ver mais.*$/, '').trim();
    const [marca, ...modelo] = (itens[1] || '').split(' ');
    return [id, titulo(marca), titulo(modelo.join(' ')), (itens[2] || '').replace(/^\.\s*/, ''), Number(campo(h, 'ANO/MODELO')) || null,
      numero(campo(h, 'KM')), numero(campo(h, 'PREÇO')), campo(h, 'COMB\\.'), campo(h, 'COR'), Number(campo(h, 'PORTAS')) || 0, opcionais.map(titulo), obs, fotos];
  }));
  const texto = JSON.stringify(dados);
  copy(texto); // só existe no console do navegador
  console.log(`${dados.length} anúncios copiados para a área de transferência.`);
})();
