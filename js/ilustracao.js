// Silhuetas originais e genéricas, uma por carroceria, pintadas na cor do carro.
const FORMAS = {
  hatch: {
    corpo: 'M42 118C38 100 40 84 48 76L70 44C76 36 84 32 96 31L190 29C210 29 222 34 236 44L272 70L330 80C350 84 358 94 360 108V120Q360 128 350 128H50Q43 128 42 118Z',
    vidros: 'M78 70L93 47Q97 41 104 41L158 39V70ZM166 39H192Q206 39 216 46L250 71L166 70Z',
    rodas: [92, 308], raio: 25, porta: 162, cintura: 78, farol: [326, 86], lanterna: [42, 82],
  },
  sedan: {
    corpo: 'M30 116C27 96 30 82 40 77L86 70L124 42C132 35 142 32 154 32H206C222 32 234 37 246 45L282 70L340 80C360 84 368 94 370 108V120Q370 128 360 128H40Q31 128 30 116Z',
    vidros: 'M104 69L132 47Q138 42 148 42H178V70ZM186 42H206Q220 42 231 49L260 71L186 70Z',
    rodas: [88, 314], raio: 25, porta: 182, cintura: 79, farol: [336, 86], lanterna: [31, 83],
  },
  suv: {
    corpo: 'M36 116C33 90 36 72 44 62L62 30C67 21 76 17 88 16L206 15C224 15 234 20 246 31L278 58L336 68C356 72 364 84 365 100L366 118Q366 126 356 126H46Q37 126 36 116Z',
    vidros: 'M70 58L84 33Q88 27 96 27L150 26V58ZM158 26H204Q217 26 227 35L254 59L158 58Z',
    rodas: [92, 310], raio: 28, porta: 154, cintura: 67, farol: [332, 75], lanterna: [38, 68], saia: true, trilho: [92, 204],
  },
  picape: {
    corpo: 'M24 112V70Q24 64 32 64H150L160 26Q163 17 174 16L226 15C242 15 250 20 260 31L288 60L346 70C366 74 374 84 375 100L376 118Q376 126 366 126H34Q24 126 24 112Z',
    vidros: 'M164 58L171 32Q173 27 180 27H208V58ZM216 27H228Q240 27 248 36L268 59L216 58Z',
    rodas: [84, 318], raio: 28, porta: 212, cintura: 69, farol: [342, 77], lanterna: [24, 72], saia: true, cacamba: 152,
  },
};

let contadorSvg = 0;
function desenharCarro(carro) {
  // Tipos sem desenho próprio (moto, perua) usam a forma mais próxima.
  const f = FORMAS[{ minivan: 'suv', moto: 'hatch' }[carro.tipo] || carro.tipo];
  const id = `corpo-${++contadorSvg}`;
  const eixo = 150 - f.raio;
  const roda = (x) => {
    const raios = [0, 72, 144, 216, 288]
      .map((g) => `<path d="M${x} ${eixo}v${-(f.raio - 10)}" transform="rotate(${g} ${x} ${eixo})"/>`).join('');
    return `<circle cx="${x}" cy="${eixo}" r="${f.raio}" fill="#17181a"/>
      <circle cx="${x}" cy="${eixo}" r="${f.raio - 8}" fill="#82898f"/>
      <g stroke="#dfe3e6" stroke-width="5" stroke-linecap="round">${raios}</g>
      <circle cx="${x}" cy="${eixo}" r="4" fill="#4b5157"/>`;
  };
  return `<svg class="carro-svg" viewBox="10 0 380 160" aria-hidden="true">
    <defs><clipPath id="${id}"><path d="${f.corpo}"/></clipPath></defs>
    <ellipse cx="200" cy="150" rx="182" ry="7" fill="#000" opacity=".3"/>
    <path d="${f.corpo}" fill="${CORES[carro.cor]}" stroke="#000" stroke-opacity=".28" stroke-width="1.5"/>
    <g clip-path="url(#${id})">
      <path d="M0 ${f.cintura + 22}H400V160H0Z" fill="#000" opacity=".13"/>
      <path d="M0 ${f.cintura}H400" stroke="#fff" stroke-width="3" opacity=".35"/>
      ${f.saia ? '<path d="M0 113H400V130H0Z" fill="#24262a"/>' : '<path d="M0 121H400V130H0Z" fill="#24262a"/>'}
      ${f.rodas.map((x) => `<circle cx="${x}" cy="${eixo}" r="${f.raio + 6}" fill="#141517"/>`).join('')}
      <path d="M${f.farol[0]} ${f.farol[1]}l40 5v10l-24 -2Z" fill="#fff6d8" stroke="#000" stroke-opacity=".25"/>
      <path d="M${f.lanterna[0] - 6} ${f.lanterna[1]}h20l-4 13h-16Z" fill="#e0202e" stroke="#000" stroke-opacity=".25"/>
    </g>
    <path d="${f.vidros}" fill="#25323c"/>
    <path d="M${f.porta} ${f.cintura - 6}V113${f.cacamba ? `M${f.cacamba} 66V108` : ''}" stroke="#000" stroke-opacity=".3" stroke-width="1.5"/>
    <path d="M${f.porta - 24} ${f.cintura + 9}h14M${f.porta + 12} ${f.cintura + 9}h14" stroke="#000" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
    ${f.trilho ? `<path d="M${f.trilho[0]} 12H${f.trilho[1]}" stroke="#24262a" stroke-width="4" stroke-linecap="round"/>` : ''}
    ${f.rodas.map(roda).join('')}
  </svg>`;
}
