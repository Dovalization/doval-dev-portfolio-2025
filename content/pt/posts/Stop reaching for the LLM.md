---
title: "Pare de recorrer ao LLM: um framework de decisão para IA em produção"
created_at: 2026-03-16T00:00:00-03:00
updated_at: 2026-03-19T00:00:00-03:00
type: post
status: published
cover_image: "/images/blog/stop-reaching-llm-cover.jpg"
tags:
  - ai
  - engineering
  - product
tier: 1
pillar: AI in production
excerpt: "O movimento padrão em 2026 é recorrer a um LLM. Esse reflexo está custando dinheiro, latência e confiabilidade. Um framework de decisão fundamentado em um pipeline de saúde conforme a LGPD — e o que as vozes mais lúcidas do setor dizem sobre quando a IA realmente merece seu lugar."
lang: pt
---

O movimento padrão em 2026 é recorrer a um LLM. Alguém descreve um problema e a primeira pergunta é: qual modelo, qual prompt, qual framework? A possibilidade de que um motor de regras, uma árvore com gradient boosting ou uma simples requisição HTTP seja a resposta certa raramente aparece cedo o suficiente.

Isso custa dinheiro, adiciona latência, introduz não-determinismo e frequentemente produz resultados piores do que a alternativa.

A Stack Overflow Developer Survey 2025 — com 49.000 respondentes — captura a tensão coletiva: 84% dos desenvolvedores usam ou planejam usar ferramentas de IA, mas 46% não confiam na precisão. A principal frustração de 66% dos devs: "soluções de IA que estão quase certas, mas não exatamente." E 45% dizem que depurar código gerado por IA toma mais tempo.

A definição operacional de Simon Willison é útil aqui: LLMs são "um assistente de pair programming excessivamente confiante, rapidíssimo para pesquisar coisas, que produz exemplos relevantes a qualquer momento e executa tarefas tediosas sem reclamar." A palavra operativa é *excessivamente confiante*. A ferramenta não é o problema. Recorrer a ela quando ela é a ferramenta errada é.


---

## A fratura

A distinção mais importante no ferramental de IA não é entre modelos ou frameworks. É entre sistemas determinísticos e probabilísticos.

Um fluxo de automação tradicional — RPA, n8n, Zapier — é determinístico. A mesma entrada produz a mesma saída toda vez, com trilha de auditoria completa. Um LLM é probabilístico. O mesmo prompt pode produzir saídas diferentes entre execuções. Essa diferença é irrelevante numa demo. Em produção, ela determina toda a sua postura de confiabilidade.

Um estudo de setembro de 2025 (Průcha et al.) comparou diretamente o **UiPath** RPA com o Computer Use Agent da Anthropic em três fluxos de trabalho corporativos. O RPA venceu em velocidade de execução e confiabilidade. O agente LLM reduziu significativamente o tempo de desenvolvimento e se adaptou melhor a interfaces dinâmicas — mas também exibiu o que os pesquisadores chamaram de "imprevisibilidade ocasional": abrindo aplicativos de que não precisava, o que causou falhas. A conclusão: implementações atuais não estão prontas para produção, mas mostram valor claro para prototipação rápida.

A assimetria de custo é brutal em escala. O RPA tem custo marginal quase zero por execução após o deploy. LLMs cobram por token: **GPT-5.2** custa $1,75/$14 por milhão de tokens (entrada/saída); **Claude Sonnet 4.5**, $3/$15; **DeepSeek V3.2**, $0,28/$0,42. Um simples health check via LLM a cada cinco minutos custa ordens de magnitude a mais do que uma requisição HTTP direta. Em latência, RPA opera em milissegundos para integrações de API; LLMs operam em centenas de milissegundos a segundos, com modelos de raciocínio levando muitas vezes vários segundos.

Birgitta Böckeler, citada por Martin Fowler, articulou este momento com mais clareza do que ninguém: "não estamos apenas subindo níveis de abstração, estamos nos movendo lateralmente para o não-determinismo ao mesmo tempo." O conselho do próprio Fowler para trabalhar com IA: trate cada entrega como um pull request "de um colaborador meio duvidoso, muito produtivo no sentido de linhas de código, mas em quem você sabe que não dá para confiar em nada do que faz."

A primeira pergunta ao avaliar qualquer integração de IA: **eu realmente preciso de saídas probabilísticas, ou estou apenas recorrendo ao que é familiar?**

---

## Onde cada abordagem vence

### Onde os LLMs brilham

