# Pista & Fita

Plataforma web para descobrir e divulgar eventos, desenvolvida como interface do projeto acadêmico **EventSync**. A proposta é aproximar organizadores e participantes por meio de uma agenda pública com busca, categorias, mapas e páginas de detalhes.

![Tecnologia: HTML](https://img.shields.io/badge/HTML-242122?style=flat&logo=html5&logoColor=white)
![Tecnologia: CSS](https://img.shields.io/badge/CSS-242122?style=flat&logo=css&logoColor=white)
![Linguagem: JavaScript](https://img.shields.io/badge/JavaScript-242122?style=flat&logo=javascript&logoColor=white)
![Biblioteca de mapas: Leaflet](https://img.shields.io/badge/Leaflet-242122?style=flat&logo=leaflet&logoColor=white)
![Dados cartográficos: OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-242122?style=flat&logo=openstreetmap&logoColor=white)
![Ferramenta de desenvolvimento: Python](https://img.shields.io/badge/Python-242122?style=flat&logo=python&logoColor=white)

O repositório contém o frontend estático e uma base local com 21 eventos fictícios para testar busca, detalhes e mapas. Operações com dados reais, cadastro de eventos e registro de interesse em novidades dependem de uma API externa na mesma origem. Não há servidor de aplicação ou banco de dados implementado neste repositório.

## Navegação do documento

- [Funcionalidades disponíveis](#funcionalidades)
- [Tecnologias e dependências](#tecnologias)
- [Páginas da aplicação](#paginas)
- [Pasta e formatos das fotos dos eventos](#fotos-eventos)
- [Capturas de tela](#telas)
- [Execução local](#execucao)
- [Integração com a API](#api)
- [Recursos de acessibilidade](#acessibilidade)
- [Verificações do projeto](#verificacoes)
- [Equipe de desenvolvimento](#equipe)

<a id="funcionalidades"></a>

## Funcionalidades

- Navegação entre cinco páginas com identidade visual compartilhada.
- Busca de eventos por nome, descrição, local, endereço ou categoria, sem diferenciar letras maiúsculas e acentos.
- Filtro de eventos por categoria, sincronizado com a lista e o mapa.
- Ícones por categoria, balões de detalhes ao passar o cursor ou receber foco e agrupamentos numéricos de eventos próximos conforme o zoom.
- Página de detalhes com descrição, data, horário e localização do evento.
- Cadastro rápido com quatro campos: nome, data e horário, categoria e local. Descrição, contato, endereço completo e ponto no mapa ficam em uma seção opcional.
- Formulário para registrar interesse em novidades.
- Mensagens de carregamento, sucesso e erro, com opção de tentar novamente nas consultas.

A galeria da página inicial apresenta imagens de inspiração. Ela não representa eventos cadastrados ou confirmações de participação.

Confirmação de presença, venda de ingressos, autenticação, área privada para convidados e envio efetivo de e-mails ainda não estão disponíveis. O cadastro simplificado publica eventos com visibilidade pública. A proteção de dados privados deve ser implementada no servidor.

<a id="tecnologias"></a>

## Tecnologias

- **HTML:** estrutura semântica das páginas e dos formulários.
- **CSS:** tema visual, layouts responsivos, indicadores de foco e suporte a preferências de acessibilidade.
- **JavaScript:** busca, filtros, interação com mapas e integração HTTP com a API por meio de `fetch`.
- **Leaflet:** biblioteca responsável pelos mapas interativos, carregada por CDN.
- **OpenStreetMap:** dados cartográficos e camadas de mapa.
- **Google Fonts:** fontes Anton e Lexend, com alternativas de sistema quando indisponíveis.
- **Python:** servidor HTTP para desenvolvimento local e verificações automatizadas com a biblioteca padrão.

Não é necessário instalar pacotes com npm ou executar uma etapa de build. O carregamento dos mapas e das fontes externas requer conexão com a internet. Sem Leaflet, a consulta por lista e o preenchimento manual de coordenadas continuam disponíveis.

<a id="paginas"></a>

## Páginas

- [Página inicial, index.html](index.html): apresentação, orientações de uso, galeria editorial e cadastro de interesse.
- [Agenda, eventos.html](eventos.html): busca, filtro de categoria e mapa de eventos públicos.
- [Criação de eventos, criar-evento.html](criar-evento.html): formulário de divulgação e escolha da localização.
- [Detalhes, evento.html](evento.html): informações de um evento público identificado pelo parâmetro `id` na URL.
- [Sobre o projeto, sobre.html](sobre.html): proposta da plataforma e dúvidas frequentes.

O item de navegação “Como funciona” leva à seção `index.html#como-funciona` da página inicial e não está incluído na contagem das cinco páginas. A página de detalhes (`evento.html`) é independente, mas não aparece como item do menu principal: ela é aberta pelos links “Ver detalhes” dos eventos na agenda ou no mapa, ou pela confirmação de publicação de um evento público.

Os links acima apontam para os arquivos do repositório. Para navegar pelo site renderizado, execute o servidor local conforme as instruções a seguir.

<a id="telas"></a>

## Capturas de tela

As descrições textuais das páginas estão disponíveis na seção [Páginas da aplicação](#paginas), independentemente do carregamento das imagens.

<a id="execucao"></a>

## Execução local

Tenha o Python disponível no terminal. Na pasta do projeto, execute:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra a [página inicial no servidor local](http://localhost:8000/index.html). Para encerrar o servidor, pressione `Ctrl+C` no terminal.

Esse servidor disponibiliza os arquivos estáticos e não implementa a API. Se a API estiver indisponível ou não retornar eventos públicos, a agenda usa os exemplos locais e informa o modo de demonstração. Os formulários continuam dependendo do backend e não simulam um cadastro bem-sucedido.

Para disponibilizar a aplicação com todas as integrações, configure a hospedagem ou um proxy para encaminhar as chamadas de `/api` ao backend correspondente.

### Testar a busca e o mapa

A base [data/events.json](data/events.json) contém três eventos de cada categoria: Cultura, Música, Educação, Comunidade, Esportes, Negócios e Geral. Todos são fictícios, com datas de exemplo em janeiro de 2027 e localizações ilustrativas em três regiões de Teresina, Piauí. Eles não são publicados na API.

Abra a [agenda em modo de demonstração](http://localhost:8000/eventos.html?demo=1) para usar os exemplos mesmo que uma API esteja disponível. Os detalhes de um evento com identificação iniciada por `demo-` reutilizam a base local.

- Pesquise “jazz” para encontrar um evento de música.
- Pesquise “musica” ou “educacao”, sem acentos, para testar a normalização da busca.
- Pesquise “Centro” para encontrar sete exemplos na mesma região.
- Combine a busca “Centro” com a categoria “Música” para encontrar um evento.
- Observe que a lista, os ícones e os grupos do mapa acompanham os mesmos filtros.
- Afaste o zoom para agrupar eventos próximos em marcadores numéricos e aproxime para separá-los. Ative um grupo para aproximar; seu balão também lista links dos eventos, inclusive quando os pontos continuam sobrepostos no zoom máximo.
- Passe o cursor sobre um marcador ou use Tab para abrir seu balão. Os balões permanecem abertos para leitura e acesso aos links; Esc, o controle de fechar ou um clique no mapa permitem dispensá-los. Enter e Espaço ativam marcadores e grupos.

O agrupamento é calculado em pixels no nível atual de zoom, em `event-catalog.js`, usando o próprio Leaflet, sem uma biblioteca adicional. Os ícones SVG das categorias são usados nos cartões, na legenda e nos marcadores.

Os mapas da agenda e do cadastro têm altura ampliada e responsiva. O seletor “Tema do mapa” permite alternar entre cartografia escura e clara; o padrão escuro usa um filtro CSS apenas na camada de tiles do OpenStreetMap. Os ícones mantêm suas cores originais, e os balões e controles seguem o tema do site em ambas as opções. Os créditos cartográficos permanecem visíveis. Na agenda, o atalho “Explorar no mapa” permite chegar diretamente à região cartográfica.


<a id="api"></a>

## API

O arquivo [app.js](app.js) utiliza o prefixo absoluto `/api`. Os endpoints devem estar disponíveis na mesma origem do site, inclusive quando o frontend estiver hospedado em um subdiretório.

- **GET /api/events:** retorna um array de eventos públicos. A página de detalhes reutiliza essa listagem para localizar o evento pelo `id`. Na ausência de eventos públicos ou em caso de falha, a consulta usa a base de demonstração; `?demo=1` na agenda força o uso dessa base.
- **POST /api/events:** recebe nome, data e horário, categoria, local e `visibility: "public"`, além dos complementos preenchidos, e retorna o evento criado, incluindo `id` e `visibility`. Latitude e longitude são omitidas quando não há ponto selecionado; o backend deve aceitar eventos sem coordenadas.
- **POST /api/subscriptions:** recebe um objeto com o campo `email` e retorna um objeto com o campo `message`.

Os eventos devem conter os campos `id`, `title`, `description`, `date`, `category`, `venue`, `address`, `lat`, `lng` e `visibility`. O formulário converte a data para uma string ISO e, quando preenchidas, envia latitude e longitude como números. Eventos sem coordenadas continuam disponíveis na lista e nos detalhes, mas não recebem marcador no mapa.

O backend deve validar os dados e proteger eventos privados. A listagem pública não deve retornar informações restritas. O envio de notificações depende de uma integração adicional com um provedor de e-mail.

<a id="acessibilidade"></a>

## Acessibilidade

A documentação a seguir descreve os recursos presentes nas cinco telas da aplicação. Os recursos comuns se aplicam a todas elas; as subseções por tela detalham os elementos e comportamentos específicos implementados em cada página.

### Recursos comuns às cinco telas

- **Idioma e identificação:** todas as páginas declaram `lang="pt-BR"` e possuem um título descritivo em `title`, distinguindo a página inicial, a agenda, a criação, os detalhes e a apresentação do projeto.
- **Estrutura semântica:** cada página possui um único `h1`, títulos subordinados sem saltos de nível, cabeçalho, navegações identificadas por `aria-label`, conteúdo principal em `main` e rodapé. As seções de conteúdo são associadas aos seus títulos com `aria-labelledby`.
- **Atalho para o conteúdo:** o link “Pular para o conteúdo” aparece ao receber foco e aponta para `main`, que usa `tabindex="-1"` para poder receber o foco sem entrar na sequência habitual de Tab.
- **Navegação por teclado:** os links e botões são elementos nativos. O CSS mantém indicadores de foco visíveis, incluindo os cartões claros e coloridos. Em telas menores, a ordem visual do cabeçalho acompanha a ordem do HTML e o cabeçalho deixa de ser fixo.
- **Identificação visual acessível:** textos usam cores com contraste verificado nos pares definidos pelos testes. A finalidade dos links e os estados das operações também são descritos por texto, sem depender exclusivamente de cor. O ícone decorativo da marca usa `aria-hidden="true"`, e seu SVG não recebe foco.
- **Adaptação de apresentação:** medidas em unidades relativas e reorganização dos layouts permitem ampliar o conteúdo. Há regras para preferência por movimento reduzido e para cores forçadas do sistema.

### Página inicial: index.html

Arquivo da tela: [página inicial](index.html).

- **Organização da leitura:** o título principal é seguido por seções nomeadas para a apresentação, as orientações de uso, a galeria, a chamada para publicação e o cadastro de interesse. Os cartões de orientações e da galeria usam `article` e títulos `h3` subordinados aos respectivos `h2`.
- **Imagens e decoração:** o globo espelhado, a fotografia do salão e as quatro imagens da galeria possuem textos alternativos que descrevem seus conteúdos. O disco decorativo e os símbolos usados como separadores ficam ocultos para leitores de tela.
- **Localização na navegação:** o link “Início” usa `aria-current="page"` para identificar a tela atual.
- **Campo de e-mail:** o campo possui um `label` explícito, `type="email"`, preenchimento obrigatório e `autocomplete="email"`. O formulário recebe seu nome pelo título da seção e associa as mensagens ao campo com `aria-describedby`.
- **Avisos de cadastro:** carregamento e resultado usam uma região com `role="status"`, `aria-live="polite"` e `aria-atomic="true"`. Falhas usam uma região separada com `role="alert"` e `aria-live="assertive"`.
- **Continuidade do foco:** durante o envio, o botão permanece focalizável e recebe `aria-disabled="true"`; o JavaScript bloqueia tentativas duplicadas e libera o botão ao terminar.

### Agenda de eventos: eventos.html

Arquivo da tela: [agenda de eventos](eventos.html).

- **Estrutura e localização:** o título principal identifica a agenda; cada evento carregado recebe um título `h2` dentro de um `article`. A região do mapa também possui um título `h2`. O link “Festas na pista” identifica a tela atual com `aria-current="page"`.
- **Busca, categorias e tema:** o campo de pesquisa e os seletores de categoria e tema do mapa possuem rótulos associados por `for` e `id`. O link “Explorar no mapa” aponta para um título focalizável. O nome acessível “Buscar eventos” permanece disponível mesmo com o rótulo visualmente oculto; o ícone de lupa é decorativo.
- **Atualização dos resultados:** o contador anuncia carregamento, quantidade de eventos e falha de consulta por meio de `role="status"`, `aria-live="polite"` e `aria-atomic="true"`. Outra região de status informa quando os eventos são fictícios. A lista usa `aria-busy` durante o carregamento e libera esse estado ao concluir. Ausência de resultados também é descrita por texto.
- **Fotos dos eventos:** arquivos locais em `assets/events/` são carregados sob demanda nos cartões. O texto alternativo usa `imageAlt`, quando informado, ou identifica a imagem de divulgação pelo título do evento. Fotos ausentes ou inválidas mantêm a arte da categoria; imagens ainda não carregadas ficam ocultas para leitores de tela.
- **Links e informações dos eventos:** cada link “Ver detalhes” recebe um nome acessível que inclui o título do evento. Datas usam o elemento `time`, e os símbolos ilustrativos de categoria e localização ficam ocultos para leitores de tela.
- **Alternativa ao mapa e categorias:** a lista disponibiliza os eventos sem exigir a interação com marcadores. A região do mapa é nomeada pelo seu título. A legenda apresenta nomes textuais e ícones das categorias, sem depender apenas das cores. Marcadores e grupos possuem nomes acessíveis; os grupos anunciam a quantidade de eventos próximos.
- **Balões e teclado:** balões abrem ao passar o cursor ou ao focar o marcador e permanecem disponíveis para ler e acessar seus links. Enter e Espaço ativam os marcadores; grupos aproximam o mapa e mantêm o foco nessa região. Esc fecha o balão e devolve o foco ao mapa quando necessário. Os controles de zoom e fechamento recebem nomes em português. Se Leaflet não carregar, uma mensagem orienta a continuar pela lista.
- **Recuperação após falhas:** o botão nativo “Tentar novamente” permite repetir a consulta; ao concluir essa tentativa, o foco é direcionado ao título da agenda.
- **Abertura de outra aba:** o link de créditos do OpenStreetMap informa, em texto disponível para leitores de tela, que abre em uma nova aba.

### Criação de eventos: criar-evento.html

Arquivo da tela: [formulário de criação de eventos](criar-evento.html).

- **Identificação do formulário:** a página possui um título principal e o formulário é nomeado pelo subtítulo “Monte sua festa”, por meio de `aria-labelledby`. O link “Criar festa” identifica a tela atual com `aria-current="page"`.
- **Cadastro essencial:** somente nome, data e horário, categoria e local ficam visíveis inicialmente. Os quatro controles são obrigatórios e possuem rótulos explícitos. A publicação usa visibilidade pública, sem um seletor adicional.
- **Detalhes opcionais:** descrição, e-mail, endereço completo, mapa e coordenadas ficam em um `details` inicialmente recolhido, com `summary` nativo “Adicionar detalhes”. O usuário pode expandir ou recolher a seção pelo teclado. Ao encontrar um campo opcional inválido, a seção é aberta para permitir que o navegador focalize o controle.
- **Validação e ajuda:** as instruções identificam os quatro campos obrigatórios. O nome possui limites de comprimento; o e-mail opcional usa `type="email"` e as coordenadas opcionais têm limites numéricos. Latitude e longitude devem ser informadas juntas. As instruções de localização são associadas ao mapa e aos campos com `aria-describedby`.
- **Localização opcional por teclado:** basta informar o local em texto para publicar. Para adicionar um marcador, o usuário pode escolher um ponto no mapa ou preencher os dois campos numéricos, sem clicar ou arrastar. Sem ponto escolhido, nenhuma coordenada padrão é enviada. Ao abrir a seção opcional, o mapa recalcula suas dimensões; sem Leaflet, os campos manuais continuam disponíveis.
- **Controles do mapa:** a região tem nome acessível, o marcador selecionado possui título e texto alternativo, e os controles de zoom recebem nomes em português. O seletor nativo de tema é rotulado, e as opções clara e escura preservam as cores dos marcadores. Os controles de zoom e fechamento têm área de interação ampliada.
- **Publicação e erros:** a região de resultado usa `role="status"`, `aria-live="polite"` e `aria-atomic="true"`; a região de erro usa `role="alert"` e `aria-live="assertive"`. Após a criação de um evento público, a confirmação inclui um link para o evento ou para a agenda.
- **Foco e anúncios sem duplicação:** o botão de publicação mantém o foco e usa `aria-disabled` durante a requisição, com bloqueio de envios duplicados no JavaScript. A notificação visual adicional fica oculta para leitores de tela porque a confirmação já está disponível na mensagem persistente do formulário.

### Detalhes do evento: evento.html

Arquivo da tela: [detalhes do evento](evento.html). A tela usa o parâmetro `id` da URL para localizar um evento público.

- **Identificação de exemplos:** eventos locais exibem um aviso textual de que são fictícios, com local e programação ilustrativos.
- **Título e estados da página:** o título do documento passa a incluir o nome do evento quando os dados chegam. Também há títulos específicos para ausência de identificação, evento não encontrado e indisponibilidade. Cada estado mantém um único `h1`.
- **Caminho de navegação:** a navegação de contexto é identificada como “Caminho da página”, possui links para início e agenda e marca “Detalhes” com `aria-current="page"`. Os separadores visuais ficam ocultos para leitores de tela.
- **Carregamento e mensagens:** uma região persistente com `role="status"`, `aria-live="polite"` e `aria-atomic="true"` anuncia os resultados da consulta. O conteúdo usa `aria-busy` enquanto os dados são obtidos e libera esse estado ao terminar.
- **Foto de capa:** a página reutiliza a fotografia local do evento e seu texto alternativo, com carregamento imediato. Se a foto não estiver disponível, o desenho da categoria permanece no lugar, sem imagem quebrada.
- **Organização das informações:** descrição e informações práticas usam títulos `h2`. Data, local e endereço são organizados em uma lista de definições `dl`, com rótulos `dt` e valores `dd`; a data também usa `time`. O painel de informações é identificado por um nome acessível.
- **Recuperação e navegação:** o botão nativo “Tentar novamente” repete consultas que falharam e, ao concluir, direciona o foco ao título do conteúdo. O link “Voltar para a agenda” permanece disponível nos diferentes estados da tela.
- **Localização externa:** quando as coordenadas são válidas, o link para abrir a localização no OpenStreetMap informa a abertura em nova aba por meio de texto disponível para leitores de tela. O símbolo ilustrativo de categoria é decorativo e fica oculto.

### Sobre o projeto: sobre.html

Arquivo da tela: [apresentação do projeto e dúvidas frequentes](sobre.html).

- **Estrutura da informação:** a apresentação possui um `h1`; a proposta e as dúvidas frequentes usam `h2`; os três artigos sobre encontrar, divulgar e aproximar usam títulos `h3` subordinados à seção da proposta. As seções são associadas aos seus títulos com `aria-labelledby`.
- **Localização na navegação:** o link “Sobre” indica a tela atual com `aria-current="page"`.
- **Descrição da fotografia:** a imagem do salão possui texto alternativo descrevendo o palco, os discos de vinil e a iluminação, sem depender apenas da apresentação visual.
- **Perguntas frequentes nativas:** cada pergunta usa `summary` dentro de `details`, permitindo chegar pelo teclado e expandir ou recolher a resposta com os comandos nativos do navegador. O estado expandido ou recolhido é exposto pela semântica desses elementos, sem ARIA redundante.
- **Comando de fechamento:** ao pressionar `Esc` dentro de uma pergunta aberta, o JavaScript recolhe a resposta e devolve o foco ao respectivo `summary`.
- **Links de orientação:** as respostas contêm links textuais para a agenda e o formulário de organização. A chamada final também usa um link nativo para criar evento, com indicador de foco visível.

### Alcance da validação

Os testes verificam contraste mínimo de 4,5:1 nos pares de texto e fundo definidos para a interface própria e contraste dos indicadores de foco. Também verificam idioma, títulos, rótulos, referências ARIA e regiões de anúncio. Essas verificações não certificam conformidade completa com as WCAG nem substituem testes com pessoas usuárias de tecnologias assistivas.

A avaliação manual com teclado, leitor de tela, zoom de 200% e 400%, mapas e controles externos permanece necessária. As descrições acima registram os recursos implementados no código, sem apresentar essa avaliação manual como concluída.

<a id="verificacoes"></a>

## Verificações

As verificações locais de desenvolvimento abrangem idioma, títulos, hierarquia, rótulos, referências ARIA, descrições de imagens, regiões de anúncio, cores de foco, contraste e unidades relativas. Também foram usados testes com simulações de DOM, API e Leaflet para validar busca, dados de demonstração, agrupamentos, balões, teclado, cadastro e fotografias locais.

Os scripts de teste são materiais locais de desenvolvimento e não fazem parte dos arquivos distribuídos neste repositório. As verificações automatizadas não substituem a avaliação visual e funcional no navegador.

Para a avaliação manual, percorra as páginas com `Tab` e `Shift+Tab`, acione links e botões pelo teclado e use `Enter`, `Espaço` e `Esc` nas perguntas frequentes, conforme aplicável. Confira a leitura dos campos e das mensagens dinâmicas com um leitor de tela. Repita a navegação com zoom e com a API indisponível.

## Identidade visual e imagens

O tema adota fundo escuro, acentos rosa, menta e dourado, títulos em Anton, textos em Lexend, cartões com efeito de fita adesiva e fotografias em estilo Polaroid.

Os recursos necessários à interface estão em [assets](assets). O globo espelhado foi extraído do modelo visual local, e as cinco fotografias editoriais foram geradas com ImageGen. As imagens editoriais são referências de inspiração e não representam eventos reais cadastrados. O modelo `design.html` e os documentos auxiliares de instruções são mantidos apenas no ambiente local, fora dos arquivos distribuídos.

<a id="fotos-eventos"></a>

### Fotos dos eventos

Coloque as fotografias na pasta `assets/events/` (crie-a se ela não existir no clone), usando o ID do evento como nome. Por exemplo, a Mostra de Cinema Independente usa `assets/events/demo-1-1.webp`. Você também pode usar `demo-1-1.jpg`, sem alterar os dados ou o código.

- **Dimensão recomendada:** 1200 × 675 pixels, orientação horizontal e proporção 16:9.
- **Extensões aceitas:** `.webp`, `.avif`, `.jpg`, `.jpeg` e `.png`, em letras minúsculas para a descoberta automática.
- **Peso recomendado:** até 300 KB por imagem. Não há limite obrigatório de tamanho implementado; arquivos maiores aumentam o tempo de carregamento.
- **Exibição:** cartões da agenda e capa da página de detalhes. O corte é centralizado; mantenha o assunto principal no centro.
- **Acessibilidade:** adicione `imageAlt` ao evento em `data/events.json` para descrever o conteúdo real da foto. Sem esse campo, o texto alternativo identifica a imagem como divulgação do evento pelo título.

Consulte os IDs dos 21 eventos em [data/events.json](data/events.json) para nomear as fotografias. As extensões são procuradas na ordem `.webp`, `.avif`, `.jpg`, `.jpeg` e `.png`. Para usar um nome personalizado, acrescente ao objeto do evento o campo `image`, por exemplo `"image": "assets/events/festival-de-jazz.jpg"`; nesse caso, somente esse caminho será tentado.

As fotos são opcionais. Se nenhum arquivo válido for encontrado, a interface mantém a arte e o ícone da categoria. Recarregue a página após adicionar ou substituir arquivos, pois o resultado das tentativas fica em memória durante a navegação. Não há upload pelo formulário nem conversão automática dos arquivos. Inclua a pasta de fotos no commit para disponibilizá-las na hospedagem.


<a id="equipe"></a>

## Equipe

- Antonio Edivan da Silva do Nascimento
- João Eliezyo
- Weverson de Oliveira Barros
- Antthony Matthews
