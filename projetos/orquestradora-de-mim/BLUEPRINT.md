# Orquestradora de Mim — Blueprint v0.1

**Data:** 2026-10-14 · **Estágio:** hipótese em formulação · [Estado do projeto](ESTADO.md)

> **Aviso:** isto organiza o pensamento e o mapa de riscos. **Não é aconselhamento jurídico.** A parte de direitos precisa de um advogado de propriedade intelectual no seu país (ver D1 no ESTADO).
> Marcações: **[verificado]** = encontrei em fontes na pesquisa de hoje (secundárias) · **[conhecimento]** = do meu conhecimento, conferir · **[julgamento]** = minha avaliação.

---

## 1. A ideia

Você é a **titular e diretora** de um portfólio de personas — versões suas em áreas diferentes — produzidas com IA, sob uma estrutura que garante que autoria, imagem, voz e obras são suas e que qualquer uso por terceiros é autorizado e pago.

**Hipótese testável**
> Se eu transformar meu rosto, minha voz e meu conhecimento em personas de IA, sob uma estrutura de direitos protegida, então consigo receita de várias frentes sem multiplicar meu tempo na mesma proporção.

**O que a refutaria** (definir números com você): custo de produção por peça maior que a receita; horas semanais acima do orçamento; custo jurídico/plataforma maior que o ganho; a persona-piloto não achar público em N semanas.

## 2. Arquitetura em 6 camadas

```
VOCÊ — titular, direção criativa, decisão final
 │
 ├─ 1. NÚCLEO (cofre)     fonte da verdade: rosto, voz, história, valores, estilo, provas de autoria
 ├─ 2. PERSONAS           cada uma com um "Persona Card" (§4)
 ├─ 3. ESTÚDIO            ferramentas que produzem texto, imagem, voz, vídeo, música, código
 ├─ 4. ORQUESTRAÇÃO       agentes movendo trabalho entre camadas — você aprova o que sai
 ├─ 5. DISTRIBUIÇÃO + $   canais, receitas, licenciamento
 └─ 6. ESCUDO DE DIREITOS contratos, marcas, registros, provas, monitoramento  ← atravessa todas
```

Regra de ouro: **nada sai da camada 3 para a 5 sem passar pela 6** (rótulo de IA, licença da ferramenta, prova de autoria).

## 3. Correções de expectativa (o que muda o jogo)

1. **"Ninguém pode usar nada meu" não existe como garantia absoluta.** O que existe: direitos que você *prova*, contratos que *obrigam*, marcas que *registram*, monitoramento que *detecta* e canais de *remoção/cobrança*. A blindagem é provar + contratar + vigiar + agir rápido.
2. **Obra 100% gerada por IA tende a ter proteção de direito autoral fraca ou nula.** Exige-se autoria humana em vários países (EUA, e em geral onde o autor deve ser pessoa). Partes humanas continuam protegíveis: letra, melodia/composição que você cria, roteiro, coreografia que você executa, direção, edição, seleção e arranjo, gravações reais da sua voz. **[verificado, fontes secundárias; um caso judicial citado não confirmei]**
   → Consequência: o que torna as personas defensáveis é **mais autoria humana documentada** (diário de autoria, §5) e **marca registrada + contrato**, não só copyright.
3. **Seu rosto e sua voz são protegidos por outra via** (direitos de personalidade/imagem, "right of publicity"), independente de copyright. Isso é seu ponto mais forte — e é onde a lei de IA está se mexendo: NO FAKES Act (EUA) e PL 2338 (Brasil) **ainda não são lei**; hoje vale lei existente + contrato + regras das plataformas. **[verificado]**
4. **Rótulo de "IA" é obrigação crescente.** UE: desde 2 ago 2026 para conteúdo sintético realista (inclui "deepfake" de si mesma). YouTube/Spotify têm declaração de IA; não declarar arrisca derrubada/desmonetização. **[verificado, fontes secundárias]**
5. **Termos de cada ferramenta decidem o que você pode vender.** Planos gratuitos de geradores frequentemente *não* dão direitos comerciais, e algumas ferramentas treinam com o que você sobe. Ver §6.1. **[conhecimento + verificado parcialmente]**
6. **"Pedacinhos das estratégias dos outros":** estratégia, formato e método são livres; **expressão** (roteiro, rosto, voz, estética idêntica) não. Misture padrões, não copie peças. Diferenciar cada persona também fortalece marca e registro.
7. **Personas em áreas reguladas** (investimentos, saúde, jurídico): dar recomendação individualizada pode ser atividade regulada (no Brasil, consultoria de investimentos é regulada pela CVM **[conhecimento]**). Manter caráter educativo, com aviso, ou ter a credencial. E não afirmar experiência/titulação que a persona não tem.

