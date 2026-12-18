// Configuração da loja. O estoque vem de js/estoque.js (gerado por scripts/gerar-estoque.mjs).
const LOJA = {
  nome: 'Ativa Veículos',
  endereco: 'Av. Santos Dumont, 64',
  bairro: 'Vila Junção',
  cidade: 'Rio Grande, RS',
  acesso: 'Acesso também pela Av. Primeiro de Maio, com estacionamento',
  instagram: 'https://www.instagram.com/ativa_veiculosrg',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Av.+Santos+Dumont,+64,+Rio+Grande,+RS',
};
// WhatsApp e telefone fixo, como a loja publica nos anúncios
const CONTATO = { whatsapp: '5553984385386', exibicao: '(53) 98438-5386' };
const TELEFONE = { numero: '555332306700', exibicao: '(53) 3230-6700' };
const TAXA_MENSAL = 0.0179; // ilustrativa

// Tipos de carroceria do filtro do estoque (a ordem é a dos botões).
const CATEGORIAS = {
  hatch: { nome: 'Hatches' },
  sedan: { nome: 'Sedãs' },
  suv: { nome: 'SUVs' },
  minivan: { nome: 'Minivans' },
  picape: { nome: 'Picapes' },
  moto: { nome: 'Motos' },
};

// Logo de cada marca: endereço ou caminho do arquivo. Vazio = selo com a inicial.
// Os arquivos vêm do Wikimedia Commons; os logos são marcas registradas dos fabricantes.
const MARCAS = {
  Chevrolet: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Chevrolet-logo.svg/250px-Chevrolet-logo.svg.png',
  'Citroën': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Citroen_2022.svg/250px-Citroen_2022.svg.png',
  Fiat: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Fiat_logo.svg/250px-Fiat_logo.svg.png',
  Ford: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Ford_logo_flat.svg/250px-Ford_logo_flat.svg.png',
  Honda: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Honda_auto_logo.svg/250px-Honda_auto_logo.svg.png',
  Renault: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Renault_2009_logo.svg/250px-Renault_2009_logo.svg.png',
  Volkswagen: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/250px-Volkswagen_logo_2019.svg.png',
  Yamaha: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Yamaha_logo.svg/250px-Yamaha_logo.svg.png',
};

// Cores do desenho usado quando o anúncio não tem foto
const CORES = {
  Branco: '#f4f5f6', Prata: '#b4bbc1', Cinza: '#6d757d', Preto: '#2b2e33',
  Vermelho: '#b3131f', Azul: '#24508a', Bege: '#b9a88c', Amarelo: '#e8b923',
};

// O id é o código do anúncio no portal, para o link #/carro/<código> não mudar entre atualizações.
const CARROS = ESTOQUE.map((v) => ({ ...v, id: v.codigo, cidade: LOJA.cidade }));
