# projeto_integrado
# EventSync — Plataforma de Divulgação e Participação em Eventos

## 1. Sobre o Projeto
## Título e descrição do problema de negócio atendido.
O **EventSync** é uma aplicação web desenvolvida para divulgar eventos públicos e privados, permitindo que os usuários encontrem eventos de seu interesse e confirmem sua participação. A plataforma também oferecerá notificações sobre novos eventos e atualizações relacionadas aos eventos nos quais o usuário estiver inscrito.


## 2. Equipe de Desenvolvimento

- Antonio Edivan da Silva do Nascimento
- João Eliezyo
- Weverson de Oliveira Barros
- Antthony Matthews


## 3. Requisitos Tecnológicos

O desenvolvimento do EventSync contemplará os seguintes eixos tecnológicos:

- **Acessibilidade e UX Inclusiva:** criação de uma interface acessível, intuitiva e adequada a diferentes usuários.
- **Tempo Real e Reatividade:** atualização de informações e notificações utilizando tecnologias adequadas, como WebSockets, SSE ou Broadcast Channel.
- **Edge Computing, Performance e Sustentabilidade Digital:** adoção de estratégias como Edge Functions, cache, Green Web e formatos de imagem AVIF/WebP.
- **Tendências Emergentes e Novos Padrões da Web:** utilização de recursos como Web Components, Web Workers e Notifications API, conforme as necessidades da aplicação.




## 4. Páginas e navegação

A interface Pista & Fita está organizada como um site estático multipágina, com HTML, CSS e JavaScript compartilhados:

- `index.html`: apresentação da plataforma e cadastro de interesse em novidades.
- `eventos.html`: agenda com busca, filtro por categoria e mapa de eventos.
- `criar-evento.html`: formulário de divulgação com seleção de localização.
- `evento.html?id=<id>`: descrição, data, local e acesso ao mapa de um evento público. Acessada pela lista ou pelos marcadores do mapa.
- `sobre.html`: proposta do projeto e dúvidas frequentes sobre os recursos disponíveis.

Todas as páginas possuem navegação comum, indicação da página atual e acesso pelo teclado. Os links e assets locais usam caminhos relativos, permitindo hospedar a interface também em um subdiretório.

## 5. Execução local e integração

Na raiz do projeto, execute:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. Não há dependências de build.

**A branch main contém apenas o frontend.** Para carregar ou publicar eventos e cadastrar interesse em novidades, é necessário disponibilizar uma API na mesma origem, sob `/api` (por exemplo, usando um proxy na hospedagem):

- `GET /api/events`: retorna um array de eventos com `id`, `title`, `description`, `date`, `category`, `venue`, `address`, `lat`, `lng` e `visibility`. A API deve retornar apenas eventos públicos nesta listagem; a autorização e proteção de eventos privados cabem ao servidor.
- `POST /api/events`: recebe os campos do formulário e retorna o evento criado, incluindo `id` e `visibility`.
- `POST /api/subscriptions`: recebe `{ "email": "..." }` e retorna `{ "message": "..." }`.

A página de detalhes reutiliza `GET /api/events`, sem exigir um novo endpoint. Sem API, a agenda e os detalhes exibem uma mensagem de indisponibilidade com opção de tentar novamente; os formulários informam a falha sem simular um cadastro bem-sucedido. Os mapas dependem de Leaflet e OpenStreetMap; se Leaflet não carregar, a lista continua utilizável e as coordenadas podem ser digitadas no formulário.

Confirmação de presença, venda de ingressos, autenticação, área privada e envio efetivo de notificações ainda não fazem parte desta versão.

## 6. Acessibilidade

As cinco páginas usam `lang="pt-BR"`, títulos descritivos, um único `h1`, hierarquia de títulos sem saltos e regiões semânticas. Os campos possuem rótulos explícitos; ícones decorativos ficam fora da leitura assistiva, e as fotografias recebem textos alternativos descritivos.

A navegação usa links, botões e `details`/`summary` nativos. O FAQ expõe seu estado expandido/recolhido pela semântica nativa do navegador, sem ARIA redundante; Esc recolhe a resposta em foco. O link “Pular para o conteúdo” leva a uma região principal focalizável. Há indicadores de foco, suporte a cores forçadas e preferência por movimento reduzido.

