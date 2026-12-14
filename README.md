# Desafio 30 Dias · apresentação do aplicativo

Link: https://projetos.75lab.com.br/desafio-30-dias-apresentacao/

São 15 cenas. O celular que aparece na tela roda o aplicativo de verdade (pasta `app/`), com um banco próprio que não se mistura com a demonstração pública.

## Como apresentar

| Tecla | O que faz |
| --- | --- |
| Seta para a direita, espaço ou passador | Próxima cena (no final, adianta a batida) |
| Seta para a esquerda | Volta |
| P | Passa sozinho, como filme (cerca de 4 minutos) |
| S | Liga e desliga o som |
| F | Tela cheia |
| M | Sumário |
| N | Mostra o roteiro de fala na tela (só para ensaio) |

Clicar no celular da tela para o piloto automático: dali em diante quem apresenta mexe no app com o mouse.

## Como alterar

1. Textos: `src/cenas.html`. Falas, ordem e o que o app faz em cada cena: `src/cenas.js`. Final e QR code: `src/final.js`.
2. Rodar `python3 fonte/build.py` e publicar.
3. Se o aplicativo mudar: `npm run build:demo` no projeto do app e depois `bash fonte/app.sh` aqui.
4. Som: `python3 fonte/som.py` (gera tudo em `assets/som/`). Os tempos do final em `src/final.js` são os mesmos do som.

Mapa do Parque Ibirapuera: dados © colaboradores do OpenStreetMap.