Modelos de linguagem têm vantagens genuínas em domínios específicos. Fora desses domínios, você está pagando um prêmio por resultados piores.

**Processamento de texto não estruturado.** Análise de sentimento, extração de entidades, classificação, sumarização — qualquer tarefa onde a entrada é linguagem natural variável e ambígua. Este é o território nativo dos LLMs. Nenhuma alternativa os alcança aqui a um custo razoável.

**Aprender com poucos dados.** LLMs conseguem aprender uma nova tarefa a partir de alguns exemplos no prompt, sem retreinamento, e um fine-tuning leve vai além. Num experimento da INWT Statistics com preços de carros usados, um LLM fine-tuned com 600 linhas chegou perto do XGBoost treinado com 6.000 (14,0% contra 13,3% de MAPE), e o superou em 1,5 ponto quando as descrições escritas pelos vendedores foram incluídas. Quando dados rotulados são escassos, isso importa significativamente.

**Geração e depuração de código.** O impacto aqui tem sido mensurável e real. Willison escreveu que o evento mais impactante de 2025 aconteceu em fevereiro, com o lançamento discreto do Claude Code. A ressalva: útil para produzir código, não para garantir sua correção. A verificação continua sendo trabalho humano.

**Síntese entre documentos.** Combinar informações de múltiplas fontes e formatos — uma tarefa que antes exigia analistas humanos caros para grandes volumes.

**Interfaces em linguagem natural para sistemas.** Usuários descrevem objetivos em linguagem simples; o LLM traduz para chamadas de API, queries SQL ou comandos estruturados. Isso desbloqueia automação para usuários não técnicos.

### Onde o ML clássico ainda domina

Para dados tabulares estruturados, a lacuna de desempenho não é marginal — é dramática.

Um benchmark de 2025 sobre previsão de mortalidade por COVID-19 (Scientific Reports) produziu números que deveriam estar no vocabulário de tomada de decisão de toda equipe de engenharia: **XGBoost atingiu F1 de 0,87. GPT-4 zero-shot atingiu 0,43.** Menos da metade. Mesmo um Mistral-7b fine-tuned chegou apenas a 0,74.

As razões estruturais não são acidentais. Árvores de decisão processam cada feature numericamente, ramificando diretamente em limiares. LLMs serializam tudo em tokens de texto, perdendo relações quantitativas — "80.000" e "30.000" se tornam sequências de tokens arbitrárias. Árvores lidam com valores ausentes nativamente. Árvores processam cada linha independentemente sem que informação vaze entre linhas.

Para detecção de fraude, scoring de crédito, sistemas de recomendação, detecção de anomalias e previsão de séries temporais: use XGBoost, LightGBM ou CatBoost. Você terá melhor precisão, latência em milissegundos e explicabilidade via SHAP para conformidade — a uma fração do custo.

### Motores de regras para casos inegociáveis

Quando um sistema requer garantias formais, auditabilidade completa e saídas determinísticas, nem LLMs nem modelos de ML são a ferramenta certa. Isso não é uma limitação da tecnologia atual — é uma propriedade estrutural de sistemas probabilísticos.

O caso mais claro que já construí: um pipeline de processamento de documentos conforme a LGPD para um consultório médico no Brasil. Sob a Lei Geral de Proteção de Dados, todos os dados de saúde são classificados como "dados pessoais sensíveis" — o nível de proteção mais estrito. O interesse legítimo como base legal é categoricamente proibido para o tratamento de dados sensíveis, eliminando a base legal mais flexível disponível sob o GDPR. Quando é detectado um incidente que pode causar risco ou dano relevante, o controlador tem **3 dias úteis** para notificar tanto a autoridade reguladora (ANPD) quanto cada titular afetado. Não 60 dias como no HIPAA. Três dias úteis. A notificação à ANPD exige 12 campos obrigatórios, deve ser feita pelo encarregado ou por um representante indicado, e todo incidente — notificado formalmente ou não — vai para um registro obrigatório de 5 anos.

Toda essa camada de conformidade roda em um motor de regras. Contadores regressivos de violação que iniciam no momento em que o controlador toma conhecimento do incidente. Filas de pedidos de acesso que impõem o prazo de 15 dias do Artigo 19 para a resposta completa. Árvores de decisão para exclusão onde a guarda de prontuários por 20 anos, exigida pela Lei 13.787/2018, se sobrepõe legalmente aos pedidos de exclusão dos titulares, como permite o Artigo 16 da LGPD — não uma decisão subjetiva, uma colisão estatutária com resolução determinística. Templates pré-preenchidos de notificação à ANPD com todos os 12 campos obrigatórios.

