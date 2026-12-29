# LP 05 PROFILTRO — Filtro de vapor culinário

Landing page do grupo **03 | Vapor culinário** da campanha de Google Ads "03 Processos" (Brasil, exceto RJ). Caminho planejado: `/vapor-culinario`. Palavra-chave principal: **filtro vapor culinário** (presente no H1 e no título da aba).

Mesma estrutura da LP Valorenz (HTML indexável, TypeScript e Vite, fontes locais), com conteúdo do briefing `LP05-Profiltro-Vapor-culinario.md` (22/12/2026) e paleta do logo Profiltro (`#3f51a3`), a mesma da LP 06.

## Desenvolvimento

Requer Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
npm run build
npm run preview
npm run test:e2e
```

## Estrutura da página

| Ordem | Bloco do template | Conteúdo na LP 05 |
|---|---|---|
| 1 | Hero (padrão da LP 01) | Topo claro: H1 com a palavra-chave, subtítulo, CTAs para `#cotacao`, aviso de público; foto dos produtos numa indústria de alimentos, em curva à direita; selo "Soluções Parker"; faixa com 3 provas; 5 cartões "O que você precisa resolver?" que levam à cotação |
| 2 | Desafios | Comitê de compra (qualidade, utilidades, manutenção, produção, compras) |
| 3 | Abordagem (escura) | Seleção técnica: vazão, pressão, temperatura, retenção, conexão |
| 4 | Soluções `#solucoes` | Produto em destaque + elementos sinterizado e plissado |
| 5 | Processo | Etapas do atendimento (4, sem prazos) |
| 6 | Perfil → `#tabela-tecnica` | Tabela técnica sinterizado × plissado |
| 7 | Internacional → `#regeneracao` | Regeneração (serviço complementar) + aplicações |
| 8 | Recomendações → `#diferenciais` | Frase de autoridade + 5 diferenciais |
| 9 | FAQ | 5 perguntas (inclui preço, sem valor) |
| 10 | Contato → `#cotacao` (padrão da LP 01) | Painel azul com os dados que o cliente pode enviar + cartão branco com o espaço do formulário por shortcode e a nota de LGPD |

## Regras do briefing aplicadas

- Formulário **só por shortcode**: `[data-shortcode="formulario-cotacao"]` em `#cotacao`. Espaço do chat: `[data-shortcode="chat"]` no hero (oculto até a integração).
- Sem telefone, WhatsApp ou e-mail na página. Política de privacidade: a do site da Profiltro.
- Claims proibidos verificados por teste (`tests/site.spec.ts`): exclusivo, distribuidor autorizado, representante oficial, 3-A, economia etc. Certificações de materiais aparecem só como dado técnico na tabela.
- Logo Parker com autorização informada pelo usuário; sem "distribuidor autorizado".

## Pendências (marcadas com `TODO` no `index.html`)

1. Como dizer a área atendida (texto provisório: "Atendimento a indústrias de todo o país").
2. Modelos, códigos e tabela de vazão em kg/h.
3. ΔP em fluxo inverso do sinterizado: 2 bar g (site) × 5 bar g (datasheet Parker).
4. Declaração 3-A 609-03, se for citar a norma.
5. Confirmar a carcaça da foto do topo (a placa mostra modelo e limites que não estão no briefing) e fotos de aplicação.
6. Clientes autorizados.
7. Domínio/URL final, CEP, documento de autorização da logo Parker, vetor do logo Profiltro.
8. Texto padrão de CTA da B2 (provisório: "Solicitar cotação").

## Imagens

Originais em `src-assets/` (zip `LP05-Profiltro-imagens`). Derivados gerados por `node tools/prepare-images.mjs <package.json com @napi-rs/canvas>`: só redimensionamento, recorte das margens transparentes e compressão. Logos copiados sem alteração. A foto do topo (`src-assets/hero-vapor.jpg`) foi enviada pelo responsável em 29/12/2026; ela é quadrada, e o fundo foi alargado (laterais e teto) para caber na curva sem cortar os produtos. A `social-cover.png` recebeu a mesma foto depois de gerada: rodar a ferramenta de novo volta à arte antiga. `tools/recolor.mjs` registra como os tons do template foram levados à cor da Profiltro.

## Efeitos

Divisões arredondadas entre as seções (cartões empilhados), entrada ao rolar com escalonamento, elevação dos cards no hover, brilho nos botões, produto em destaque flutuando e anel da regeneração girando (`src/profiltro.css`).

Topo e cotação no padrão da LP 01 em `src/lp01.css`, com entrada em cascata, foto deslizando para dentro e parallax leve da foto.

Movimentos de acabamento em `src/motion.css` e `src/motion.ts`: entrada em cascata da primeira dobra, vértices do diagrama acendendo em sequência, contagem do "41", barra de progresso de leitura, linhas da jornada e das etapas se desenhando, tabela técnica e diferenciais entrando em sequência, luz que segue o cursor nos cards, inclinação 3D do produto e parallax suave do diagrama. Tudo desligado com `prefers-reduced-motion`; os efeitos de cursor só rodam com mouse.

## Mensuração

GA4 opcional via `VITE_GA_MEASUREMENT_ID`, carregado só após consentimento. Eventos: `quote_cta_click` (com o serviço clicado) e `site_click`; evento DOM `profiltro:conversion`.

## Publicação

`vercel.json` define Vite, `dist`, URLs limpas e cabeçalhos de segurança. Domínio canônico: `SITE_URL`, `VERCEL_PROJECT_PRODUCTION_URL` ou o padrão `https://lp-profiltro-vapor.vercel.app`.