Os mapas têm alternativas: todos os detalhes estão disponíveis pela lista, e a localização pode ser preenchida pelos campos de latitude e longitude usando o teclado. Controles de zoom e fechamento recebem nomes acessíveis em português. Mensagens de carregamento e sucesso usam regiões `aria-live="polite"`; erros dos formulários usam alertas assertivos. O toast visual fica oculto para leitores de tela, pois o mesmo resultado já está disponível na mensagem persistente do formulário. Ao tentar carregar novamente uma agenda ou detalhe, o foco retorna ao título do conteúdo atualizado.

A folha de estilos usa unidades relativas e cores de texto ajustadas para contraste mínimo de 4,5:1 nos pares da interface própria verificados. Para executar as verificações estruturais e de contraste, sem dependências adicionais:

```bash
python3 tests/check_accessibility.py
```

Essas verificações não certificam conformidade WCAG completa. Ainda é necessário validar manualmente as cinco páginas com teclado, leitor de tela, zoom de 200% e 400% e mapas carregados. No ambiente desta alteração, o navegador de automação estava indisponível; o comportamento do JavaScript foi verificado com DOM e respostas de API simulados. A cartografia e os controles externos precisam ser incluídos na avaliação manual.

## 7. Referência visual

O visual das cinco páginas segue `design.html`, mantido como arquivo de referência: fundo `#151314`, superfícies escuras, acentos rosa `#F0759A`, menta `#78D6B5` e dourado `#ECC053`, fontes Anton e Lexend, botões arredondados, fotografias Polaroid e cartões com efeito de fita adesiva. O CSS é próprio, sem depender do Tailwind em tempo de execução. As fontes usam o Google Fonts, com alternativas de sistema.

O globo espelhado original foi extraído da imagem embutida em `design.html` para `assets/disco-ball.png`. As outras URLs do modelo redirecionaram para uma página de login do Google; por isso, foram criadas imagens equivalentes com a ferramenta integrada ImageGen. A galeria inicial apresenta inspirações, sem simular eventos publicados ou números de participantes. Os botões de criação levam ao formulário funcional existente.

### Imagens e prompts

Os cinco arquivos gerados estão em `assets/party-room.png`, `assets/dancefloor.png`, `assets/vinyl-dj.png`, `assets/mixtapes.png` e `assets/rooftop.png`.

Prompt comum, com a cena correspondente inserida após “Scene”:

> Use case: photorealistic-natural. Asset type: square editorial photograph for a retro independent events website. Scene: [cena abaixo] Style: authentic analog 35mm color film photograph, subtle grain, rich dark shadows, no text, no logos, no border, no watermark. Colors: rose pink, mint green, gold accents, near black. Full bleed square composition.

- `party-room.png`: An intimate empty Brazilian independent music party venue, warm tungsten lighting, vinyl records on the wall, small disco ball, retro furniture, no people.
- `dancefloor.png`: A lively small nightclub dance floor with adults dancing as silhouettes beneath a mirrored disco ball, pink mint and warm gold spotlights.
- `vinyl-dj.png`: Close-up of adult DJ hands holding a black vinyl record with a plain rose pink center label above a turntable in a dark DJ booth, mint and pink lighting.
- `mixtapes.png`: Top-down editorial still life of black vinyl records, colorful unbranded cassette tapes and abstract blank retro party flyers scattered across a dark wooden table, warm lighting.
- `rooftop.png`: Candid group of adult friends celebrating at a Brazilian rooftop party at night, rose pink neon and warm golden string lights, city skyline, joyful natural atmosphere.

### Revisão de acessibilidade após a mudança visual

O tema recebeu foco com contraste adequado também sobre os cartões claros e coloridos. Em telas menores e no zoom, o cabeçalho deixa de ser fixo e seus elementos seguem a ordem do HTML, mantendo a sequência visual compatível com Tab. Os links de navegação e resumos do FAQ têm área de interação ampliada.

Os botões de envio mantêm o foco enquanto a requisição está em andamento: `aria-disabled` comunica o estado ocupado e o JavaScript impede envios duplicados. A instrução sobre campos obrigatórios menciona o asterisco por extenso; a visibilidade privada tem uma explicação associada ao campo. Os títulos da página de detalhes também refletem os estados de evento ausente ou indisponível.

A revisão foi verificada com os testes estruturais e de contraste e com simulações de envio bem-sucedido, falha e tentativa duplicada nos dois formulários. A inspeção manual com navegador, zoom e leitor de tela continua pendente, conforme a limitação descrita acima.
