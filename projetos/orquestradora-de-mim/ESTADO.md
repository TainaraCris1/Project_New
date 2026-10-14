# Orquestradora de Mim — Estado do projeto

> **Leia isto primeiro ao voltar.** Leitura de 2 minutos. Atualize no fim de cada sessão.
> Detalhes do modelo: [BLUEPRINT.md](BLUEPRINT.md)

**Última atualização:** 2026-10-14 (sessão 1)

## Cartão de retomada

| Campo | Estado |
| --- | --- |
| **Objetivo** | Ser a titular (CEO) de um portfólio de personas minhas geradas com IA (criadora de conteúdo, programadora, designer, cantora, dançarina/atriz…), com autoria, imagem, voz e obras protegidas e paga por qualquer uso. |
| **Estágio** | `PENSAMENTO → IDEIA → HIPÓTESE` (em formulação). **Nenhuma decisão tomada. Nenhum projeto ou tarefa aberto ainda.** |
| **Status** | Ideia capturada e organizada. Blueprint v0.1 escrito. Aguardando suas decisões (abaixo). |
| **Etapa atual** | Fase 0 — Fundação (ainda não iniciada; depende das decisões D1–D5). |
| **Último progresso** | Sessão 1: ideia capturada; estado atual de ferramentas e regras pesquisado; blueprint, matriz de personas, checklist de direitos e riscos escritos. |
| **Última decisão** | Nenhuma. |
| **Próxima ação** | Você responder D1–D5. Só depois disso eu proponho tarefas. |
| **Quem precisa agir** | **Você:** decisões, material bruto (rosto/voz), consulta com advogado. **Claude:** organizar, pesquisar, redigir contratos-modelo para o advogado revisar, montar Notion/pipeline se você autorizar. **Terceiros:** advogado de propriedade intelectual, contador, órgão de marcas. |
| **Prazo** | Não definido. |
| **Concluir a Fase 0 quando** | Jurisdição definida · persona-piloto escolhida · linhas vermelhas escritas · advogado consultado · busca de disponibilidade de marca feita · cofre de material criado com autenticação forte. |

## Decisões que dependem de você

| # | Decisão | Por que importa |
| --- | --- | --- |
| D1 | **Em que país você (e a empresa) está / vai operar, e onde está o público?** | Direito de imagem, autoria, marca e regras de IA mudam por país. Sem isso o escudo de direitos fica genérico. |
| D2 | **Qual persona é a piloto?** (recomendo 1 principal + 1 experimental, não 5 de uma vez) | Cada persona é um negócio inteiro; o gargalo é sua atenção e a coerência de marca, não a tecnologia. |
| D3 | **Linhas vermelhas:** o que de você pode virar IA (rosto? voz? nome?), em que usos, e o que nunca. | Define o contrato, as ferramentas aceitáveis e o que é licenciável a terceiros. |
| D4 | **As personas serão abertamente "IA"?** (recomendo sim) | Plataformas e a lei da UE já exigem rótulo em conteúdo sintético realista; esconder piora o risco jurídico e a confiança. |
| D5 | **Orçamento e horas por semana** que você quer dedicar. | Define o ritmo da Fase 1 e se começa só com Claude ou já com agentes. |

## Bloqueios
- **D1 (jurisdição)** bloqueia a parte jurídica específica.
- Nada técnico bloqueia a Fase 0.

## Dependências (digital + vida real) — preencher o que for seu
```
Persona-piloto no ar
  → precisa de material bruto limpo (fotos multiângulo, vídeo, voz em estúdio/ambiente silencioso)
    → onde estão os originais? [preencher: dispositivo / casa / nuvem]
    → onde vou gravar? [preencher: local, equipamento, luz]
      → depende da minha agenda e da minha localização [preencher]
  → precisa de contrato de licença de imagem/voz (eu → minha empresa)
    → precisa de advogado + empresa constituída
      → depende de D1 e de reunião presencial/online [preencher datas]
  → ferramentas de clone de voz/rosto costumam pedir verificação de identidade
    → documento + vídeo de verificação [onde está meu documento?]
```

## Onde estão as coisas
| Coisa | Onde | Status da informação |
| --- | --- | --- |
| Este plano | `projetos/orquestradora-de-mim/` neste repositório (branch da sessão) | registrada |
| Material bruto (rosto/voz) | [preencher] | a verificar |
| Contratos, marcas, registros | nada ainda | — |
| Notion / Drive / Calendar | conectores disponíveis para o Claude; **nada foi criado lá** | a verificar com você |

## Ferramentas — estado
| Camada | Em uso agora | Em avaliação |
| --- | --- | --- |
| Estratégia, roteiros, coordenação | Claude (esta sessão) | ChatGPT como complemento |
| Agentes autônomos | nenhum | OpenClaw, Hermes Agent — **só na Fase 2, isolados** (ver BLUEPRINT §6) |
| Voz, vídeo, música, imagem | nenhum | a escolher pelos 5 critérios do BLUEPRINT §6.1 |

## Estacionamento de ideias (NÃO são tarefas)
Ficam aqui até você decidir promovê-las.
- Licenciar sua voz/rosto a terceiros em marketplaces de licença (com preço, prazo e revogação).
- Persona só de voz (podcast/áudio) como piloto de menor risco e custo.
- Usar o app "Meu Mascote da Vida" (este repositório) como porta de captura do seu Núcleo (história, valores, estilo) — **decisão pendente**, é projeto separado.
- Marca-guarda-chuva única com as personas como "talentos" dela.

## Contexto externo que afeta este projeto (checado em 2026-10-14)
Tudo abaixo veio de fontes secundárias (escritórios, blogs); **confirmar na fonte primária antes de decidir**.
- **UE — AI Act, art. 50:** obrigação de rotular deepfakes/conteúdo sintético vale desde 2 ago 2026; marcação legível por máquina tem prazo adiado até 2 dez 2026 para geradores já no mercado.
- **EUA — NO FAKES Act:** projeto avançou no comitê do Senado em 18 jun 2026, **ainda não é lei**.
- **Brasil — PL 2338/2023 (marco da IA):** parado na Câmara, "aguardando parecer" (set 2026). **Ainda não é lei.**
- **Plataformas:** YouTube e Spotify têm regras/rotulagem de conteúdo sintético; música 100% IA sem autoria humana tem proteção de copyright fraca e risco de rejeição por distribuidoras.
- **OpenClaw:** histórico documentado de falhas de segurança (fev–jun 2026): injeção de prompt, skills maliciosas, roubo de credenciais. Detalhes no BLUEPRINT §6.2.

## Registro de sessões
| Data | O que aconteceu |
| --- | --- |
| 2026-10-14 | Ideia capturada em voz. Pesquisa de contexto. Criados ESTADO.md e BLUEPRINT.md. Nada enviado a serviços externos. |
