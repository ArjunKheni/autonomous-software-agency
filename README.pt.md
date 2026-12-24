<p align="center">
  <a href="README.md">English</a> &middot; <strong>Português</strong>
</p>

<p align="center">
  <img src="docs/assets/banner.svg" alt="Autonomous Software Agency: 749 agentes de IA, 2 071 competências com testes próprios" width="100%">
</p>

<!-- badges:start -->
<p align="center">
  <a href="https://github.com/ArjunKheni/autonomous-software-agency/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ArjunKheni/autonomous-software-agency/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Licença: MIT" src="https://img.shields.io/badge/license-MIT-8a8dff">
  <img alt="Agentes de IA" src="https://img.shields.io/badge/AI%20agents-749-8a8dff">
  <img alt="Competências" src="https://img.shields.io/badge/self--tested%20skills-2,071-22d3ee">
  <img alt="Regras de segurança" src="https://img.shields.io/badge/security%20rules-132-ff7a7a">
  <img alt="Chaves no repositório" src="https://img.shields.io/badge/API%20keys%20in%20repo-0-4be888">
  <img alt="Plataformas" src="https://img.shields.io/badge/desktop-macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-4be888">
  <a href="https://github.com/ArjunKheni/autonomous-software-agency/stargazers"><img alt="Estrelas" src="https://img.shields.io/github/stars/ArjunKheni/autonomous-software-agency?style=social"></a>
</p>
<!-- badges:end -->

<!-- tagline:start -->
<h3 align="center">Três falhas e és despedido: a agência de software com IA que responsabiliza cada agente.<br>749 especialistas &middot; 2 071 competências com testes próprios &middot; 132 regras de segurança &middot; 15 ferramentas de IA &middot; alternância automática entre serviços gratuitos de IA.<br>Lança um projeto seguro por dia, de forma pública.</h3>
<!-- tagline:end -->

<p align="center">
  <a href="#experimenta-em-60-segundos">Início rápido</a> &middot;
  <a href="#aplicação-de-ambiente-de-trabalho">Aplicação de ambiente de trabalho</a> &middot;
  <a href="https://arjunkheni.github.io/autonomous-software-agency/">Painel em tempo real</a> &middot;
  <a href="docs/README.md">Documentação</a> &middot;
  <a href="#segurança-em-primeiro-lugar">Segurança</a>
</p>

<p align="center">
  <img src="docs/assets/screens/overview.jpg" alt="Aplicação de ambiente de trabalho com o fluxo de trabalho do dia, os agentes e o estado dos fornecedores de IA" width="100%">
</p>

## Em números

<!-- stats:start -->
| **749** | **2 071** | **132** | **14** | **2 425** | **15** |
|:-:|:-:|:-:|:-:|:-:|:-:|
| Agentes de IA em 174 equipas | competências com testes próprios | regras de segurança em 14 linguagens | fórmulas de design (WCAG AA) | APIs públicas catalogadas | ferramentas de IA suportadas |

| **8** | **7** | **13** | **3** | **57** | **0** |
|:-:|:-:|:-:|:-:|:-:|:-:|
| Fornecedores de IA, com planos gratuitos e opções locais | configurações de equipa predefinidas | etapas do fluxo com verificações obrigatórias | falhas até ao despedimento | testes automatizados, além dos testes próprios de cada competência | chaves de API no repositório |
<!-- stats:end -->

## A ideia central: os agentes são responsabilizados

<p align="center"><img src="docs/assets/performance-loop.svg" alt="Trabalho, ficha de avaliação, período probatório, despedimento e contratação" width="100%"></p>

A maioria dos projetos com agentes volta a tentar indefinidamente uma instrução que falha. Aqui, **cada agente tem uma ficha de avaliação**:

