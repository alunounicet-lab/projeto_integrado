# Pista & Fita

Plataforma web para descobrir e divulgar eventos, desenvolvida como interface do projeto acadêmico **EventSync**. A proposta é aproximar organizadores e participantes por meio de uma agenda pública com busca, categorias, mapas e páginas de detalhes.

![Tecnologia: HTML](https://img.shields.io/badge/HTML-242122?style=flat&logo=html5&logoColor=white)
![Tecnologia: CSS](https://img.shields.io/badge/CSS-242122?style=flat&logo=css&logoColor=white)
![Linguagem: JavaScript](https://img.shields.io/badge/JavaScript-242122?style=flat&logo=javascript&logoColor=white)
![Biblioteca de mapas: Leaflet](https://img.shields.io/badge/Leaflet-242122?style=flat&logo=leaflet&logoColor=white)
![Dados cartográficos: OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-242122?style=flat&logo=openstreetmap&logoColor=white)
![Ferramenta de desenvolvimento: Python](https://img.shields.io/badge/Python-242122?style=flat&logo=python&logoColor=white)

O repositório contém o frontend estático. A consulta e o cadastro de eventos, assim como o registro de interesse em novidades, dependem de uma API externa na mesma origem. Não há servidor de aplicação ou banco de dados implementado neste repositório.

## Navegação do documento

- [Funcionalidades disponíveis](#funcionalidades)
- [Tecnologias e dependências](#tecnologias)
- [Páginas da aplicação](#paginas)
- [Capturas de tela](#telas)
- [Execução local](#execucao)
- [Integração com a API](#api)
- [Recursos de acessibilidade](#acessibilidade)
- [Verificações do projeto](#verificacoes)
- [Equipe de desenvolvimento](#equipe)

<a id="funcionalidades"></a>

## Funcionalidades

- Navegação entre cinco páginas com identidade visual compartilhada.
- Busca de eventos por nome, descrição, local, endereço ou categoria.
- Filtro de eventos por categoria e visualização dos locais no mapa.
- Página de detalhes com descrição, data, horário e localização do evento.
- Formulário de divulgação com seleção de localização no mapa ou preenchimento de coordenadas.
- Formulário para registrar interesse em novidades.
- Mensagens de carregamento, sucesso e erro, com opção de tentar novamente nas consultas.

A galeria da página inicial apresenta imagens de inspiração. Ela não representa eventos cadastrados ou confirmações de participação.

Confirmação de presença, venda de ingressos, autenticação, área privada para convidados e envio efetivo de e-mails ainda não estão disponíveis. A opção de visibilidade privada no formulário não substitui controle de acesso no servidor.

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

Esse servidor disponibiliza os arquivos estáticos e não implementa a API. Sem uma API configurada, a agenda e a página de detalhes informam a indisponibilidade dos dados; os formulários não simulam um cadastro bem-sucedido.

Para disponibilizar a aplicação com todas as integrações, configure a hospedagem ou um proxy para encaminhar as chamadas de `/api` ao backend correspondente.

<a id="api"></a>

## API

O arquivo [app.js](app.js) utiliza o prefixo absoluto `/api`. Os endpoints devem estar disponíveis na mesma origem do site, inclusive quando o frontend estiver hospedado em um subdiretório.

- **GET /api/events:** retorna um array de eventos públicos. A página de detalhes reutiliza essa listagem para localizar o evento pelo `id`.
- **POST /api/events:** recebe os campos do formulário e retorna o evento criado, incluindo `id` e `visibility`.
- **POST /api/subscriptions:** recebe um objeto com o campo `email` e retorna um objeto com o campo `message`.

Os eventos devem conter os campos `id`, `title`, `description`, `date`, `category`, `venue`, `address`, `lat`, `lng` e `visibility`. O formulário envia latitude e longitude como números e converte a data para uma string ISO.

O backend deve validar os dados e proteger eventos privados. A listagem pública não deve retornar informações restritas. O envio de notificações depende de uma integração adicional com um provedor de e-mail.

<a id="acessibilidade"></a>

## Acessibilidade

A interface inclui os seguintes recursos:

- Idioma português do Brasil, títulos de página descritivos e hierarquia de títulos sem saltos.
- Regiões semânticas e link para pular diretamente ao conteúdo principal.
- Links, botões e perguntas frequentes baseados em elementos nativos do HTML.
- Rótulos associados aos campos e instruções textuais para dados obrigatórios.
- Indicadores de foco em superfícies claras, escuras e coloridas.
- Alternativas aos mapas por meio da lista de eventos e dos campos de coordenadas.
- Textos alternativos nas imagens informativas e ícones decorativos ocultos para leitores de tela.
- Regiões de anúncio para carregamento, sucesso e erros, evitando mensagens duplicadas.
- Medidas relativas, redistribuição do layout, preferência por movimento reduzido e suporte a cores forçadas.

Os testes verificam contraste mínimo de 4,5:1 nos pares de texto e fundo definidos para a interface própria. Eles não certificam conformidade completa com as WCAG. A validação manual com teclado, leitor de tela, zoom de 200% e 400%, mapas e controles externos permanece necessária.

Este README usa um único título principal, níveis de títulos sequenciais, links com finalidade identificável e textos alternativos nas imagens. As capturas complementam as descrições; nenhuma instrução depende exclusivamente de cor ou de conteúdo visual. Os badges apresentam nomes das tecnologias sem informar versões.

<a id="verificacoes"></a>

## Verificações

Execute as verificações automatizadas de acessibilidade:

```bash
python3 tests/check_accessibility.py
```

O script verifica idioma, títulos, hierarquia, rótulos, referências ARIA, descrições de imagens, regiões de anúncio, cores de foco, contraste e uso de unidades relativas. Os testes não exigem dependências externas.

Para a avaliação manual, percorra as páginas com `Tab` e `Shift+Tab`, acione links e botões pelo teclado e use `Enter`, `Espaço` e `Esc` nas perguntas frequentes, conforme aplicável. Confira a leitura dos campos e das mensagens dinâmicas com um leitor de tela. Repita a navegação com zoom e com a API indisponível.

## Identidade visual e imagens

O tema adota fundo escuro, acentos rosa, menta e dourado, títulos em Anton, textos em Lexend, cartões com efeito de fita adesiva e fotografias em estilo Polaroid.

Os recursos necessários à interface estão em [assets](assets). Consulte a [documentação de origem e geração das imagens](docs/IMAGENS.md) para conhecer a procedência dos arquivos e os prompts utilizados. O arquivo local `design.html` serve como referência de design e não é necessário para executar o site.

<a id="equipe"></a>

## Equipe

- Antonio Edivan da Silva do Nascimento
- João Eliezyo
- Weverson de Oliveira Barros
- Antthony Matthews