## 4. Persona Card (modelo para cada persona)

```
Nome / marca:            (checar disponibilidade antes — §5)
Promessa (1 frase):
Público e problema:
O que de MIM entra:      [ ] rosto  [ ] voz  [ ] história  [ ] conhecimento  [ ] nome
O que NÃO entra (linha vermelha):
Voz/tom e visual:        (distintos das outras personas)
Estratégias-fonte:       padrões de quem/o quê, o que é meu (sem copiar peças)
Autoria humana:          o que EU crio em cada peça (para proteger)
Ferramentas:             + termo comercial verificado de cada uma
Canais e rotulagem IA:
Receita:                 ads | parcerias | royalties | produto | assinatura | licenciamento | serviço
Risco regulatório:
Custo por peça / horas por semana:
Critério para matar ou pivotar:
Estado:                  ideia | piloto | no ar | pausada | encerrada
```

## 5. Escudo de direitos — checklist (ordem sugerida)

> Itens com *(país)* variam por jurisdição. Brasil citado como exemplo **[conhecimento]**; só vale se D1 for Brasil.

| # | Camada | O que fazer | Protege contra |
| --- | --- | --- | --- |
| 1 | **Estrutura** | Empresa (tipo e país: ver [ESTRUTURA-DA-EMPRESA](ESTRUTURA-DA-EMPRESA.md); forma individual/autônomo/MEI não separa pessoa e negócio). **Você, pessoa física, licencia nome/imagem/voz à empresa por contrato** (escopo, prazo, território, revogação, sem cessão total). Marcas e obras ficam na empresa. | Misturar patrimônio; perder controle sobre sua própria imagem; ficar sem quem cobre/licencie. |
| 2 | **Marcas** | Busca de anterioridade → registrar marca-guarda-chuva e nomes das personas nas classes certas, nos países-alvo *(país: no Brasil, INPI; internacional, sistema de Madri)*. | Outro registrar o nome da sua persona antes de você. |
| 3 | **Direito autoral** | Registrar obras com autoria humana relevante *(país: no Brasil o registro é facultativo mas útil como prova)*. Música: ISRC/ISWC, divisão de autoria, filiação a sociedade de arrecadação *(país: ECAD via associação)*. | Disputa de autoria; royalties não coletados. |
| 4 | **Diário de autoria** | Guardar com data: rascunhos, arquivos de projeto, stems, gravações brutas, prompts e versões (git/Drive com histórico). | Provar que há contribuição humana criativa. |
| 5 | **Contratos com terceiros** | Colaboradores, editores, marcas parceiras: cessão/licença escrita; cláusula **proibindo treinar IA ou criar réplica digital sua sem consentimento separado e pago**; prazos limitados, aprovação de cada uso, participação em receita. **Revisar contratos e termos de apps já assinados.** | Alguém clonar sua imagem/voz dentro de um contrato comum. |
| 6 | **Termos públicos** | Página "Licenciamento & uso" na sua marca: sem treino, sem clonagem, uso comercial só com licença escrita e preço. Sinais técnicos: Content Credentials (C2PA)/marca d'água, aviso de reserva de mineração de dados *(país: UE tem opt-out de TDM)*. | Dá base para notificação; fraco contra mal-intencionado, forte contra uso "inocente". |
| 7 | **Monitoramento e remoção** | Busca reversa de imagem/áudio periódica; usar ferramentas de detecção de semelhança das plataformas quando disponíveis *(verificar para o seu canal)*; modelos de notificação extrajudicial e denúncia de personificação; advogado de reserva para escalar. | Cópias, personificação, golpes. |
| 8 | **Segurança do cofre** | Material bruto de rosto/voz com autenticação forte (app/chave, não SMS ou voz), backup, não subir para ferramentas desconhecidas, **desligar treino com seus dados** onde houver opção. Dado biométrico é sensível *(país: LGPD/GDPR)*. | Vazamento do que alimenta o seu clone. |
| 9 | **Anti-golpe pessoal** | Com clone público de voz/rosto, golpes ficam mais prováveis: **palavra-segura com a família**, desativar autenticação por voz em bancos, MFA forte, avisar contatos de que existem versões "IA" oficiais e quais são. | Fraude contra você e sua família. |
| 10 | **Conformidade de publicação** | Declarar IA onde exigido; guardar prova do rótulo; ler as regras de IA de cada distribuidora de música e plataforma antes do lançamento. | Derrubada, multa, perda de canal. |

