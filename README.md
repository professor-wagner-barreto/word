# Curso de Word · WBarreto (material do aluno)

Site publicado pelo GitHub Pages a partir da branch `main` (pasta raiz):
https://professor-wagner-barreto.github.io/word/

- `index.html`: página do curso.
- `simulador/`: simulador de editor de texto no navegador, em JavaScript puro, sem etapa de build. O trabalho do aluno fica no `localStorage`.
  - `js/aulas.js`: conteúdo das aulas e regra de correção de cada exercício.
  - `js/modelo.js`: modelo do documento. A correção roda sobre ele, tanto no simulador quanto no .docx.
  - `js/editor.js`, `js/comandos.js`, `js/tela.js`: edição, comandos e faixa de opções.
  - `js/docx-escrever.js` e `js/docx-ler.js`: gera e lê arquivos .docx.
  - `vendor/`: JSZip 3.10.1 (MIT).
- `conferir/`: o aluno envia o .docx e vê o que está correto, errado ou pendente. Tudo roda no navegador.
- `arquivos/`: arquivos reserva da versão do aluno e a lista da mala direta. Ao mudar `aulas.js`, gere os .docx de novo: a correção compara com eles.

Este repositório é público e contém só a versão do aluno. Versão do professor, gabarito e gerador ficam fora dele.