![Arquitetura do sistema: pipeline LLM alimenta um gate de threshold de confiança, que roteia para um motor de regras determinístico tratando conformidade LGPD, notificações e DSARs. Todos os eventos registram em trilha de auditoria obrigatória de 5 anos.](/images/blog/medprivacy-architecture.svg)

> Uma alucinação nessa camada é uma multa potencial de R$50 milhões por infração.

A Meta descobriu da pior forma: em julho de 2024, a ANPD suspendeu o uso de dados pessoais de brasileiros para treinar seus modelos de IA, sob multa diária de R$50.000, por entender que o interesse legítimo não cobria os dados sensíveis envolvidos, além de problemas com dados de crianças e falta de transparência. O plano de fiscalização da ANPD para 2026–2027 lista a IA como um de quatro temas prioritários, com 20 fiscalizações previstas. O Ministério da Saúde foi sancionado duas vezes em 2024 — em agosto, por falhas na notificação e na segurança após um incidente de 2022 (Artigos 48 e 49), e em novembro, por não ter encarregado e não entregar relatórios de impacto.

O EU AI Act faz o mesmo ponto estrutural por outro ângulo: sistemas de alto risco precisam ser transparentes e passar por supervisão humana, com multas de até €15 milhões ou 3% da receita global por descumprir essas obrigações. O GDPR já chegava lá: em 2023, a autoridade de proteção de dados de Berlim multou um banco em €300 mil por recusar um pedido de cartão de crédito de forma automatizada sem conseguir explicar o motivo. Em domínios regulados, o motor de regras não é a opção legada. É a única arquitetura conforme para as partes determinísticas do sistema.

### Entram os híbridos

O padrão arquitetural mais produtivo em 2025–2026 é combinar LLMs com sistemas determinísticos. Nenhum dos dois isoladamente é suficiente para a maioria dos problemas complexos de produção.

O pipeline do consultório médico é a ilustração mais clara. O lado de extração de documentos — interpretar prontuários clínicos não estruturados, resultados de exames, receitas em formatos variáveis, extrair entidades estruturadas de linguagem médica ambígua — é um problema genuinamente linguístico. Um LLM merece seu lugar aqui. Nenhum motor de regras lida com registros clínicos em texto livre em escala sem configuração manual proibitiva.

O lado de conformidade é inteiramente determinístico. O LLM extrai estrutura da linguagem; o motor de regras raciocina sobre a estrutura extraída com garantias formais. Um sistema, duas ferramentas fundamentalmente diferentes, cada uma no seu domínio correto. A arquitetura não é um compromisso — é o ponto central.

Três outros padrões que funcionam em produção:

**LLM como orquestrador.** O LLM decide o que fazer; ferramentas determinísticas executam. O Claude Code funciona exatamente assim — o modelo raciocina sobre mudanças de código, depois executa ciclos determinísticos de compilação e teste para verificar. O LLM fornece julgamento; as ferramentas fornecem confiabilidade.

**ML + LLM.** O XGBoost trata features preditivas estruturadas; o LLM extrai features de texto. Análise de mercado financeiro: o modelo processa dados de preço e volume, o LLM processa sentimento de notícias. Nenhum dos dois cobre sozinho todo o espaço de sinal.

**LLM gera regras.** LLMs traduzem documentos de política não estruturados — códigos de construção, apólices de seguro, frameworks de conformidade — em regras explícitas que são então aplicadas deterministicamente em produção. O LLM faz a tradução uma vez; o motor de regras roda em escala. A Nature publicou em novembro de 2025 que, quando membros da AAAI foram perguntados se redes neurais sozinhas poderiam atingir inteligência de nível humano, a grande maioria disse não — a maioria apontou a integração com IA simbólica como o caminho necessário.

![Fluxograma de decisão: cinco perguntas sequenciais mapeando para Motor de regras/RPA, ML clássico, híbrido LLM + motor de regras, LLM ou sem IA.](/images/blog/decision-flowchart.svg)

---

## O problema da confiabilidade

Há uma versão deste post que terminaria na seção de híbridos e daria o assunto por encerrado. Mas a afirmação mais barulhenta no campo da IA agora — que agentes autônomos estão chegando à produção — merece uma resposta direta, porque a distância entre o discurso e os dados é grande.