**Custo/ordem prática:** consulta com advogado de PI (uma vez, estrutura + contrato de licença eu→empresa + estratégia de marcas) vale mais que qualquer ferramenta. Itens 4, 8 e 9 você já pode começar sem advogado.

## 6. Ferramentas

### 6.1 Cinco perguntas antes de adotar qualquer ferramenta
1. **Direitos comerciais:** o *meu plano* permite vender/monetizar o que sai? Quem é dono do output?
2. **Dados:** a ferramenta treina com o que eu subo? Dá para desligar?
3. **Consentimento/verificação:** clonar voz/rosto exige prova de que sou eu? (Isso protege contra terceiros clonarem você.)
4. **Portabilidade:** consigo exportar tudo? Há marca d'água/C2PA? Quanto fico preso?
5. **Segurança e custo real:** o que acontece se a conta for invadida? Qual o custo por peça?

### 6.2 Agentes — OpenClaw, Hermes, Claude

| | O que é | Pontos fortes | Riscos / cuidado |
| --- | --- | --- | --- |
| **OpenClaw** | Agente pessoal de código aberto que roda na sua máquina e executa ações reais (shell, arquivos, rede, mensageria). Surgiu no fim de 2025 como Clawdbot → Moltbot. **[verificado]** | Muito poder e flexibilidade; comunidade grande. | Segurança: injeção de prompt, skills maliciosas na loja da comunidade, roubo do arquivo de configuração com todas as chaves, vulnerabilidades de execução remota, instâncias expostas na internet (relatos fev–jun 2026). Se usar: **isolado**, conta de serviço, permissões mínimas. **[verificado, fontes de fornecedores de segurança; severidade varia entre fontes]** |
| **Hermes Agent** (Nous Research) | Agente de código aberto (licença MIT) com memória persistente (arquivos `MEMORY.md`/`USER.md`) e skills em Markdown que ele mesmo cria e melhora; funciona com vários modelos e 20+ plataformas de mensagem. **[verificado, fontes de terceiros]** | Aprende rotinas repetidas; bom para o "loop" de produção/publicação depois de validado. | Mesmo trio de risco (dados privados + conteúdo não confiável + ações externas). Benchmarks citados (ex.: "40% mais rápido") não confirmei. |
| **Claude** | Sua camada de contexto e coordenação aqui; já conectado a Notion, Drive, Calendar, Gmail, Canva etc. nesta conta. | Menos autonomia por padrão, pede aprovação; bom para estratégia, roteiros, contratos-modelo para o advogado, estrutura do Notion, código. | Não é banco de dados: **o que importa vira registro externo** (este repositório / Notion). |
| **ChatGPT & afins** | Complemento. | — | Mesmas 5 perguntas do §6.1. |

**Recomendação [julgamento, não decisão]:** na Fase 1, **sem agente autônomo**. Fluxo manual guiado pelo Claude para descobrir o que realmente se repete. Na Fase 2, automatizar *só o que repetiu* — com agente em ambiente separado, contas dedicadas (nunca seu Gmail pessoal/banco/cofre), skills só de fonte revisada e **aprovação humana antes de publicar, enviar ou pagar**.

### 6.3 Categorias do Estúdio (candidatos [conhecimento] — confirmar termos e preços de hoje)
| Função | Exemplos a avaliar |
| --- | --- |
| Avatar de vídeo falante | HeyGen, Synthesia |
| Voz | ElevenLabs (tem marketplace de licenciamento de voz **[verificado]**) |
| Música | Suno, Udio — checar direitos comerciais do plano e regras da distribuidora |
| Vídeo generativo | Runway, Kling, Veo, Sora |
| Design | Canva, Figma, Adobe (já conectados nesta conta) |
| Código/automação | Claude Code, Zapier |

## 7. Qual persona primeiro? — comparação **[julgamento]**

| Persona | Custo de produzir | Velocidade até receita | Defensabilidade (autoria humana) | Risco regulatório / plataforma |
| --- | --- | --- | --- | --- |
| Criadora de conteúdo / educadora | baixo | média-alta | **alta** (roteiro e conhecimento são seus) | médio (áreas reguladas, rótulo de IA) |
| Programadora / designer (serviço ou produto) | baixo-médio | média | alta (código/design autorais) | baixo |
| Cantora | médio-alto | baixa | **média**: precisa de composição e vocal reais seus para proteger | **alto** (distribuidoras e plataformas olham música IA) |
| Dançarina / atriz / cineasta | **alto** | baixa | baixa se tudo for gerado; maior se houver performance real captada | **alto** (mais sensível a deepfake) |