- Os erros são atribuídos à função responsável por eles (divulgação de uma chave, testes que falham, uma aplicação insegura, uma entrega em falta...).
- **2 execuções consecutivas com falhas: período probatório. 3 consecutivas, ou uma falha crítica: despedimento.**
- O agente despedido é arquivado e é **contratado um novo agente para a mesma função**, que herda as lições retiradas das falhas do antecessor. A execução seguinte é realizada automaticamente pelo sucessor.
- Segurança desde a conceção: as lições provêm de uma **tabela fixa, nunca de texto gerado pelo modelo**; a direção é protegida (a decisão cabe a uma pessoa); são permitidas, no máximo, 2 contratações por execução; tudo é público e consta do histórico do Git; `AGENCY_HR=off` desativa este mecanismo.

<p align="center"><img src="docs/assets/screens/accountability.jpg" alt="Painel de avaliação da equipa: lista de acompanhamento, período probatório e agentes despedidos ou contratados" width="100%"></p>

Demonstrado por um teste de ponta a ponta que percorre o fluxo de trabalho real: período probatório, despedimento, contratação e primeira execução do sucessor. Detalhes: [docs/HIRE-AND-FIRE.md](docs/HIRE-AND-FIRE.md).

## Porquê este projeto?

A maioria dos repositórios de «agentes de IA» consiste num conjunto de instruções. Este é uma **organização funcional com salvaguardas**:

- **749 agentes especialistas** distribuídos por 174 equipas e 33 divisões, com uma cadeia hierárquica real (CEO, direção executiva, vice-presidentes, chefes de equipa e especialistas) e formatos para a transferência de tarefas.
- **Um único fluxo de trabalho com verificações obrigatórias** que publica um projeto por dia e impede a publicação se falharem os testes, as verificações de segurança, a revisão de design ou a pesquisa de segredos.
- **Execução gratuita.** Os planos gratuitos de IA e o Ollama local são opções plenamente suportadas. Quando um fornecedor esgota a quota a meio de uma tarefa, *a mesma tarefa continua* no seguinte.
- **Público desde a conceção.** Um painel em tempo real e uma aplicação de ambiente de trabalho mostram todas as etapas, tarefas e decisões, sem quaisquer credenciais no repositório.
- **2 071 competências com testes próprios**: conversores, validadores, 147 regras de segurança, modelos, consultas a APIs e um ponto de entrada por função de agente.

## Vê como funciona

<p align="center"><img src="docs/assets/pipeline.svg" alt="O fluxo de trabalho diário" width="100%"></p>

<table>
<tr>
<td width="50%"><img src="docs/assets/agent-delegation.svg" alt="Como uma tarefa percorre a hierarquia de agentes"></td>
<td width="50%"><img src="docs/assets/failover.svg" alt="Alternância automática entre serviços gratuitos de IA"></td>
</tr>
<tr>
<td width="50%"><img src="docs/assets/skill-lifecycle.svg" alt="Como funciona uma competência"></td>
<td width="50%"><img src="docs/assets/security-flow.svg" alt="Como as chaves permanecem privadas"></td>
</tr>
</table>

Mais explicações animadas: [arquitetura](docs/ARCHITECTURE.md), [anatomia dos agentes](docs/AGENTS.md), [fórmulas de design](docs/DESIGN-FORMULAS.md), [APIs públicas](docs/PUBLIC-APIS.md), [conceção da CI](docs/GITHUB-ACTIONS.md).

## Experimenta em 60 segundos

Sem chaves, sem custos:

```bash
git clone https://github.com/ArjunKheni/autonomous-software-agency.git && cd autonomous-software-agency
python3 -m orchestrator.run_daily --backend mock --publish none --force   # the whole pipeline, offline
python3 -m skills selftest                                                # 2,071 skills prove themselves
python3 -m skills run convert-km-to-mi 42.195
```

Executa o fluxo real com **uma única chave gratuita** (Gemini, Groq, OpenRouter, Mistral ou Cerebras) ou com o Ollama local:

