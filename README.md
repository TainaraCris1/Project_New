# Meu Mascote da Vida

Um jogo para o navegador (celular e computador). Tudo começa com uma **chama**. Conforme você conta a sua história, ela vira o seu **avatar**: você em forma de mascote, um espelho do que você sabe, lembra e quer fazer.

## Como abrir

- **No computador:** dê dois cliques no arquivo `index.html`.
- **Na internet (para usar no celular):** publique esta pasta em qualquer hospedagem de site estático (Vercel, GitHub Pages, Netlify). Depois, no celular, use o menu do navegador → "Adicionar à tela inicial". Ele passa a funcionar como um app, até sem internet.

Não precisa instalar nada nem saber programar para usar.

## Como o jogo funciona

| O que | Como funciona |
| --- | --- |
| **Fases** | Chama → Criança → Adolescente → Adulto → Sabedoria. O avatar só evolui quando você responde as perguntas **essenciais** de cada capítulo (Despertar, Infância, Juventude, Maturidade). |
| **Perguntas** (aba Jornada) | Estudos (fundamental, médio, superior, pós), idiomas e nível, onde nasceu, onde cresceu, primeiro trabalho, o que faz hoje, objetivos… |
| **Não sei / Não lembro** | São respostas honestas e ficam registradas no Espelho para você revisitar. Mas **não** fazem o avatar evoluir. |
| **Selos e acessórios** | Cada conquista dá um selo, e alguns aparecem no avatar: mochila (fundamental), óculos (médio), capelo (superior), estrelas (pós), globo (2+ idiomas), gravata (trabalho), medalha (10 anos contados) e coração (raízes). |
| **Linha do tempo** (aba Anos) | Cada ano da sua vida, do nascimento até 10 anos no futuro. Conte o que lembra ou o que espera, ou marque "não lembro deste ano". |
| **Pensamentos** | Toque no avatar: ele mostra o que você pediu para ele lembrar (os atrasados e de hoje primeiro). "Esvaziar a cabeça" guarda qualquer coisa com ele, com data opcional. |
| **Espelho** | O que você sabe, não sabe, lembra e não lembra, com habilidades (estudos, idiomas, memória da vida, autoconhecimento, cabeça leve) e os selos. |

## Seus dados

- Ficam **só no seu aparelho** (no próprio navegador). Nada é enviado para a internet.
- Se você limpar os dados do navegador, eles somem. Por isso, na aba **Perfil**, use **Baixar backup** de vez em quando. O mesmo arquivo `.json` restaura tudo em outro aparelho.

## Arquivos

```
index.html            a página
css/style.css         aparência
js/journey.js         perguntas, capítulos, selos e habilidades (as regras do jogo)
js/store.js           salvar e carregar os dados, backup
js/mascot.js          o desenho do avatar (SVG)
js/app.js             as telas e os botões
sw.js                 faz funcionar sem internet
manifest.webmanifest  permite instalar no celular
```

Para mudar as perguntas, os selos ou os nomes das fases, edite `js/journey.js`.
