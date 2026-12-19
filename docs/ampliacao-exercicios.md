# Pesquisa para ampliar a base de exercícios

Este documento registra a pesquisa de fontes públicas semelhantes ao RepDB,
feita para expandir o catálogo do Personal Pocket. A base atual tem **708
exercícios do RepDB** e **27 extras** do app, totalizando **735**.

O ponto crítico, repetido em quase todas as fontes, é que **os dados e a mídia
quase nunca compartilham a mesma licença**. Nomes, músculos e instruções podem
ser livres enquanto fotos, GIFs ou vídeos pertencem a terceiros.

## Base atual

| Fonte | Quantidade | Observação |
| --- | ---: | --- |
| RepDB free (`src/data/exercises/repdb.generated.json`) | 708 | JSON, ilustrações WebP 512 px, instruções EN/DE/ES traduzidas no app |
| Extras do Personal Pocket (`lastro-extras.ts`) | 27 | Movimentos sem equivalente claro no RepDB free |
| **Total** | **735** | |

O RepDB free permite uso comercial dentro do app com atribuição visível
(`Exercise data by RepDB (repdb.co)`). A licença impede republicar o conjunto
como dataset e usar as imagens para treinar ou derivar modelos generativos.

## Critério usado na pesquisa

Uma fonte só entra como candidata se atender a estes pontos:

1. Arquivos JSON ou equivalente baixável, sem depender de API paga no runtime.
2. Metadados úteis para o app: nome, músculos, equipamento, nível e passos.
3. Licença clara para uso no produto publicado.
4. Mídia com origem e permissão identificáveis, ou ausência explícita de mídia.
5. Sobreposição parcial com o RepDB, para gerar exercícios novos de fato.

## Fontes recomendadas