**Sugestão:** piloto em **criadora de conteúdo/educadora** (usa o que você já sabe, é barata e a mais defensável) + **um experimento criativo pequeno** (ex.: uma música com vocal e letra reais seus e produção assistida). As outras entram quando o escudo (§5) e o processo estiverem rodando.

## 8. Fases (proposta — você decide)

| Fase | Foco | Pronto quando |
| --- | --- | --- |
| **0 Fundação** | D1–D5, linhas vermelhas, cofre, advogado, busca de marca, itens 4/8/9 do escudo | Condição de conclusão do ESTADO |
| **1 Piloto** | 1 persona + 1 experimento, produção manual guiada, rótulo de IA, métricas simples | N semanas de publicação com custo, horas e receita medidos |
| **2 Estúdio e automação** | Automatizar o que repetiu; agentes isolados; dashboard de personas, obras, licenças | Processo roda sem você em tudo, exceto aprovação |
| **3 Licenciamento e escala** | Licenciar voz/imagem a terceiros em termos seus; novas personas; marcas | Receita recorrente cobrindo custos e o seu tempo |

## 9. Riscos principais
1. Dispersão: várias personas diluem você, o público e a marca. 2. Autoria fraca em obras 100% IA. 3. Termos de ferramenta que tiram direitos comerciais. 4. Segurança de agentes com acesso amplo. 5. Roubo do material bruto e golpes com o clone. 6. Áreas reguladas e promessa de credencial que a persona não tem. 7. Mudança de regra de plataforma/lei (itens ainda em tramitação). 8. Dependência de uma só ferramenta.

## 10. O que seria um registro estruturado (quando você aprovar)
Notion (ou outro): bases **Personas · Ativos e direitos · Obras e registros · Contratos e licenças concedidas · Violações e remoções · Pipeline de conteúdo · Receitas**, ligadas entre si. Só criar depois de D2–D3.

## 11. Fontes (secundárias — conferir nas primárias)
- OpenClaw: [Malwarebytes](https://www.malwarebytes.com/blog/news/2026/02/openclaw-what-is-it-and-can-you-use-it-safely) · [TechRadar](https://www.techradar.com/pro/here-are-the-openclaw-security-risks-you-should-know-about) · [Acronis TRU](https://www.acronis.com/en/tru/posts/openclaw-agentic-ai-in-the-wild-architecture-adoption-and-emerging-security-risks/)
- Hermes Agent: [TrueFoundry](https://www.truefoundry.com/blog/what-is-hermes-agent) · [Inside Hermes Agent](https://mranand.substack.com/p/inside-hermes-agent-how-a-self-improving)
- NO FAKES Act: [Congress.gov H.R.8915](https://www.congress.gov/bill/119th-congress/house-bill/8915) · [Holland & Knight](https://www.hklaw.com/en/insights/publications/2026/06/senate-judiciary-committee-advances-legislation-to-protect-name)
- UE AI Act art. 50: [Ropes & Gray](https://www.ropesgray.com/en/insights/viewpoints/2026/08/102nfqm/you-talkin-to-me-operationalising-the-eu-ai-acts-transparency-obligations) · [CSA](https://labs.cloudsecurityalliance.org/research/csa-research-note-eu-ai-act-article-50-transparency-20260729/)
- PL 2338/2023: [Congresso Nacional](https://www.congressonacional.leg.br/web/atividade/materias/-/materia/157233)
- Música/IA e direito autoral: [Echonos](https://echonos.ai/blog/ai-generated-music-copyright) · [Chartlex](https://www.chartlex.com/blog/business/ai-music-rules-2026-disclosure-detection-rights) (blogs de mercado)
- Licenciamento de voz/imagem: [Variety — ElevenLabs/Stan Lee](https://variety.com/2026/biz/news/stan-lee-elevenlabs-licensed-voice-likeness-1236759225/) · [Avatise](https://avatise.ai/) (alegações da própria empresa)
- **Não consegui confirmar** (buscar de novo antes de depender): ferramentas de detecção de semelhança do YouTube, Loti, Vermillio, "cameos" do Sora, recurso "AI Credits" do Spotify (descrito como beta).