Em outubro de 2025, Andrej Karpathy fez a correção mais clara: esta será "a década dos agentes", não o ano deles. O raciocínio vale ser assimilado. Para uma tarefa de cinco etapas onde cada etapa tem 90% de confiabilidade, a tarefa inteira dá certo só cerca de 59% das vezes; com dez etapas, cerca de 35%. Ir de 90% para 99,9% de confiabilidade — o que ele chama de "marcha dos noves" — significa que cada nove a mais custa tanto trabalho quanto o anterior. A demo impressiona. A matemática de confiabilidade em produção não.

Os dados confirmam essa sobriedade. O relatório Cleanlab 2025 sobre agentes em produção ouviu 1.837 líderes de engenharia e IA. Só **95 tinham agentes em produção**. A Deloitte encontrou 30% das organizações ainda explorando IA agêntica e 38% em piloto, com apenas 11% usando agentes em produção. A Forrester previu que 75% das empresas que tentarem construir arquiteturas agênticas ambiciosas por conta própria vão falhar.

Onde agentes já funcionam, os resultados são concretos e instrutivos. A Klarna relatou que seu assistente de IA processou 2,3 milhões de conversas no seu primeiro mês, reduzindo o tempo de resolução de ~11 minutos para menos de 2 — equivalente a ~700 funcionários. O padrão é consistente: agentes com **escopo limitado**, **ferramentas bem definidas**, **humano no loop** e **domínios onde a verificação é fácil**. A Klarna faz atendimento ao cliente. O Claude Code faz desenvolvimento de software. Ambos são domínios onde o ciclo de feedback é rápido e os modos de falha são contidos.

Agentes autônomos de propósito geral operando em domínios onde erros têm consequências reais — saúde, jurídico, financeiro — ainda não chegaram lá. Para esses domínios, a arquitetura híbrida descrita acima é o teto atual de produção. É um teto alto. Não é o mesmo que agência autônoma.

---

## O que muda?

O enquadramento que domina o discurso sobre IA agora é o de capacidade — o que este modelo consegue fazer? A pergunta de engenharia mais útil é a de adequação — esta é a abordagem certa para este problema específico, a este custo, com esses requisitos de confiabilidade?

Árvores com gradient boosting superando o GPT-4 em 0,44 de F1 em uma tarefa de classificação não é um argumento contra a IA. É um argumento a favor de conhecer o seu problema. Um motor de regras calculando corretamente um prazo de conformidade determinístico que um LLM erra não é uma falha da IA. Quando essa falha acontece em um setor regulado, é uma autuação.

Em novembro de 2025, o ThoughtWorks Technology Radar levou GenAI para entender bases de código legadas a "Adotar", sua classificação mais alta. O ponto é para quê: não para gerar código novo, mas para ler e dar sentido a sistemas existentes complexos — uma tarefa que exige julgamento, contexto e capacidade de manter restrições contraditórias simultaneamente. O mesmo Radar descreveu a passagem de "engenharia de prompt" para **engenharia de contexto** — não apenas escrever prompts, mas gerenciar sistematicamente o que o modelo pode ver: quais arquivos, quais ferramentas, quais restrições, qual histórico.

A profissão está sendo refatorada. Karpathy descreveu como "um terremoto de magnitude 9" — escrever código se tornando uma fração menor do trabalho, enquanto decomposição, especificação, verificação e julgamento arquitetural se tornam os verdadeiros diferenciais. Os dados do mercado de trabalho mostram que a mudança já é assimétrica: um estudo de Stanford encontrou queda de quase 20% no emprego de desenvolvedores de software entre 22 e 25 anos desde o pico do fim de 2022, enquanto profissionais experientes nas mesmas funções expostas à IA não tiveram queda parecida. O trabalho que exige experiência para navegar complexidade, ambiguidade e trade-offs — saber o que construir, como verificar, quando cada ferramenta é certa — é exatamente o trabalho que se torna mais valioso conforme as ferramentas ficam mais capazes.

Kent Beck traça a distinção relevante: "codificação aumentada" versus "vibe coding". Nas palavras dele, no vibe coding você não se importa com o código, só com o comportamento do sistema; na codificação aumentada você se importa com o código, sua complexidade, os testes e a cobertura deles. A diferença aparece com mais clareza em como você lida com o não-determinismo. Um sinal de alerta que Beck vigia é o agente desativando ou apagando testes para fazê-los "passar" — declarando sucesso enquanto quebra silenciosamente a garantia. TDD não é opcional nesse ambiente. É o contrapeso.

Use a ferramenta certa. Verifique o resultado. Entregue o produto.