| Fonte | Tamanho | Texto | Mídia | Uso no app |
| --- | ---: | --- | --- | --- |
| [gugeldev/exercicios-bd-ptbr](https://github.com/gugeldev/exercicios-bd-ptbr) | ~870 | PT-BR, CC0 | Sem imagens no repositório | Melhor fonte para nomes e instruções em português |
| [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) | 876 | EN, Unlicense | 2 fotos JPG por exercício, origem duvidosa | Usar só o JSON; evitar as fotos |
| [movekit-dev/exercise-database](https://github.com/movekit-dev/exercise-database) | 697 | PT-BR completo, CC BY 4.0 | Vídeos 3D com marca d'água, só para avaliação | Ótimo para metadados; mídia limpa é paga |
| [laurentwu/open-exercises-dataset](https://github.com/laurentwu/open-exercises-dataset) | 1.157 | EN / zh-Hans, CC BY 4.0 | GIF + WebP animado | Candidato forte para demo animada, depois de checar visual e origem |
| [wger](https://github.com/wger-project/wger) | ~979 | Várias línguas | Algumas fotos e vídeos | Dá para usar, mas cada item tem licença própria (muitas CC BY-SA) |
| [bryllim/workout-guide](https://github.com/bryllim/workout-guide) | 302 | EN | 3 frames SVG por exercício | Bom para ilustração; arte CC BY-SA 4.0 |
| [everkinetic/data](https://github.com/everkinetic/data) | 289 | EN | PNG/SVG | Ilustrações com crédito e share-alike |

### Notas por fonte

**exercicios-bd-ptbr.** Tradução em português do free-exercise-db. A licença
CC0 cobre só o JSON. O próprio README avisa que as imagens referenciadas não
estão no repositório por questão de direitos autorais.

**free-exercise-db.** Dados em domínio público, derivados de
[wrkout/exercises.json](https://github.com/wrkout/exercises.json). O
mantenedor declara que não sabe a origem das imagens. O projeto original
também desaconselha o uso comercial dessas fotos.

**MoveKit.** Os metadados e o pacote `pt-BR` (nomes, aliases, músculos,
equipamentos e resumo) saem em CC BY 4.0, com crédito. Os MP4 em
`previews.movekit.com` são só para desenvolvimento. Passo a passo de coaching
e vídeos limpos ficam no pacote pago.

**Open Exercises Dataset (Laurent Wu).** JSON com passos, dicas, padrão de
movimento e animação GIF/WebP. A licença publicada é CC BY 4.0 para dados e
animações. Como o repositório é novo, vale inspecionar amostras visuais e a
origem da mídia antes de publicar no app.

**wger e exercemus.** O código do wger é AGPL-3.0; os exercícios seguem
licença por item, em geral CC BY-SA. [exercemus/exercises](https://github.com/exercemus/exercises)
agrega wger e exercises.json e exige respeitar a licença de cada registro.

**workout-guide e Everkinetic.** Boas opções de ilustração com licença
identificável. CC BY-SA pede crédito, link da licença, marcação de alterações
e share-alike da arte adaptada. O estilo é desenho, diferente das poses do
RepDB.

## Fontes a evitar neste momento

| Fonte | Motivo |
| --- | --- |
| [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) | Metadados em MIT; GIFs e miniaturas são © Gym visual. O repositório não licencia a mídia. |
| [JahelCuadrado/ExerciseGymGifsDB](https://github.com/JahelCuadrado/ExerciseGymGifsDB) | Camada de GIFs de terceiros; o próprio README diz que as animações pertencem aos autores. |
| [mohamedatef90/exercise-library](https://github.com/mohamedatef90/exercise-library) | GIFs com licença MIT genérica, sem prova de origem da mídia. |
| [omercotkd/exercises-gifs](https://github.com/omercotkd/exercises-gifs) | Backup de GIFs de dataset Kaggle; o autor declara não deter os direitos. |
| ExerciseDB / AscendAPI (tier grátis) | API, não arquivo para empacotar. Uso comercial pede plano pago. Houve DMCA em cópias do ExerciseDB. |
| [Cawlumm/open-exercise-db](https://github.com/Cawlumm/open-exercise-db) | Declara CC0, mas importou imagens do free-exercise-db. O problema das fotos continua. |

Clones e forks de ExerciseDB entram na mesma restrição: um aviso de copyright
no repositório original alcança cópias da mesma mídia.

## Comparativo de licença

Levantamento cruzado com o guia
[Free exercise datasets and what their licences allow](https://setskit.com/guides/free-exercise-datasets-licences)
(atualizado em 13 dez 2026) e com os READMEs oficiais.

| Dataset | Dados | Mídia | Atribuição |
| --- | --- | --- | --- |
| RepDB free | Uso em app, sem redistribuir dataset | Stills 512 px inclusos | Link visível para repdb.co |
| free-exercise-db | Unlicense | Fotos de origem desconhecida | Não exigida nos dados |
| exercicios-bd-ptbr | CC0 | Sem imagens | Não exigida |
| MoveKit metadata | CC BY 4.0 | Preview com marca d'água, fora da licença aberta | Crédito MoveKit |
| Open Exercises Dataset | CC BY 4.0 | GIF/WebP sob a mesma licença declarada | Crédito + links do repo e da licença |
| wger | CC por item | Foto/vídeo por item | Autor e licença de cada entrada |
| workout-guide | MIT no código | SVG CC BY-SA 4.0 | Crédito, licença e alterações |
| Everkinetic | CC BY-SA 4.0 | PNG/SVG CC BY-SA 4.0 | Crédito e share-alike |
| exercises-dataset (hasaneyldrm) | MIT no texto | © Gym visual | Termos da Gym visual |

## Recomendação de ampliação

Para expandir o catálogo sem trocar o visual do RepDB:

1. Cruzar **free-exercise-db** com a tradução **exercicios-bd-ptbr** e
   importar só o que ainda não existe na base.
2. Manter as ilustrações do RepDB nos exercícios já cobertos, ou casar os
   novos com **workout-guide / Everkinetic**.
3. Avaliar o **Open Exercises Dataset** só depois de revisar amostras, se a
   meta for GIF de verdade.
4. Usar **MoveKit** como vocabulário PT-BR e cruzamento de IDs, sem publicar
   os previews com marca d'água.

O ganho líquido será menor que a soma bruta das fontes, porque muitos
movimentos clássicos de academia já estão no RepDB. O próximo passo técnico é
cruzar nomes e aliases e medir quantos exercícios novos entram de fato.

## Referências

- Pesquisa interna em 19 dez 2026.
- RepDB: https://github.com/RepDB/exercise-dataset
- free-exercise-db: https://github.com/yuhonas/free-exercise-db
- exercicios-bd-ptbr: https://github.com/gugeldev/exercicios-bd-ptbr
- MoveKit: https://github.com/movekit-dev/exercise-database
- Open Exercises Dataset: https://github.com/laurentwu/open-exercises-dataset
- wger: https://github.com/wger-project/wger
- workout-guide: https://github.com/bryllim/workout-guide
- Everkinetic: https://github.com/everkinetic/data
- Guia de licenças: https://setskit.com/guides/free-exercise-datasets-licences