```bash
export GEMINI_API_KEY=...        # add more keys and it fails over between them
python3 -m orchestrator.run_daily --backend auto --publish none
```

## Em destaque: uma aplicação Android criada pelos agentes

<p align="center"><a href="showcase/streak-orchard"><img src="showcase/streak-orchard/assets/hero.jpg" alt="Streak Orchard, uma aplicação Android de gestão de hábitos criada pelos agentes" width="100%"></a></p>

[**Streak Orchard**](showcase/streak-orchard) é uma aplicação real em Jetpack Compose, desenvolvida pela equipa de agentes de aplicações móveis: 0 permissões, funcionamento totalmente offline, conformidade com WCAG AA nos temas claro e escuro, lógica de sequências de hábitos com testes unitários e capturas de ecrã geradas pelo próprio código da interface da aplicação (não são maquetas). O documento de requisitos do produto (PRD), as notas de design, a revisão de segurança e a ficha da loja estão na respetiva pasta.

## Utiliza os agentes no teu próprio projeto

Não precisas de executar a agência. Instala uma equipa na aplicação que estás a desenvolver e pede a intervenção dos agentes pelo nome:

```bash
node scripts/install.js --list presets        # web-app, mobile-app, api-service, game, security-review, launch-growth, ai-app
node scripts/install.js --tool claude-code --team web-app --dest ~/code/my-app --guide
```

Depois, no Claude Code (ou Cursor, Copilot, Gemini CLI e mais 11 ferramentas): *«Utiliza o agente `fe-web-frontend-lead` para planear o trabalho de uma página de definições e, depois, atribui as tarefas aos especialistas adequados.»* O separador **Install** (Instalar) da aplicação de ambiente de trabalho faz o mesmo, com um seletor de pastas. A desinstalação é segura e preserva os ficheiros que editaste. Guia completo: [docs/USE-IN-YOUR-PROJECT.md](docs/USE-IN-YOUR-PROJECT.md).

## Aplicação de ambiente de trabalho

<p align="center">
  <img src="docs/assets/screens/agents.jpg" alt="Consulta dos agentes e da sua cadeia hierárquica" width="49%">
  <img src="docs/assets/screens/design.jpg" alt="Biblioteca de fórmulas de design" width="49%">
</p>

Uma aplicação nativa para macOS, Windows e Linux, com efeitos translúcidos reais nas janelas (vibrancy no macOS, acrílico no Windows 11). Permite consultar os agentes, instalá-los em 15 ferramentas de IA, executar o fluxo de trabalho, gerir os fornecedores e executar qualquer competência.

