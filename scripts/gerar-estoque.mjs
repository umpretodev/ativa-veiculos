// Converte scripts/estoque.json (extraído do portal Veículos Aqui) em js/estoque.js, no formato do site.
// Uso: node scripts/gerar-estoque.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('..', import.meta.url);
const bruto = JSON.parse(readFileSync(new URL('scripts/estoque.json', raiz), 'utf8'));
// fotopop = 1024x768; a miniatura de 112px fica em /fotos/ com o mesmo nome
const FOTOS = 'https://www.veiculosaqui.com.br/fotopop/';

// Nome do modelo como a loja fala (o portal escreve tudo em maiúsculas e às vezes junta a carroceria)
const MODELOS = {
  'Ka Hatch': 'Ka', 'Onix Hatch': 'Onix', 'Fiesta Hatch': 'Fiesta', 'Corsa Hatch': 'Corsa', 'Astra Hatch': 'Astra',
  Spacecross: 'SpaceCross', 'Cb Twister': 'CB Twister', 'Cb 300': 'CB 300', 'Nxr Bros': 'NXR Bros', 'Cg Fan': 'CG Fan', 'Biz 100': 'Biz',
};
// Carroceria de cada modelo, para o filtro "Tipo de veículo"
const TIPOS = {
  sedan: ['Cronos', 'Classic', 'Cobalt', 'Voyage', 'Civic'],
  suv: ['Aircross', 'Tracker'],
  minivan: ['Idea', 'SpaceCross'],
  picape: ['Montana', 'Strada'],
  moto: ['Fazer', 'CB Twister', 'CB 300', 'NXR Bros', 'Biz', 'CG Fan'],
};
const tipoDe = (modelo) => Object.keys(TIPOS).find((t) => TIPOS[t].includes(modelo)) || 'hatch';

const SIGLAS = /^(LT|LTZ|LS|LXS|EX|EXL|SE|ES|ESDI|FZ\d+|\d.*)$/i;
const versaoLimpa = (v) => v
  .replace(/\s*SEM ENTRADA/i, '')
  .replace(/CAB\.DUPLA 4 LUGARES/i, 'Cabine Dupla')
  .split(' ')
  .map((p) => (SIGLAS.test(p) ? p.toUpperCase() : p.charAt(0) + p.slice(1).toLowerCase()))
  .join(' ')
  .trim();
const COMBUSTIVEIS = { 'GASOLINA/ETANOL': 'Flex', GASOLINA: 'Gasolina', ETANOL: 'Etanol', DIESEL: 'Diesel' };
const minusculas = ['De', 'Da', 'Do', 'E', 'Em', 'No', 'Na', 'Com'];
const opcional = (o) => o.split(' ').map((p, i) => (i && minusculas.includes(p) ? p.toLowerCase() : p)).join(' ').replace('Multimidia', 'Multimídia').replace(/\bAbs\b/, 'ABS');

const veiculos = bruto.map(([codigo, marca, modeloBruto, versao, ano, km, preco, comb, cor, portas, opcionais, obs, fotos]) => {
  const modelo = MODELOS[modeloBruto] || modeloBruto;
  // "Piloto automático" não conta: só o câmbio.
  const automatico = opcionais.some((o) => /c[aâ]mbio autom/i.test(o)) || /C[AÂ]MBIO AUTOM|AUTOM[AÁ]TICA\b/i.test(obs);
  return {
    codigo, tipo: tipoDe(modelo), marca, modelo, versao: versaoLimpa(versao), ano, km, preco,
    cambio: automatico ? 'Automático' : 'Manual',
    combustivel: COMBUSTIVEIS[comb] || comb,
    cor, portas,
    opcionais: opcionais.map(opcional).filter((o) => !/^C[âa]mbio Autom/i.test(o)),
    semEntrada: /SEM ENTRADA/i.test(`${versao} ${obs}`),
    fotos: fotos.map((f) => FOTOS + f),
  };
});

const cabecalho = `// Gerado por scripts/gerar-estoque.mjs a partir do portal Veículos Aqui (loja 2648) em ${new Date().toISOString().slice(0, 10)}.
// Não edite à mão: rode o script de novo para atualizar.
`;
writeFileSync(new URL('js/estoque.js', raiz), `${cabecalho}const ESTOQUE = ${JSON.stringify(veiculos, null, 1)};\n`, 'utf8');
console.log(`${veiculos.length} veículos gravados em js/estoque.js`);
const porTipo = veiculos.reduce((a, v) => ({ ...a, [v.tipo]: (a[v.tipo] || 0) + 1 }), {});
console.log(porTipo);
