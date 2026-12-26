# Curso de Edição de Textos · WBarreto (material do aluno)

Site publicado pelo GitHub Pages a partir da branch `main` (pasta raiz):
https://professor-wagner-barreto.github.io/word/

- `index.html`: página do curso.
- `simulador/`: simulador de editor de texto no navegador, em JavaScript puro, sem etapa de build. O trabalho do aluno fica no `localStorage`, menos o currículo (dados pessoais), que fica no `sessionStorage` e some ao fechar o navegador.
  - `js/aulas.js`: conteúdo das aulas e regra de correção de cada exercício.
  - `js/modelo.js`: modelo do documento. A correção roda sobre ele.
  - `js/editor.js`, `js/comandos.js`, `js/tela.js`: edição, comandos e faixa de opções.
  - `js/docx-escrever.js`: gera o .docx do botão "Baixar meu trabalho".
  - `js/ortografia.js`: verificação ortográfica do currículo, feita no navegador.
  - `vendor/`: JSZip 3.10.1 (MIT) e dicionário VERO 3.2 pt-BR (LGPLv3 e MPL, arquivos sem alteração).

Este repositório é público e contém só a versão do aluno. Versão do professor, gabarito e gerador ficam fora dele.
