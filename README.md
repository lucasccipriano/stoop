# Stoops – Good finds, near you.

Um marketplace de **móveis em segunda mão** para Lisboa, com uma agente de IA no centro. Feito em **Next.js + React + TypeScript**, com **Supabase** e um design system próprio baseado nas **Human Interface Guidelines** da Apple (Liquid Glass).

A ideia: vender um móvel devia ser tão fácil como tirar uma foto.

🔗 **Protótipo ao vivo:** [stoop-sand.vercel.app](https://stoop-sand.vercel.app/)

- **Vender:** tiras uma foto e a **Boxie** (a agente de IA da Stoops) preenche o anúncio por ti.
- **Preço:** a sugestão vem de anúncios reais e semelhantes no eBay e na OLX, nunca de um palpite.
- **Comprar:** encontras a falar, fazes uma oferta e combinas o dia da recolha na conversa.
- **Doar:** quando não vale a pena vender, doas a uma loja solidária real de Lisboa.

<p>
  <img src="docs/images/vender.png" width="49%" alt="Vender um artigo: enviar as fotos para a Boxie analisar">
  <img src="docs/images/publicado.png" width="49%" alt="O anúncio publicado na Stoops">
</p>

> As imagens deste README são ecrãs reais da app.

---

## Sumário

1. Requisitos
2. Instalação
3. Primeiro uso
4. Como funciona
   - Vender
   - Comprar
   - Doar
5. Funcionalidades
   - Vender com uma foto
   - A Boxie responde por ti
   - Preço com dados reais
   - Encontrar a falar
   - Chat em tempo real
   - Fazer uma oferta
   - Escolher o dia da recolha
   - Doar em vez de vender
   - Lojas solidárias reais
6. Aparência: Design System 3.0 e Liquid Glass
7. Configurações
8. Solução de problemas
9. Limitações conhecidas
10. Estrutura do projeto

---

## Requisitos

- **Node.js 20 ou mais novo.**
- Uma conta **Supabase** (grátis) para contas reais, anúncios e chat. Sem ela, a app abre na mesma, mas o login mostra um aviso de configuração.
- Opcional: chaves do **Groq/Gemini** (Boxie e análise de fotos), do **eBay** (preços) e do **Google Maps** (mapa de recolha). Sem cada chave, a funcionalidade correspondente usa o comportamento de reserva descrito em Configurações.

## Instalação

### 1. Baixe o projeto

```
git clone https://github.com/lucasccipriano/stoops.git
cd stoops
npm install
```

### 2. Configure as variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha o que tiver. O ficheiro de exemplo explica cada variável, onde se cria a chave e o que acontece sem ela.

```
cp .env.example .env.local
```

> Nunca faça commit do `.env.local`. No Supabase use sempre a chave **publishable/anon**; a chave secreta (service_role) nunca vai para o cliente.

### 3. Prepare a base de dados

No painel do Supabase, em **SQL Editor**, corra os scripts da pasta `supabase/` (cada um é seguro de correr duas vezes). Os essenciais são `profiles.sql`, `listings.sql` e `messages.sql`; os restantes ligam ofertas, presença e vizinhos (veja Configurações).

Em **Authentication › URL Configuration**, defina o **Site URL** para o endereço onde a app corre (`http://localhost:3002` em desenvolvimento) e adicione `<endereço>/auth/callback` às **Redirect URLs**, para os emails de registo voltarem à app.

### 4. Rode

```
npm run dev
```

Abra [http://localhost:3002](http://localhost:3002). A app é **mobile-first**: para ver como no telemóvel, use as ferramentas de dispositivo do navegador a 390 × 844.

Para produção, `npm run build` e `npm start`. Em deploy (Vercel), repita as variáveis de ambiente no projeto, mude o Site URL e as Redirect URLs do Supabase para o domínio final e adicione esse domínio às restrições da chave do Google Maps.

## Primeiro uso

1. **Crie uma conta** e confirme pelo email.
2. **Localização:** a app pede a sua localização uma vez. É sempre precisa (não há modo aproximado); nas **Definições** há um único interruptor, "Usar a minha localização", para ligar ou desligar. É ela que alimenta as distâncias nos cartões e o mapa de recolha.
3. **Idioma:** a interface é **PT/EN** e troca nas Definições. Por defeito abre em inglês; os dados dos anúncios nunca são traduzidos.

> A câmara dentro da app, a geolocalização e outras APIs do navegador só funcionam em **contextos seguros**: `localhost` ou HTTPS. Abrir a app no telemóvel pelo endereço IP da rede (HTTP) desativa essas partes; nesse caso, o fluxo de fotos abre a câmara nativa do telemóvel.

## Como funciona

### Vender

1. Toque em **+** e depois em **Vender algo**.
2. Junte **uma ou mais fotos**. A Boxie analisa e propõe tipo, material, cor, estado e medidas.
3. Reveja os **5 passos**: detalhes, estado, preço, recolha e pré-visualização.
4. No preço, aceite a sugestão com dados reais ou defina o seu. Se ligar **"Let Boxie handle offers"**, defina também um **preço mínimo**: é ele que decide as ofertas aceites automaticamente, e nunca é mostrado aos compradores.
5. Na recolha, escolha a urgência e os **dias e períodos** em que pode entregar o móvel. A morada exata nunca aparece: os compradores veem uma **área de cerca de 500 m** no mapa.
6. Publique. O anúncio fica visível para todos e pode ser **editado ou apagado** em **Perfil › Os teus anúncios**.

<img src="docs/images/revisao.png" width="320" alt="Passo de revisão do estado do artigo">

### Comprar

1. Na **Home** ou em **Explorar**, navegue pelo catálogo (as categorias vêm dos anúncios que existem) ou peça à Boxie: **"Encontrar algo"** e escreva o que procura.
2. No anúncio, veja as fotos, a distância real e a área de recolha.
3. **Fazer uma oferta** com o valor que propõe, ou **Pedir ao vendedor** para falar já.
4. Se a oferta for aceite, a conversa abre o **seletor de dias** com os dias do vendedor.
5. Escolha o dia e o período e confirme. Fica registado na conversa para os dois.

### Doar

1. Em **Doar**, junte as fotos (mínimo duas) e fale com a Boxie, como na venda.
2. Escolha o destino: uma **loja solidária** da lista (ordenada pela distância, algumas levantam em casa) ou um **vizinho** perto de si.
3. Para móveis grandes sem destino, a app encaminha para a recolha de monos da Câmara de Lisboa.

---

## Funcionalidades

### 📸 Vender com uma foto

**Como ativar:** **+ › Vender algo** e junte as fotos.

- A análise preenche tipo, material, cor, estado e medidas do anúncio.
- Se a foto não for de um móvel, a app avisa e pede outra.
- A análise **nunca define o preço** e nunca bloqueia a publicação: sem rede ou sem chave, continua à mão.

### 🤖 A Boxie responde por ti

**Como ativar:** automática nas conversas dos teus anúncios.

- Responde no chat às perguntas sobre os **dados do anúncio**: disponibilidade, medidas, material, marca, peso, preço, estado e localização.
- O que não sabe, **não inventa**: diz que não sabe e notifica o vendedor, que responde na mesma conversa.
- As respostas dela aparecem como texto simples com a marca da Boxie, sem balão de fala.

### 💶 Preço com dados reais

**Como ativar:** passo do preço, ao vender.

- A sugestão é calculada de **anúncios semelhantes ativos**: primeiro o **eBay** (API oficial), depois a **OLX**.
- A app mostra quantos anúncios semelhantes encontrou.
- Se nenhuma fonte responder, o preço fica a **€0** para definires à mão. Não há valores inventados.

<img src="docs/images/preco.png" width="320" alt="Definir o preço e o preço mínimo do anúncio">

### 🗣️ Encontrar a falar

**Como ativar:** **Boxie › Encontrar algo** e escreva o que procura.

- Entende frases como *"sofá verde até 200 €"*: filtra por categoria, cor, estado e preço máximo.
- As palavras que escreves **filtram** mesmo os resultados, não servem só para ordenar.
- Funciona em português e em inglês.

### 💬 Chat em tempo real

**Como ativar:** **Mensagens**, ou "Pedir ao vendedor" num anúncio.

- Conversas reais entre contas, com presença (**Online** / visto recentemente), indicador de não lidas e efeito de escrita nas respostas da Boxie.
- O cartão do anúncio na conversa tem as ações principais: **Fazer uma oferta** e **Reservar**.

### 🤝 Fazer uma oferta

**Como ativar:** botão **Fazer uma oferta** no anúncio ou no cartão da conversa.

- Folha de oferta ao estilo Vinted, com atalhos de **10% e 20% abaixo** do preço pedido.
- A verificação contra o mínimo do vendedor corre **no servidor** (Supabase) e devolve só sim ou não: o comprador nunca vê o mínimo.
- Se o anúncio tiver as ofertas desligadas, os botões desaparecem e a Boxie explica isso na conversa.

### 📅 Escolher o dia da recolha

**Como ativar:** aparece sozinho depois de uma oferta aceite, de um "Reservar" ou de uma pergunta sobre recolha.

- O comprador escolhe entre os **dias e períodos que o vendedor definiu** ao publicar.
- A escolha fica escrita na conversa, com texto adaptado a quem lê (comprador e vendedor veem versões diferentes da mesma confirmação).

<img src="docs/images/recolha.png" width="320" alt="Escolher quando o móvel tem de sair e os dias de recolha">

### 🎁 Doar em vez de vender

**Como ativar:** **Doar**, no menu da Boxie ou no perfil.

- O mesmo fluxo de fotos e conversa da venda, sem preço.
- Destinos: **lojas solidárias** ou **vizinhos** registados perto de si (a zona partilhada é uma grelha de cerca de 1,1 km, nunca a morada).

### 🏪 Lojas solidárias reais

**Como ativar:** passo final do fluxo de doar.

- Diretório verificado de organizações de Lisboa que aceitam móveis, **ordenado pela distância** a si.
- Cada entrada tem morada, contacto e se faz **levantamento em casa**.

---

## Aparência: Design System 3.0 e Liquid Glass

- A interface segue o **Stoops — Design System 3.0 (Apple HIG)**, desenhado 1:1 a partir do Figma, **mobile-first** (o desktop é a versão responsiva do mobile).
- **Liquid Glass** só na camada de navegação e controlos: barra de separadores flutuante, barras superiores, campo de pesquisa, botões, folhas e o compositor. Cartões de anúncio, células de lista e balões de chat **não** levam vidro.
- Botões em **cápsula** (raio total), botão principal em tinta sólida, texto de leitura com **mínimo de 14 px** e espaçamento em múltiplos de **8**.
- Tema **claro** apenas. O modo escuro está especificado no design system, mas ainda não foi adotado na app.

## Configurações

### Variáveis de ambiente (`.env.local`)

| Variável | Para quê | Sem ela |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Endereço do projeto Supabase | Login/registo mostram aviso de configuração |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave publishable/anon do Supabase | Idem |
| `BOXIE_API_KEY` | Modelo de linguagem da Boxie (chat e análise de fotos) | Boxie responde pelas regras básicas; a análise cai no rascunho de exemplo |
| `BOXIE_MODEL` | Modelo a usar (ex.: `qwen/qwen3.8-27b` no Groq) | Valor do `.env.example` |
| `BOXIE_API_BASE_URL` | Endpoint compatível com OpenAI (Groq, Gemini ou OpenAI) | Valor do `.env.example` |
| `EBAY_APP_ID` / `EBAY_CERT_ID` | API do eBay (preços com dados reais) | A rota de preço salta o eBay e tenta a OLX |
| `EBAY_MARKETPLACE_ID` | Marketplace do eBay (`EBAY_DE` por defeito, preços em EUR) | `EBAY_DE` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Mapa da área de recolha (Google Maps) | O mapa usa Leaflet + Esri, sem chave |

### Scripts SQL do Supabase (`supabase/`)

| Ficheiro | O que cria |
| --- | --- |
| `profiles.sql` | Perfis de utilizador |
| `listings.sql` | Anúncios e dados privados do anúncio (preço mínimo) |
| `messages.sql` | Conversas e mensagens, com o papel de quem envia (a Boxie incluída) |
| `offers.sql` | `check_offer`: verifica uma oferta contra o mínimo, no servidor, sem o revelar |
| `profiles-presence.sql` | Vista de presença ("visto pela última vez") |
| `profiles-nearby.sql` | Vista de vizinhos por zona (grelha de ~1,1 km) para o doar |
| `delete-all-listings.sql` | Apaga todos os anúncios (limpeza manual, correr só de propósito) |

## Solução de problemas

| Problema | Solução |
| --- | --- |
| A análise de fotos devolve sempre o mesmo anúncio de exemplo | Falta `BOXIE_API_KEY` (ou a chave está inválida). Veja o terminal do servidor: as linhas `[boxie]` dizem a causa. |
| O preço nunca traz sugestão | Sem chaves do eBay válidas e sem resposta da OLX, o preço fica a €0 para definir à mão. É o comportamento certo, não um erro. |
| O mapa aparece cinzento, com erro do Google Maps | `RefererNotAllowedMapError`: nas restrições da chave (Google Cloud › Credentials), autorize `https://<o seu domínio>/*`, com o `/*` no fim. Só o domínio autoriza a página inicial. |
| As ofertas nunca são aceites e os dias de recolha não aparecem | Corra `supabase/offers.sql` no SQL Editor. Sem a função, toda a oferta fica "enviada". E sem preço mínimo definido, o mínimo é o preço pedido. |
| A presença mostra só "Online", nunca "visto há…" | Corra `supabase/profiles-presence.sql`. |
| A opção de vizinho não aparece ao doar | Corra `supabase/profiles-nearby.sql`. |
| A câmara ou a localização não funcionam no telemóvel | Está a abrir pelo IP da rede (HTTP). Use `localhost` no Mac ou um endereço HTTPS (por exemplo, um túnel). |
| Os emails de registo apontam para localhost | Atualize o **Site URL** e as **Redirect URLs** em Supabase › Authentication › URL Configuration para o domínio onde a app corre. |

## Limitações conhecidas

- **Sem pagamentos nem checkout:** a combinação da recolha é o fim do fluxo; pagar fica fora da app.
- **Sem fluxo de transporte:** a Boxie não trata de entregas; perguntas sobre transporte passam para o vendedor.
- **Preços do eBay são de anúncios ativos**, não de vendas concluídas (a API não expõe vendas). A sugestão é uma referência, não uma avaliação.
- **Catálogo por utilizador e em tempo real:** os anúncios vivem no Supabase; apagar a base de dados ou os dados locais muda o que cada conta vê.
- **Apenas móveis, apenas Lisboa:** as categorias, as lojas solidárias e as distâncias estão pensadas para esse âmbito.

## Estrutura do projeto

```
src/
  app/              rotas (App Router)
    page.tsx        Home
    explorar/       Explorar (pesquisa, raio, categorias)
    anuncio/[id]/   página do anúncio
    publicar/       fluxo de venda (fotos, revisão em 5 passos, publicar/editar)
    doar/           fluxo de doação
    boxie/          a Boxie (vender, encontrar, doar)
    mensagens/      caixa de entrada e conversas
    favoritos/      guardados
    perfil/         perfil e definições
    login/, criar-conta/, localizacao/, auth/   contas e entrada
    api/boxie/      chat, análise de fotos, preço e assistente de venda
  components/       BottomNav, ListingCard, ListingDetail, RealChatThread,
                    OfferSheet, PickupMap, sell/, chat/, auth/
  lib/              Supabase (listings-db, messages-db), Boxie (boxie-find,
                    boxie-price, pricing-ebay), ofertas (offers.ts),
                    localização, presença, i18n PT/EN
  data/             categorias e lojas solidárias
  context/          contexto de autenticação
supabase/           scripts SQL (perfis, anúncios, mensagens, ofertas, presença, vizinhos)
docs/images/        imagens deste README
public/             imagens dos anúncios e recursos estáticos
DECISIONS.md        registo de decisões onde o Figma era omisso
```