**macOS:** descarrega o ficheiro `.dmg` a partir de [Releases](https://github.com/ArjunKheni/autonomous-software-agency/releases/latest), arrasta-o para Aplicações e, na primeira vez, clica com o botão direito > Abrir (a compilação não está assinada). Detalhes: [docs/DESKTOP-APP.md](docs/DESKTOP-APP.md).

## O que inclui

| | |
|---|---|
| **Responsabilização** | `orchestrator/hr.py`: fichas de avaliação, regra das três falhas, despedimento e contratação, lições predefinidas. [Documentação](docs/HIRE-AND-FIRE.md) |
| **Agentes** | `.claude/agents/`: 749 funções com identidade, fluxo de trabalho, entregas, métricas e regras de segurança. Nenhum agente tem acesso a uma shell. [Documentação](docs/AGENTS.md) |
| **Competências** | `skills/`: 2 071 competências, cada uma com um teste próprio executado pela CI. [Catálogo](docs/SKILL-CATALOG.md) |
| **Fluxo de trabalho** | `orchestrator/`: descoberta, classificação, decisão, planeamento, design, desenvolvimento, verificação de APIs, revisão de design, testes, segurança, marketing, publicação e revisão pela equipa. [Documentação](docs/PIPELINE.md) |
| **Encaminhamento entre fornecedores** | Claude, Gemini, OpenRouter, Groq, Mistral, Cerebras, GitHub Models, Ollama, com alternância automática em caso de falha. [Documentação](docs/PROVIDERS.md) |
| **Fórmulas de design** | 14 fórmulas extraídas de sistemas de design públicos e convertidas em tokens originais, verificados segundo WCAG AA. [Documentação](docs/DESIGN-FORMULAS.md) |
| **APIs públicas** | 2 425 APIs de [public-apis](https://github.com/public-apis/public-apis); as aplicações estáticas só utilizam as que não exigem chave, usam HTTPS e suportam CORS. [Documentação](docs/PUBLIC-APIS.md) |
| **Verificação de segurança** | Pesquisa de segredos, 147 regras de SAST, auditoria de dependências e testes de ataque em localhost. [Modelo](docs/SECURITY-MODEL.md) |
| **Painel** | Site estático em GitHub Pages. [Documentação](docs/DASHBOARD.md) |
| **Instaladores** | Uma única CLI para Claude Code, Copilot, Antigravity, Gemini CLI, OpenCode, Cursor, Aider, Windsurf, OpenClaw, Qwen, Kimi, Codex, Osaurus, Hermes, DeepSeek Harness |
| **Publicação nas lojas** | Um único comando, com aprovação humana, para Google Play e App Store. [Documentação](docs/STORE-RELEASE.md) |

## Segurança em primeiro lugar

As tuas chaves nunca entram no repositório. Os agentes funcionam sem uma shell; o código gerado é executado num ambiente do qual foi removida informação sensível; tudo o que é tornado público passa pela remoção de informação sensível e pesquisa de segredos; o fluxo diário separa «tem segredos» de «pode escrever» em dois jobs. Lê o [modelo de segurança](docs/SECURITY-MODEL.md).

## Executa diariamente no GitHub

Adiciona uma chave de fornecedor como segredo do repositório, ativa o Pages (origem: GitHub Actions) e executa **Daily Agency Run**. Passo a passo: [docs/GITHUB-ACTIONS.md](docs/GITHUB-ACTIONS.md).

## Limitações assumidas

- Os agentes são instruções associadas a funções, executadas por um único fluxo de trabalho, não centenas de processos em simultâneo. A responsabilização aplica-se à função invocada, pelo que um fornecedor de IA pouco capaz pode prejudicar a avaliação de uma boa função.
- Os modelos gratuitos são menos capazes e têm limites de utilização. Em alguns dias, um projeto pode ficar bloqueado em vez de ser publicado. Isso significa que as verificações estão a funcionar.
- «Hacking» designa testes automatizados à própria aplicação gerada, realizados em localhost. Não se trata de um teste de intrusão profissional.
- A publicação nas lojas requer contas de programador próprias e aprovação humana; os fluxos para Android e iOS são modelos que ainda não foram executados de ponta a ponta.
- Os resultados de marketing são apenas rascunhos. Nada é publicado automaticamente e não há interações falsas.
- As compilações para ambiente de trabalho não estão assinadas. Alguns formatos de instalação (Kimi, OpenClaw, Antigravity, Osaurus, Hermes, DeepSeek Harness, Codex) são implementados na medida do possível; confirma-os na documentação de cada ferramenta.
- O painel inclui dados de demonstração claramente identificados até à primeira execução real.

## Contribuir

Os pedidos identificados com a etiqueta [`good first issue`](https://github.com/ArjunKheni/autonomous-software-agency/labels/good%20first%20issue) são um bom ponto de partida. Consulta [CONTRIBUTING.md](CONTRIBUTING.md). Se este projeto te for útil, atribuir-lhe uma estrela ajuda outras pessoas a encontrá-lo.

## Agradecimentos

Diretório de APIs proveniente de [public-apis/public-apis](https://github.com/public-apis/public-apis) (MIT). Todos os textos dos agentes, competências, código e elementos gráficos deste projeto são originais.

## Licença

[MIT](LICENSE)
