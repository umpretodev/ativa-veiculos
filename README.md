# Ativa Veículos — demo

Demo do site da Ativa Veículos (Av. Santos Dumont, 64, Rio Grande/RS), feita a partir do template CarHub.
HTML, CSS e JavaScript puros, sem dependências.

## Rodar

`npm start` e acesse http://localhost:5181 (a porta 5180 fica livre para o CarHub).

## Onde mexer

- `js/estoque.js`: estoque real (gerado, não edite à mão)
- `js/dados.js`: dados da loja, WhatsApp/telefone, categorias, logos das marcas e taxa do simulador
- `js/app.js`: telas (início, estoque, veículo e vender), filtros, galeria e estimativa de parcela
- `css/style.css`: cores da marca (variáveis no topo, medidas no logo original) e layout
- `index.html`: logo em SVG (`<symbol id="logo">`); o original do cliente está em `img/logo-original.jpg`

## Estoque

Vem dos anúncios da loja no portal Veículos Aqui
(https://www.veiculosaqui.com.br/?area=resultado-busca&acao=search&cliente_id=2648&anuncio=yes):
modelo, versão, ano, cor, combustível, preço, opcionais e fotos (1024x768, carregadas do portal).
O km só aparece quando o anúncio informa; preço vazio vira "Consulte".

Para atualizar:

1. Abra a página acima no navegador, cole `scripts/extrair-estoque.js` no console e salve o JSON copiado em `scripts/estoque.json`.
2. Rode `node scripts/gerar-estoque.mjs`. Modelo novo que não seja hatch precisa entrar em `TIPOS` nesse script.

## Pendências com o cliente

- Horário de funcionamento (o do site é ilustrativo)
- Autorização para usar as fotos dos anúncios no site e, de preferência, uma cópia delas hospedada junto com o site
- O domínio www.ativaveiculosrg.com.br, citado no Instagram, não está no ar

## Deploy no Render

O `render.yaml` configura um Static Site. No Render: New > Blueprint, e escolha este repositório.
O `servidor.mjs` é só para uso local.
