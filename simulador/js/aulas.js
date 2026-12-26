/* Conteúdo das aulas: teoria, exercícios, documento de prática e regra de correção.
   Cada exercício tem: v(T) = o que ler no documento, ok(v) = quando está certo, dica = o que dizer quando está errado. */
(function () {
  'use strict';
  const W = window.W;
  const P = (t, a) => `<p${a ? ' ' + a : ''}>${t || '<br>'}</p>`;
  const T1 = 'data-st="Titulo1"', T2 = 'data-st="Titulo2"', TT = 'data-st="Titulo"';
  const S = W.simples;
  const tab = (rows, ts = 'Grade') => `<table class="tb" data-ts="${ts}"><tbody>${rows.map((r) => '<tr>' + r.map((c) => `<td>${P(c)}</td>`).join('') + '</tr>').join('')}</tbody></table>`;
  const img = (n, w, h, alt) => `<span class="img" contenteditable="false" data-w="${w}" data-h="${h}"><img src="${W.IMAGENS[n].src}" alt="${alt || n}" width="${w}" height="${h}"></span>`;
  const perto = (a, b, tol) => Math.abs(a - b) <= (tol || 0.06);
  // tabela cujo texto da 1ª célula (ou qualquer célula) contém t
  const achaTab = (T, t) => T.tabs.find((x) => x.rows.some((r) => r.some((c) => c.t.includes(t))));

  // ---------- currículo: leitura e regras dos campos ----------
  const cvCampo = (T, r) => { const p = T.pars.find((x) => x.nt.startsWith(r)); return p ? W.norm(p.nt.slice(r.length)) : null; }; // null = o rótulo foi apagado
  const CV_SEC = ['Objetivo', 'Formação', 'Experiência', 'Cursos e conhecimentos'];
  const cvSecao = (T, s) => { const t = T.pars.map((p) => p.nt), i = t.indexOf(s); if (i < 0) return []; const o = []; for (let k = i + 1; k < t.length && !CV_SEC.includes(t[k]); k++) if (t[k]) o.push(t[k]); return o; };
  const vago = (x) => !x || /[[\]]/.test(x); // vazio ou ainda com colchete
  const cvFalta = (v, nomes) => { const a = nomes.filter((_, i) => v[i] === null); if (a.length) return `o rótulo de ${a[0]} foi apagado. Use Ctrl+Z ou escreva de novo`; const f = nomes.filter((_, i) => vago(v[i])); return f.length ? (v.some((x) => x && /[[\]]/.test(x) && !/^\[[^\]]*\]$/.test(x)) ? 'apague os colchetes de: ' : 'falta preencher: ') + f.join(', ') : ''; };
  const maiusc = (x) => /^\P{L}*\p{Lu}/u.test(x), letras = (x) => (x.match(/\p{L}/gu) || []).length;
  const palavras = (x) => (x.match(/[\p{L}\d]+/gu) || []).length;
  const nomeProprio = (x) => x.split(' ').every((q) => /^(d[aeo]s?|e|di|du|del|von|van)$/.test(q) || /^\p{Lu}/u.test(q));
  const UF = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  const DDD = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])$/;
  const cvDados = (T) => { const t = T.pars.map((p) => p.nt).filter(Boolean); return [/^(Cidade e estado:|Objetivo$)/.test(t[0] || '') ? '' : t[0] || '', cvCampo(T, 'Cidade e estado:'), cvCampo(T, 'Telefone:'), cvCampo(T, 'E-mail:'), t.some((x) => /\d{3}\.\d{3}\.\d{3}-?\d{2}/.test(x))]; };
  const cvErroDados = (v) => {
    const f = cvFalta(v.slice(0, 4), ['nome completo', 'cidade e estado', 'telefone', 'e-mail']); if (f) return f; const [n, c, t, e, cpf] = v;
    if (!/^[\p{L}\p{M}'’.\- ]+$/u.test(n) || n.split(' ').filter((q) => letras(q) > 1).length < 2) return 'escreva o nome e o sobrenome, só com letras';
    if (!nomeProprio(n)) return 'no nome, comece cada parte com letra maiúscula';
    const m = c.match(/^(.+?)\s*[-–/,]\s*([A-Za-z]{2})$/); if (!m || letras(m[1]) < 3) return 'escreva a cidade e a sigla do estado. Exemplo: Campo Mourão - PR';
    if (!UF.includes(m[2])) return UF.includes(m[2].toUpperCase()) ? 'a sigla do estado fica em maiúsculas' : 'confira a sigla do estado'; if (!nomeProprio(m[1])) return 'o nome da cidade começa com letra maiúscula';
    const d = t.replace(/\D/g, ''); if (!/^[\d\s().+-]+$/.test(t) || !/^(\d{2})(9\d{8}|[2-5]\d{7})$/.test(d) || !DDD.test(d.slice(0, 2)) || /^(\d)\1+$/.test(d.slice(3))) return 'confira o telefone: DDD e número, como (44) 91234-5678';
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9_])?@[A-Za-z0-9](?:[A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/.test(e) || /\.\./.test(e)) return 'confira o e-mail: sem espaços e sem acentos, como nome@exemplo.com';
    return cpf ? 'tire o CPF: ele não vai no currículo' : '';
  };
  const cvFrase = (x, min, nome) => (vago(x) ? `falta preencher: ${nome}` : palavras(x) < min ? `escreva mais no campo ${nome}: pelo menos ${min} palavras` : !maiusc(x) || /[.!?]\s+\p{Ll}/u.test(x) ? `no campo ${nome}, comece cada frase com letra maiúscula` : !/[.!]$/.test(x) ? `no campo ${nome}, termine a frase com ponto final` : '');
  const cvErroForm = (v) => cvFalta(v, ['escola', 'série ou curso', 'situação']) || (letras(v[0]) < 4 ? 'escreva o nome completo da escola' : !maiusc(v[0]) ? 'o nome da escola começa com letra maiúscula' : letras(v[1]) < 3 ? 'escreva a série ou o curso. Exemplo: 2ª série do Ensino Médio' : !/cursando|andamento|conclu|complet|trancad|interromp/i.test(v[2]) ? 'na situação, escreva cursando ou concluído' : !/\b(19[4-9]|20[0-4])\d\b/.test(v[2]) ? 'na situação, escreva também o ano com 4 números' : '');
  const cvErroExp = (v) => cvFalta(v, ['atividade', 'local', 'período', 'o que fiz']) || (letras(v[0]) < 4 ? 'explique melhor a atividade' : !maiusc(v[0]) ? 'comece a atividade com letra maiúscula' : letras(v[1]) < 3 ? 'escreva o nome do local' : !maiusc(v[1]) ? 'o local começa com letra maiúscula' : !/\b(19[4-9]|20[0-4])\d\b/.test(v[2]) ? 'no período, escreva o ano com 4 números. Exemplo: março a junho de 2025' : cvFrase(v[3], 4, 'O que fiz'));
  const cvErroCursos = (v) => (v.length < 3 || v.some(vago) ? `falta preencher: ${Math.max(3 - v.length, 0) + v.filter(vago).length} de 3 itens` : v.some((x) => letras(x) < 3) ? 'escreva o nome de cada curso ou conhecimento' : v.some((x) => !maiusc(x)) ? 'comece cada item com letra maiúscula' : new Set(v.map(S)).size < v.length ? 'há itens repetidos' : '');

  // ======================================================= AULA 1
  const aula1 = {
    n: 1, titulo: 'Aula 1 · Conhecendo o Word e as suas abas', arq: 'Word1',
    temas: [
      {
        id: '0', nome: '0. Primeiros passos', titulo: '0. Primeiros passos: a tela do Word e a digitação',
        tempo: 'Tempo sugerido: 20 min · A janela do Word, digitar, selecionar, apagar e desfazer.',
        conceitos: [
          ['A janela do Word', [
            'Faixa de opções: a barra de ferramentas no alto. Ela é dividida em abas (Página Inicial, Inserir, Design...) e cada aba em grupos.',
            'Página: a folha branca onde você digita. O traço piscando é o cursor e mostra onde o texto vai entrar.',
            'Barra de status: embaixo. Mostra a página, a quantidade de palavras e o zoom.',
            'Aba Arquivo: abrir, salvar, salvar como PDF e imprimir.',
          ]],
          ['Digitar e selecionar', [
            'Enter cria um parágrafo novo. Não use Enter no fim de cada linha: o Word muda de linha sozinho.',
            'Selecionar: clique duplo pega a palavra, clique triplo pega o parágrafo. Primeiro selecione, depois formate.',
            'Backspace apaga antes do cursor. Delete apaga depois. Ctrl+Z desfaz o último passo.',
          ]],
        ],
        exs: [
          { n: '0.1', nome: 'Digitar', txt: ['Na linha "Nome:", clique depois dos dois-pontos e digite o seu nome.'],
            v: (T) => ((T.p('Nome:') || {}).nt || '').split('Nome:')[1], ok: (v) => /[a-zà-ú]{2,}/i.test(v || ''), dica: 'mantenha "Nome:" e digite o seu nome depois dos dois-pontos' },
          { n: '0.2', nome: 'Apagar o que sobrou', txt: ['No texto há uma palavra repetida: "muito muito". Apague uma delas.', 'Dica: clique duplo na palavra e tecle Delete.'],
            v: (T) => (T.p('O Word é') || {}).nt, ok: (v) => /O Word é muito usado para escrever/.test(v || ''), dica: 'a frase deve ficar: O Word é muito usado para escrever...' },
          { n: '0.3', nome: 'Parágrafo novo', txt: ['Vá para o fim do último parágrafo (Ctrl+End), tecle Enter e digite: Obrigado pela atenção.'],
            v: (T) => T.pars.map((p) => p.nt).filter((t) => /obrigado/i.test(t)), ok: (v) => v.some((t) => /^Obrigad[oa] pela atenção[.!]?$/i.test(t)), dica: 'a frase precisa ficar sozinha num parágrafo novo: Obrigado pela atenção.' },
        ],
        doc: () => W.docNovo(P('Ficha de apresentação', 'data-st="Titulo2"') + P('Nome:&nbsp;') + P('O Word é muito muito usado para escrever cartas, currículos, relatórios e trabalhos da escola.') + P('Nesta aula vou conhecer cada aba do programa e praticar um pouco em cada uma.')),
      },
      {
        id: '1', nome: '1. Página Inicial', titulo: '1. Página Inicial: a aba mais usada',
        tempo: 'Tempo sugerido: 35 min · Fonte, parágrafo, listas e localizar/substituir.',
        conceitos: [
          ['Fonte', [
            'Grupo Fonte: tipo de letra, tamanho, Negrito, Itálico, Sublinhado, cor do texto e realce (marca-texto).',
            'Atalhos no Word em português: Ctrl+N negrito, Ctrl+I itálico, Ctrl+S sublinhado.',
            'No simulador e no Google Docs: Ctrl+B negrito, Ctrl+I itálico, Ctrl+U sublinhado.',
          ]],
          ['Parágrafo', [
            'Alinhamento: esquerda, centro, direita ou justificado (as duas margens retas).',
            'Listas: marcadores para itens sem ordem, numeração para passos em ordem.',
            'Espaçamento de Linha e Parágrafo: a distância entre as linhas. 1,5 é comum em trabalhos.',
          ]],
          ['Edição', [
            'Localizar encontra uma palavra. Substituir troca a palavra no texto todo de uma vez.',
            'No Google Docs: Editar > Localizar e substituir.',
          ]],
        ],
        exs: [
          { n: '1.1', nome: 'Fonte e tamanho', txt: ['Selecione o título "Comunicado aos colaboradores". Mude a fonte para Arial e o tamanho para 18.'],
            v: (T) => ['font', 'size'].map((k) => T.fmt('Comunicado aos colaboradores', k)), ok: (v) => v[0] === 'Arial' && v[1] === 18, dica: (v) => (v[0] !== 'Arial' ? 'escolha a fonte Arial no título inteiro' : 'o tamanho deve ser 18 no título inteiro') },
          { n: '1.2', nome: 'Negrito e sublinhado', txt: ['Deixe "sexta-feira, às 14h" em negrito.', 'Deixe "auditório principal" sublinhado.'],
            v: (T) => [T.fmt('sexta-feira, às 14h', 'b'), T.fmt('auditório principal', 'u')], ok: (v) => v[0] === true && v[1] === true, dica: (v) => (v[0] !== true ? 'falta o negrito em "sexta-feira, às 14h"' : 'falta sublinhar "auditório principal"') },
          { n: '1.3', nome: 'Realce', txt: ['Selecione "presença obrigatória" e aplique o Realce do Texto amarelo.'],
            v: (T) => T.fmt('presença obrigatória', 'hl'), ok: (v) => v === 'FFFF00', dica: 'use o marca-texto (Cor do Realce do Texto) na cor amarela, só nesse trecho' },
          { n: '1.4', nome: 'Alinhamento', txt: ['Centralize o título.', 'Justifique o parágrafo que começa com "Convidamos todos".'],
            v: (T) => [T.al('Comunicado aos colaboradores'), T.al('Convidamos todos')], ok: (v) => v[0] === 'center' && v[1] === 'justify', dica: (v) => (v[0] !== 'center' ? 'o título ainda não está centralizado' : 'o parágrafo "Convidamos todos" ainda não está justificado') },
          { n: '1.5', nome: 'Lista com marcadores', txt: ['Selecione as linhas Caderno, Caneta e Crachá e aplique Marcadores.'],
            v: (T) => ['Caderno', 'Caneta', 'Crachá'].map((t) => (T.p(t) || {}).li), ok: (v) => v.every((x) => x === 'bullet'), dica: (v) => (v.includes('number') ? 'use Marcadores (bolinhas), não Numeração' : 'os três itens precisam ter marcador') },
          { n: '1.6', nome: 'Espaçamento de linha', txt: ['No parágrafo "Convidamos todos", mude o espaçamento de linha para 1,5.'],
            v: (T) => T.ln('Convidamos todos'), ok: (v) => perto(v, 1.5, 0.01), dica: 'clique no parágrafo e escolha 1,5 em Espaçamento de Linha e Parágrafo' },
          { n: '1.7', nome: 'Substituir', txt: ['Troque a palavra "setor" por "departamento" no texto todo, de uma vez.', 'Página Inicial > Substituir > Substituir Tudo.'],
            v: (T) => { const t = T.pars.map((p) => p.nt).join(' ').toLowerCase(); return [t.split('setor').length - 1, t.split('departamento').length - 1]; }, ok: (v) => v[0] === 0 && v[1] === 3, dica: (v) => (v[0] ? 'ainda há "setor" no texto. Use Substituir Tudo' : 'a palavra nova é "departamento", 3 vezes') },
        ],
        doc: () => W.docNovo(P('Comunicado aos colaboradores') + P('Convidamos todos para o encontro de integração na sexta-feira, às 14h, no auditório principal. Cada setor vai apresentar o seu trabalho em cinco minutos, com presença obrigatória dos novos colegas.')
          + P('Avise o responsável do seu setor se não puder comparecer. O material de cada setor deve ser entregue até quinta-feira.') + P('O que levar:') + P('Caderno') + P('Caneta') + P('Crachá')),
      },
      {
        id: '2', nome: '2. Inserir', titulo: '2. Inserir: colocar coisas novas na página',
        tempo: 'Tempo sugerido: 25 min · Tabela, imagem, símbolo e quebra de página.',
        conceitos: [
          ['O que a aba Inserir faz', [
            'Tudo o que não é texto digitado entra por aqui: tabelas, imagens, links, cabeçalho, rodapé, caixa de texto e símbolos.',
            'O item entra onde o cursor está. Clique no lugar certo antes de inserir.',
            'Links, cabeçalho, rodapé e caixa de texto ficam para a Aula 2.',
          ]],
          ['Quebra de página', [
            'Leva o que vem depois para uma folha nova. Atalho: Ctrl+Enter.',
            'Não aperte Enter várias vezes para mudar de página: se o texto mudar, tudo sai do lugar.',
            'No Google Docs: Inserir > Quebra > Quebra de página.',
          ]],
        ],
        exs: [
          { n: '2.1', nome: 'Tabela simples', txt: ['Clique na linha vazia abaixo de "Horários:" e insira uma tabela de 3 colunas e 2 linhas.'],
            v: (T) => T.tabs.map((t) => [Math.max(...t.rows.map((r) => r.reduce((a, c) => a + c.cs, 0))), t.rows.length]), ok: (v) => v.some((t) => t[0] === 3 && t[1] === 2), dica: (v) => (v.length ? 'a tabela tem ' + v[0][0] + ' coluna(s) e ' + v[0][1] + ' linha(s). O pedido é 3 colunas por 2 linhas' : 'insira a tabela pela aba Inserir') },
          { n: '2.2', nome: 'Imagem', txt: ['Clique na linha vazia abaixo de "Foto da turma:" e insira uma imagem qualquer (Inserir > Imagens).'],
            v: (T) => T.imgs, ok: (v) => v >= 1, dica: 'insira uma imagem pela aba Inserir' },
          { n: '2.3', nome: 'Símbolo', txt: ['Coloque o símbolo © depois de "Direitos reservados" (Inserir > Símbolo).'],
            v: (T) => (T.p('Direitos reservados') || {}).nt, ok: (v) => /Direitos reservados ?©/.test(v || ''), dica: 'o símbolo © deve vir logo depois de "Direitos reservados"' },
          { n: '2.4', nome: 'Quebra de página', txt: ['Clique antes da palavra "Anexo" e insira uma Quebra de Página, para o anexo começar numa folha nova.'],
            v: (T) => [T.blocks.filter((b) => b.k === 'pb').length, (T.p('Anexo: regulamento') || {}).quebraAntes], ok: (v) => v[1] === true, dica: 'a quebra precisa ficar logo antes de "Anexo: regulamento"' },
        ],
        doc: () => W.docNovo(P('Curso de informática', 'data-st="Titulo1"') + P('Horários:') + P('') + P('Foto da turma:') + P('') + P('Direitos reservados') + P('Anexo: regulamento do curso') + P('O aluno deve chegar no horário e cuidar do equipamento.')),
      },
      {
        id: '3', nome: '3. Desenhar e Design', titulo: '3. Desenhar e Design: rabiscar e dar aparência',
        tempo: 'Tempo sugerido: 15 min · Caneta e bordas da página.',
        conceitos: [
          ['Aba Desenhar', [
            'Traz canetas, marca-texto e borracha para escrever com o mouse, o dedo ou a caneta do tablet.',
            'Se a aba não aparecer: Arquivo > Opções > Personalizar Faixa de Opções > marque Desenhar.',
            'No Google Docs: Inserir > Desenho > Novo > Rabisco.',
          ]],
          ['Aba Design', [
            'Muda a aparência do documento inteiro: temas, cores, fontes e o plano de fundo da página.',
            'Bordas de Página coloca uma moldura em volta da folha. Marca-d\'água e Cor da Página ficam para a Aula 2.',
            'No Google Docs: não há borda de página.',
          ]],
        ],
        exs: [
          { n: '3.1', nome: 'Usar a caneta', txt: ['Na aba Desenhar, escolha uma caneta e circule a palavra "VENCEDOR".', 'Para voltar a digitar, clique em Selecionar (ou tecle Esc).'],
            v: (T) => T.tinta, ok: (v) => v >= 1, dica: 'faça pelo menos um traço com a caneta' },
          { n: '3.2', nome: 'Borda da página', txt: ['Aplique uma borda do tipo Caixa em volta da página (Design > Bordas de Página).'],
            v: (T) => !!T.pg.borda, ok: (v) => v === true, dica: 'use Design > Bordas de Página > Caixa' },
        ],
        doc: () => W.docNovo(P('<span style="font-size:26pt">Certificado</span>', 'data-al="center"') + P('') + P('Certificamos que a equipe Azul participou da gincana de informática.', 'data-al="center"') + P('') + P('<span style="font-size:20pt">VENCEDOR</span>', 'data-al="center"') + P('') + P('Turma da manhã', 'data-al="center"')),
      },
      {
        id: '4', nome: '4. Layout', titulo: '4. Layout: o formato da folha',
        tempo: 'Tempo sugerido: 25 min · Margens, orientação, colunas e recuo.',
        conceitos: [
          ['Configurar Página', [
            'Margens: o espaço em branco em volta do texto. Orientação: Retrato (em pé) ou Paisagem (deitada).',
            'Tamanho: no Brasil o padrão é A4. Colunas: divide o texto como num jornal.',
            'No Google Docs: Arquivo > Configuração da página (margens e orientação) e Formatar > Colunas.',
          ]],
          ['Parágrafo', [
            'Recuar: afasta o parágrafo da margem. Espaçamento Antes e Depois: o espaço entre parágrafos.',
            'Use o recuo em vez de apertar a barra de espaço várias vezes.',
          ]],
        ],
        exs: [
          { n: '4.1', nome: 'Orientação', txt: ['Mude a orientação da página para Paisagem.'],
            v: (T) => T.pg.ori, ok: (v) => v === 'paisagem', dica: 'Layout > Orientação > Paisagem' },
          { n: '4.2', nome: 'Margens', txt: ['Escolha a margem Estreita (1,27 cm dos quatro lados).'],
            v: (T) => T.pg.m.map((x) => Math.round(x * 100) / 100), ok: (v) => v.every((x) => Math.abs(x - 1.27) < 0.1), dica: 'Layout > Margens > Estreita: os quatro lados ficam com 1,27 cm' },
          { n: '4.3', nome: 'Colunas', txt: ['Divida o texto em Duas colunas.'],
            v: (T) => T.pg.cols, ok: (v) => v === 2, dica: (v) => 'o texto está em ' + v + ' coluna(s). O pedido é Duas' },
          { n: '4.4', nome: 'Recuo à esquerda', txt: ['Clique no parágrafo que começa com "Atenção:" e coloque 2 cm em Recuar > Esquerda.'],
            v: (T) => Math.round(((T.p('Atenção:') || {}).il || 0) * 10) / 10, ok: (v) => perto(v, 2, 0.11), dica: (v) => 'o recuo está em ' + String(v).replace('.', ',') + ' cm. Coloque 2 cm' },
        ],
        doc: () => W.docNovo(P('Jornal da turma', T1) + P('A feira de tecnologia da escola recebeu mais de duzentas pessoas no último sábado. Os alunos mostraram robôs, aplicativos e jogos feitos durante o semestre. O projeto mais votado foi um sistema que avisa a hora de regar a horta.')
          + P('Atenção: as inscrições para a próxima feira começam em março e as vagas são limitadas.')
          + P('A biblioteca ganhou dez computadores novos. Eles podem ser usados das oito às dezoito horas, com reserva feita na recepção. Cada aluno pode ficar até uma hora por dia.')
          + P('O curso de informática abre uma turma nova à noite. As aulas vão tratar de textos, planilhas e apresentações, sempre com prática no computador.')),
      },
      {
        id: '5', nome: '5. Referências', titulo: '5. Referências: sumário, notas e legendas',
        tempo: 'Tempo sugerido: 20 min · Sumário automático.',
        conceitos: [
          ['O que a aba Referências faz', [
            'Reúne o que um trabalho escolar ou relatório precisa: sumário, notas de rodapé, citações, bibliografia e legendas.',
            'O sumário automático lê os títulos marcados com os estilos Título 1, Título 2... e monta a lista com as páginas.',
          ]],
          ['Atualizar', [
            'Se você mudar um título, o sumário não muda sozinho. Clique nele e escolha Atualizar Sumário > índice inteiro.',
            'No Google Docs: Inserir > Elementos da página > Sumário. Para atualizar, use o botão de seta circular.',
          ]],
        ],
        exs: [
          { n: '5.1', nome: 'Inserir sumário', txt: ['Clique na linha vazia abaixo de "Trabalho de Ciências" e insira um Sumário automático.'],
            v: (T) => !!T.toc && /Introdução/.test(T.toc), ok: (v) => v === true, dica: 'Referências > Sumário > Sumário Automático' },
          { n: '5.2', nome: 'Atualizar o sumário', txt: ['No texto, troque o título "Conclusão" por "Conclusão e fontes". Depois atualize o sumário.'],
            v: (T) => [T.pars.some((p) => p.nt === 'Conclusão e fontes'), /Conclusão e fontes/.test(T.toc || '')], ok: (v) => v[0] && v[1], dica: (v) => (v[0] ? 'o título mudou, mas o sumário ainda não. Clique em Atualizar Sumário' : 'o título deve ficar exatamente: Conclusão e fontes') },
        ],
        doc: () => W.docNovo(P('Trabalho de Ciências', TT) + P('') + P('Introdução', T1) + P('A água é essencial para a vida. Este trabalho mostra como ela circula na natureza.') + P('O ciclo da água', T1) + P('O sol aquece os rios e os mares, a água evapora, forma nuvens e volta como chuva.') + P('Uso consciente', T1) + P('Fechar a torneira ao escovar os dentes economiza muitos litros por dia.') + P('Conclusão', T1) + P('Cuidar da água é tarefa de todos.')),
      },
      {
        id: '6', nome: '6. Correspondências', titulo: '6. Correspondências: a mesma carta para muita gente',
        tempo: 'Tempo sugerido: 15 min · Para que serve a mala direta.',
        conceitos: [
          ['O que a aba Correspondências faz', [
            'Mala direta: um modelo de carta mais uma lista de pessoas. O Word cria uma carta para cada uma, com o nome certo.',
            'Também cria envelopes e etiquetas. A prática completa está na Aula 2.',
          ]],
          ['A ordem do trabalho', [
            'A aba segue a ordem do trabalho, da esquerda para a direita: começar, escolher as pessoas, colocar os campos, conferir e concluir.',
            'No Google Docs: não há mala direta própria. É preciso instalar um complemento.',
          ]],
        ],
        exs: [
          { n: '6.1', nome: 'Colocar em ordem', txt: ['Numere as etapas da mala direta de 1 a 4 na primeira coluna da tabela. Olhe a aba Correspondências para descobrir a ordem.'],
            v: (T) => { const t = achaTab(T, 'Concluir e Mesclar'); return t ? t.rows.slice(1).map((r) => r[0].t) : null; }, ok: (v) => v && v.join() === '3,1,4,2',
            dica: (v) => (v && v.some((x) => !x) ? 'falta numerar alguma etapa' : 'confira a ordem dos botões na aba, da esquerda para a direita') },
        ],
        doc: () => W.docNovo(P('Etapas da mala direta', T2) + tab([['Ordem', 'Etapa'], ['', 'Inserir Campo de Mesclagem'], ['', 'Iniciar Mala Direta'], ['', 'Concluir e Mesclar'], ['', 'Selecionar Destinatários']]) + P('')),
      },
      {
        id: '7', nome: '7. Revisão', titulo: '7. Revisão: conferir antes de entregar',
        tempo: 'Tempo sugerido: 20 min · Ortografia, contagem de palavras e comentários.',
        conceitos: [
          ['Ortografia', [
            'Sublinhado vermelho ondulado indica palavra que o corretor não reconheceu. Clique com o botão direito para ver a sugestão.',
            'O corretor não entende tudo: "mais" no lugar de "mas" costuma passar. Leia o texto antes de entregar.',
          ]],
          ['Comentários e alterações', [
            'Comentário é um recado na lateral, sem mexer no texto. Bom para trabalhos em grupo.',
            'Controlar Alterações registra tudo o que foi mudado e por quem. O professor demonstra.',
            'No Google Docs: Inserir > Comentário. O modo Sugestões equivale a Controlar Alterações.',
          ]],
        ],
        exs: [
          { n: '7.1', nome: 'Corrigir a ortografia', txt: ['Corrija as três palavras sublinhadas em vermelho (botão direito, ou Revisão > Ortografia e Gramática).'],
            v: (T) => (T.p('Todo cliente') || {}).nt, ok: (v) => /exceção/.test(v || '') && /privilégio/.test(v || '') && /menos/.test(v || '') && !/excessão|previlégio|menas/.test(v || ''), dica: 'as formas certas são exceção, privilégio e menos' },
          { n: '7.2', nome: 'Contar palavras', txt: ['Selecione o parágrafo que começa com "Nossa loja" e use Contagem de Palavras.', 'Escreva o número na linha "Quantidade de palavras:".'],
            v: (T) => { const p = T.p('Nossa loja'), q = T.p('Quantidade de palavras:'); return [((q || {}).nt || '').split(':')[1], p ? p.nt.split(' ').length : 0]; }, ok: (v) => +String(v[0]).trim() === v[1] && v[1] > 0, dica: 'selecione só o parágrafo "Nossa loja" antes de contar' },
          { n: '7.3', nome: 'Novo comentário', txt: ['Selecione "orçamento" e insira um comentário: Conferir com o financeiro.'],
            v: (T) => T.pars.flatMap((p) => { const m = {}; p.runs.forEach((r) => { if (r.cm) m[r.cm] = (m[r.cm] || '') + r.t; }); return Object.entries(m).map(([id, t]) => [W.norm(t), W.norm(T.com[id] || '')]); }), ok: (v) => v.some((c) => /orçamento/.test(c[0]) && c[1].length >= 3), dica: (v) => (v.length && !v.some((c) => /orçamento/.test(c[0])) ? 'o comentário deve estar na palavra "orçamento"' : 'escreva o texto do comentário') },
        ],
        doc: () => W.docNovo(P('Regras de atendimento', T1) + P('Nossa loja atende de segunda a sábado e responde a todas as mensagens no mesmo dia.') + P('Quantidade de palavras:&nbsp;')
          + P('Todo cliente deve ser tratado sem <span class="err" data-ok="exceção">excessão</span>. Ser atendido com respeito não é <span class="err" data-ok="privilégio">previlégio</span>. Quem espera <span class="err" data-ok="menos">menas</span> tempo volta mais vezes.') + P('O orçamento deve ser enviado por escrito.')),
      },
      {
        id: '8', nome: '8. Exibir', titulo: '8. Exibir: como você vê o documento',
        tempo: 'Tempo sugerido: 15 min · Zoom, régua e revisão das abas.',
        conceitos: [
          ['O que a aba Exibir faz', [
            'Muda só o que aparece na tela, não o documento: zoom, régua, linhas de grade e painel de navegação.',
            'Modos: Layout de Impressão (como sai no papel), Modo de Leitura e Layout da Web.',
            'Zoom de 150% não aumenta a letra impressa. Para isso, mude o tamanho da fonte.',
          ]],
          ['Resumo das abas', [
            'Página Inicial formata. Inserir acrescenta. Design enfeita. Layout ajusta a folha.',
            'Referências organiza trabalhos. Correspondências faz cartas em série. Revisão confere. Exibir muda a visualização.',
          ]],
        ],
        exs: [
          { n: '8.1', nome: 'Zoom', txt: ['Mude o zoom para 150%.', 'Pode ser em Exibir > Zoom ou no botão + do canto inferior direito.', 'No arquivo Word: salve com o zoom em 150%.'],
            v: (T) => T.zoom, ok: (v) => v === 150, dica: 'o zoom precisa ser exatamente 150%' },
          { n: '8.2', nome: 'Em qual aba fica?', txt: ['Complete a tabela com o nome da aba onde fica cada comando.'],
            v: (T) => { const t = achaTab(T, 'Comando'); return t ? t.rows.slice(1).map((r) => S((r[1] || {}).t)) : null; },
            ok: (v) => v && ['pagina inicial', 'inserir', 'layout', 'design', 'referencias', 'revisao'].every((x, i) => v[i] === x),
            dica: (v) => { const c = ['Negrito', 'Imagens', 'Margens', 'Bordas de Página', 'Sumário', 'Contagem de Palavras'], r = ['pagina inicial', 'inserir', 'layout', 'design', 'referencias', 'revisao']; const e = v ? c.filter((_, i) => v[i] !== r[i]) : c; return 'falta acertar: ' + e.join(', '); } },
        ],
        doc: () => W.docNovo(P('Mapa das abas', T1) + tab([['Comando', 'Aba'], ['Negrito', ''], ['Imagens', ''], ['Margens', ''], ['Bordas de Página', ''], ['Sumário', ''], ['Contagem de Palavras', '']]) + P('')),
      },
      {
        id: 'D', nome: 'Desafio', titulo: 'Desafio: cartaz da oficina',
        tempo: 'Tempo sugerido: 20 min · Use o que aprendeu, sem passo a passo.',
        conceitos: [['Como fazer', [
          'Monte o cartaz sozinho. Se travar, volte à aba do tema e releia o conceito.',
          'Faça na ordem que quiser. O status mostra o que ainda falta.',
        ]]],
        exs: [
          { n: 'D.1', nome: 'Título em destaque', txt: ['"Oficina de Currículo": tamanho 26, negrito e centralizado.'],
            v: (T) => [T.fmt('Oficina de Currículo', 'size'), T.fmt('Oficina de Currículo', 'b'), T.al('Oficina de Currículo')], ok: (v) => v[0] === 26 && v[1] === true && v[2] === 'center', dica: (v) => 'falta: ' + [v[0] !== 26 && 'tamanho 26', v[1] !== true && 'negrito', v[2] !== 'center' && 'centralizar'].filter(Boolean).join(', ') },
          { n: 'D.2', nome: 'Passos numerados', txt: ['As linhas "Escolha o modelo", "Preencha os dados" e "Revise e imprima" devem virar uma lista numerada.'],
            v: (T) => ['Escolha o modelo', 'Preencha os dados', 'Revise e imprima'].map((t) => (T.p(t) || {}).li), ok: (v) => v.every((x) => x === 'number'), dica: (v) => (v.includes('bullet') ? 'use Numeração, não Marcadores' : 'as três linhas precisam estar numeradas') },
          { n: 'D.3', nome: 'Texto justificado', txt: ['O parágrafo "Aprenda a montar" deve ficar justificado e com espaçamento de linha 1,5.'],
            v: (T) => [T.al('Aprenda a montar'), T.ln('Aprenda a montar')], ok: (v) => v[0] === 'justify' && perto(v[1], 1.5, 0.01), dica: (v) => (v[0] !== 'justify' ? 'falta justificar' : 'falta o espaçamento de linha 1,5') },
          { n: 'D.4', nome: 'Imagem e destaque', txt: ['Insira uma imagem no cartaz e aplique realce amarelo em "vagas limitadas".'],
            v: (T) => [T.imgs, T.fmt('vagas limitadas', 'hl')], ok: (v) => v[0] >= 1 && v[1] === 'FFFF00', dica: (v) => (v[0] < 1 ? 'falta a imagem' : 'falta o realce amarelo em "vagas limitadas"') },
        ],
        doc: () => W.docNovo(P('Oficina de Currículo') + P('Aprenda a montar um currículo claro e bem apresentado, com a ajuda do Word. A oficina é gratuita, com vagas limitadas, e acontece no laboratório de informática.') + P('Passos da oficina:') + P('Escolha o modelo') + P('Preencha os dados') + P('Revise e imprima') + P('')),
      },
      {
        id: 'CV', nome: 'Currículo', titulo: 'Desafio final: o seu currículo', privado: true, orto: true, campos: true,
        tempo: 'Tempo sugerido: 30 min · Preencha o modelo com as suas informações.',
        conceitos: [
          ['Como preencher', [
            'Clique num campo entre colchetes, como [nome completo], e digite: o texto do campo some. A tecla Tab leva ao próximo campo.',
            'Mantenha os rótulos, como "Telefone:". Não deixe nenhum colchete no final.',
            'Sublinhado vermelho: clique com o botão direito para ver sugestões. Se for um nome próprio ou uma palavra certa, use Ignorar.',
          ]],
          ['O que vai num currículo', [
            'Telefone e e-mail que você usa de verdade. Prefira um e-mail com o seu nome.',
            'Sem emprego anterior? Conte um trabalho da escola, um projeto ou uma ajuda voluntária.',
            'Não coloque CPF, RG nem o endereço completo. Só escreva o que for verdade.',
          ]],
          ['O que a correção confere', [
            'Se todos os campos foram preenchidos, o formato do telefone e do e-mail, as maiúsculas, a pontuação e as palavras que não estão no dicionário.',
            'Ela não sabe se a informação é verdadeira nem encontra todo erro de concordância. Leia em voz alta e peça para alguém revisar.',
          ]],
        ],
        exs: [
          { n: 'D.5', nome: 'Dados pessoais', txt: ['Preencha nome completo, cidade e estado, telefone com DDD e e-mail.', 'Exemplo de cidade: Campo Mourão - PR.'],
            v: (T) => cvDados(T), ok: (v) => !cvErroDados(v), dica: (v) => cvErroDados(v) },
          { n: 'D.6', nome: 'Objetivo', txt: ['Escreva uma ou duas frases sobre a vaga que você procura. Comece com maiúscula e termine com ponto.'],
            v: (T) => cvSecao(T, 'Objetivo').join(' '), ok: (v) => !cvFrase(v, 6, 'Objetivo'), dica: (v) => cvFrase(v, 6, 'Objetivo') },
          { n: 'D.7', nome: 'Formação', txt: ['Preencha a escola, a série ou curso e a situação (cursando ou concluído, com o ano).'],
            v: (T) => ['Escola:', 'Série ou curso:', 'Situação:'].map((r) => cvCampo(T, r)), ok: (v) => !cvErroForm(v), dica: (v) => cvErroForm(v) },
          { n: 'D.8', nome: 'Experiência', txt: ['Preencha a atividade, o local, o período e o que você fez.', 'Vale trabalho, projeto da escola ou voluntariado.'],
            v: (T) => ['Atividade:', 'Local:', 'Período:', 'O que fiz:'].map((r) => cvCampo(T, r)), ok: (v) => !cvErroExp(v), dica: (v) => cvErroExp(v) },
          { n: 'D.9', nome: 'Cursos e conhecimentos', txt: ['Preencha os três itens da lista. Exemplo: Word básico.'],
            v: (T) => cvSecao(T, 'Cursos e conhecimentos'), ok: (v) => !cvErroCursos(v), dica: (v) => cvErroCursos(v) },
          { n: 'D.10', nome: 'Escrita correta', txt: ['Com tudo preenchido, corrija o que estiver sublinhado em vermelho.', 'Você também pode usar Revisão > Ortografia e Gramática.'],
            v: (T) => { const t = T.pars.map((p) => p.nt).filter(Boolean); return { falta: t.some((x) => /[[\]]/.test(x)) || t.length < 15, e: t.slice(1).filter((x) => !W.orto.pula.test(x)).flatMap((x) => W.orto.erros(x, T.ign).map((q) => (q.tipo === 'esp' ? 'espaço na pontuação' : q.w))), d: W.orto.estado }; },
            ok: (v) => !v.falta && !v.e.length && v.d === 'pronto', pend: (v) => v.d !== 'falhou' && !v.e.length,
            dica: (v) => (v.d === 'falhou' ? 'não consegui carregar o dicionário. Recarregue a página' : 'confira: ' + [...new Set(v.e)].slice(0, 6).join(', ')) },
        ],
        doc: () => { const c = (r, t) => P(`<span style="font-weight: bold;">${r}</span>&nbsp;[${t}]`, 'data-sa="2"'), D = W.docNovo(P('[nome completo]', TT) + c('Cidade e estado:', 'cidade - UF') + c('Telefone:', 'DDD e número') + c('E-mail:', 'seu e-mail')
          + P('Objetivo', T1) + P('[a vaga que você procura e o que quer aprender]')
          + P('Formação', T1) + c('Escola:', 'nome da escola') + c('Série ou curso:', 'série ou curso') + c('Situação:', 'cursando ou concluído, com o ano')
          + P('Experiência', T1) + c('Atividade:', 'trabalho, projeto da escola ou voluntariado') + c('Local:', 'onde foi') + c('Período:', 'mês e ano') + c('O que fiz:', 'conte em uma frase')
          + P('Cursos e conhecimentos', T1) + [1, 2, 3].map((i) => P(`[curso ou conhecimento ${i}]`, 'data-li="bullet"')).join('')); D.pg.m = [2, 2.5, 2, 2.5]; return D; },
      },
    ],
  };

  // ======================================================= AULA 2
  const relat = (t) => P(t);
  const aula2 = {
    n: 2, titulo: 'Aula 2 · Documentos profissionais', arq: 'Word2',
    temas: [
      {
        id: '1', nome: '1. Estilos', titulo: '1. Estilos: formatar tudo de uma vez',
        tempo: 'Tempo sugerido: 20 min · Título, Título 1, Título 2 e modificar estilo.',
        conceitos: [
          ['O que é um estilo', [
            'É um conjunto pronto de formatação (fonte, tamanho, cor, espaço) com um nome. Fica em Página Inicial > Estilos.',
            'Título é o nome do documento. Título 1 são os capítulos. Título 2 são as partes de um capítulo.',
          ]],
          ['Por que usar', [
            'Mudou o estilo, mudaram todos os textos que o usam. É mais rápido e não esquece nenhum.',
            'O sumário automático e o Painel de Navegação só enxergam títulos feitos com estilo.',
            'No Google Docs: Formatar > Estilos de parágrafo. Para mudar todos: "Atualizar Título 1 para corresponder".',
          ]],
        ],
        exs: [
          { n: '1.1', nome: 'Estilo Título', txt: ['Clique em "Relatório de Visita Técnica" e aplique o estilo Título.'],
            v: (T) => T.st('Relatório de Visita Técnica'), ok: (v) => v === 'Titulo', dica: 'o estilo pedido é Título (não é Título 1)' },
          { n: '1.2', nome: 'Estilo Título 1', txt: ['Aplique Título 1 em "Objetivo", "Atividades" e "Resultados".'],
            v: (T) => ['Objetivo', 'Atividades', 'Resultados'].map((t) => (T.pars.find((p) => p.nt === t) || {}).st), ok: (v) => v.every((x) => x === 'Titulo1'), dica: 'os três precisam estar com Título 1' },
          { n: '1.3', nome: 'Estilo Título 2', txt: ['Aplique Título 2 em "Visita à produção", que é uma parte de Atividades.'],
            v: (T) => T.st('Visita à produção'), ok: (v) => v === 'Titulo2', dica: 'use Título 2 em "Visita à produção"' },
          { n: '1.4', nome: 'Modificar um estilo', txt: ['Clique com o botão direito no estilo Título 1 > Modificar e mude o tamanho para 20.', 'Veja os três títulos mudarem juntos.'],
            v: (T) => W.estilo('Titulo1', T.est).size, ok: (v) => v === 20, dica: 'o estilo Título 1 deve ficar com tamanho 20 (mude o estilo, não o texto)' },
        ],
        doc: () => W.docNovo(P('Relatório de Visita Técnica') + P('Objetivo') + P('Conhecer o dia a dia de uma fábrica de móveis e o uso da informática no trabalho.') + P('Atividades') + P('O grupo passou por três áreas durante a manhã.') + P('Visita à produção') + P('As máquinas de corte recebem o projeto direto do computador.') + P('Resultados') + P('A turma preparou uma apresentação com fotos e um resumo.')),
      },
      {
        id: '2', nome: '2. Hiperlink', titulo: '2. Hiperlink: texto que leva a outro lugar',
        tempo: 'Tempo sugerido: 15 min · Link para site, e-mail e outra parte do documento.',
        conceitos: [
          ['O que é', [
            'Um texto clicável. Pode abrir um site, começar um e-mail ou pular para outra parte do documento.',
            'Caminho: selecione o texto > Inserir > Link. Atalho: Ctrl+K. No Word, siga o link com Ctrl+clique.',
          ]],
          ['Boas práticas', [
            'Escreva um texto que diga aonde o link leva ("site do curso"), não "clique aqui".',
            'Antes de clicar num link recebido, passe o mouse por cima e confira o endereço. É assim que se percebe um golpe.',
          ]],
        ],
        exs: [
          { n: '2.1', nome: 'Link para um site', txt: ['Selecione "site do curso" e crie um link para https://professor-wagner-barreto.github.io'],
            v: (T) => T.fmt('site do curso', 'link'), ok: (v) => /^https?:\/\/professor-wagner-barreto\.github\.io\/?/.test(v || ''), dica: 'confira o endereço: https://professor-wagner-barreto.github.io' },
          { n: '2.2', nome: 'Link para e-mail', txt: ['Selecione "Fale com a secretaria" e crie um link do tipo Endereço de Email para secretaria@exemplo.com'],
            v: (T) => T.fmt('Fale com a secretaria', 'link'), ok: (v) => /^mailto:secretaria@exemplo\.com(\?|$)/i.test(v || ''), dica: 'escolha "Endereço de Email" e digite secretaria@exemplo.com' },
          { n: '2.3', nome: 'Link dentro do documento', txt: ['Selecione "Ver o calendário" e crie um link do tipo Colocar neste Documento para o título "Calendário".'],
            v: (T) => T.fmt('Ver o calendário', 'link'), ok: (v) => /^#./.test(v || ''), dica: 'escolha "Colocar neste Documento" e depois o título Calendário' },
        ],
        doc: () => W.docNovo(P('Guia do aluno', T1) + P('Os materiais ficam no site do curso, disponíveis a qualquer hora.') + P('Tem dúvidas? Fale com a secretaria.') + P('Ver o calendário') + P('Regras da turma', T1) + P('Avise com antecedência quando precisar faltar.') + P('Calendário', T1) + P('As aulas vão de fevereiro a junho, às terças e quintas.')),
      },
      {
        id: '3', nome: '3. Cabeçalhos', titulo: '3. Cabeçalho: o que se repete no alto da página',
        tempo: 'Tempo sugerido: 10 min · Inserir, alinhar e fechar o cabeçalho.',
        conceitos: [
          ['O que é', [
            'Área no alto da folha que se repete em todas as páginas. Bom para o nome da empresa, o título ou o logotipo.',
            'Caminho: Inserir > Cabeçalho. Ou clique duplo no alto da folha.',
          ]],
          ['Editar e sair', [
            'Com o cabeçalho aberto, o texto da página fica apagado e aparece a aba Cabeçalho e Rodapé.',
            'Para voltar ao texto: Fechar Cabeçalho e Rodapé, clique duplo no meio da página ou Esc.',
            'No Google Docs: Inserir > Cabeçalhos e rodapés > Cabeçalho.',
          ]],
        ],
        exs: [
          { n: '3.1', nome: 'Inserir cabeçalho', txt: ['Insira um cabeçalho com o texto: Escola Técnica Horizonte'],
            v: (T) => T.cabecalho.t, ok: (v) => /escola tecnica horizonte/.test(S(v)), dica: 'o texto do cabeçalho deve ser: Escola Técnica Horizonte' },
          { n: '3.2', nome: 'Alinhar à direita', txt: ['Ainda no cabeçalho, alinhe o texto à direita. Depois feche o cabeçalho.', 'Repare que ele aparece também na página 2.'],
            v: (T) => T.cabecalho.al, ok: (v) => v === 'right', dica: 'com o cursor no cabeçalho, use Página Inicial > Alinhar à Direita' },
        ],
        doc: () => W.docNovo(P('Projeto Horta na Escola', T1) + relat('O projeto reúne alunos e professores para cuidar de uma horta. Cada turma fica responsável por um canteiro durante o semestre.') + relat('Os alimentos colhidos vão para a cozinha da escola.') + '<div class="pb" contenteditable="false"></div>' + P('Cronograma', T1) + relat('O plantio começa em março e a primeira colheita está prevista para maio.')),
      },
      {
        id: '4', nome: '4. Rodapé', titulo: '4. Rodapé: o que se repete no pé da página',
        tempo: 'Tempo sugerido: 10 min · Texto e número de página.',
        conceitos: [
          ['O que é', [
            'Igual ao cabeçalho, mas embaixo. Costuma ter número de página, contato ou data.',
            'Caminho: Inserir > Rodapé. Ou clique duplo no pé da folha.',
          ]],
          ['Número de página', [
            'Inserir > Número de Página coloca um campo que conta sozinho. Não digite o número: ele ficaria igual em todas as folhas.',
            'No Google Docs: Inserir > Números de página.',
          ]],
        ],
        exs: [
          { n: '4.1', nome: 'Inserir rodapé', txt: ['Insira um rodapé com o texto: Relatório interno 2026'],
            v: (T) => T.rodape.t, ok: (v) => /relatorio interno 2026/.test(S(v)), dica: 'o texto do rodapé deve ser: Relatório interno 2026' },
          { n: '4.2', nome: 'Número de página', txt: ['Insira o número de página no fim da página, sem apagar o texto do rodapé.', 'Confira: o número muda de uma página para a outra.'],
            v: (T) => T.rodape.pgn, ok: (v) => v === true, dica: 'use Inserir > Número de Página. Número digitado não conta sozinho' },
        ],
        doc: () => W.docNovo(P('Balanço do trimestre', T1) + relat('As vendas cresceram nos três meses, com destaque para março. O atendimento pela internet já responde por metade dos pedidos.') + '<div class="pb" contenteditable="false"></div>' + P('Próximos passos', T1) + relat('Treinar a equipe nova e rever os prazos de entrega.')),
      },
      {
        id: '5', nome: '5. Caixa de texto', titulo: '5. Caixa de texto: um aviso solto na página',
        tempo: 'Tempo sugerido: 15 min · Inserir, escrever e colorir.',
        conceitos: [
          ['O que é', [
            'Um quadro com texto que pode ser arrastado para qualquer lugar. Bom para avisos, destaques e chamadas.',
            'Caminho: Inserir > Caixa de Texto > Caixa de Texto Simples.',
          ]],
          ['Mexer na caixa', [
            'Clique na caixa para escrever. Arraste pela borda para mudar de lugar. A aba Forma de Formato muda a cor.',
            'Não use caixa para o texto principal: ele não entra no sumário e fica difícil de ajustar.',
            'No Google Docs: Inserir > Desenho > Novo > Caixa de texto.',
          ]],
        ],
        exs: [
          { n: '5.1', nome: 'Inserir caixa de texto', txt: ['Insira uma Caixa de Texto Simples e escreva nela: Inscrições até 30 de junho'],
            v: (T) => T.tbx.map((b) => b.t), ok: (v) => v.some((t) => /inscricoes ate 30 de junho/.test(S(t))), dica: 'apague o texto de exemplo e escreva: Inscrições até 30 de junho' },
          { n: '5.2', nome: 'Cor da caixa', txt: ['Com a caixa selecionada, use Forma de Formato > Preenchimento da Forma e escolha uma cor.'],
            v: (T) => T.tbx.map((b) => b.fill), ok: (v) => v.some((f) => f && f !== 'FFFFFF' && f !== 'none'), pend: (v) => v.every((f) => f === 'FFFFFF'), dica: 'escolha uma cor diferente de branco' },
        ],
        doc: () => W.docNovo(P('Curso de férias', T1) + P('Durante o mês de julho, a escola oferece oficinas de fotografia, robótica e edição de vídeo. As aulas são à tarde, no laboratório de informática.') + P('Cada oficina tem duas semanas. O aluno pode escolher até duas e recebe certificado no final.') + P('Traga um pen drive para guardar os trabalhos.')),
      },
      {
        id: '6', nome: '6. Marca-d\'água', titulo: '6. Marca-d\'água: o aviso atrás do texto',
        tempo: 'Tempo sugerido: 10 min · Marca pronta e personalizada.',
        conceitos: [
          ['O que é', [
            'Texto ou imagem bem clara atrás do conteúdo, em todas as páginas. Mostra a situação do documento: RASCUNHO, CONFIDENCIAL, CÓPIA.',
            'Caminho: Design > Marca-d\'água.',
          ]],
          ['Personalizar', [
            'Marca-d\'água Personalizada deixa escrever o seu texto ou usar um logotipo.',
            'Ela avisa, mas não protege: quem tem o arquivo consegue remover.',
            'No Google Docs: Inserir > Marca-d\'água.',
          ]],
        ],
        exs: [
          { n: '6.1', nome: 'Marca pronta', txt: ['Aplique uma marca-d\'água pronta, como CONFIDENCIAL.'],
            v: (T) => !!(T.pg.wm && T.pg.wm.t), ok: (v) => v === true, dica: 'Design > Marca-d\'água > escolha um modelo' },
          { n: '6.2', nome: 'Marca personalizada', txt: ['Agora troque por uma personalizada com o texto: CÓPIA DO ALUNO'],
            v: (T) => (T.pg.wm ? T.pg.wm.t : null), ok: (v) => /copia do aluno/.test(S(v)), pend: (v) => /^(confidencial|nao copiar|rascunho|exemplo|urgente|copia)$/.test(S(v)), dica: 'Marca-d\'água Personalizada > Marca-d\'água de texto > CÓPIA DO ALUNO' },
        ],
        doc: () => W.docNovo(P('Contrato de prestação de serviços', T1) + P('As partes combinam a manutenção mensal dos computadores do laboratório, com visita técnica na primeira semana de cada mês.') + P('O pagamento será feito até o dia dez.') + P('Este documento só vale depois de assinado.')),
      },
      {
        id: '7', nome: '7. Cor da página', titulo: '7. Cor da página: o fundo da folha',
        tempo: 'Tempo sugerido: 10 min · Aplicar uma cor e saber quando não usar.',
        conceitos: [
          ['O que é', [
            'Muda a cor de fundo do documento inteiro. Caminho: Design > Cor da Página.',
            'Prefira cores claras, para o texto continuar fácil de ler.',
          ]],
          ['Impressão', [
            'Por padrão, o Word mostra a cor na tela mas não imprime. Para imprimir: Arquivo > Opções > Exibir > Imprimir cores e imagens de plano de fundo.',
            'No Google Docs: Arquivo > Configuração da página > Cor da página.',
          ]],
        ],
        exs: [
          { n: '7.1', nome: 'Aplicar uma cor', txt: ['Escolha uma cor clara para o fundo da página.'],
            v: (T) => T.pg.cor, ok: (v) => { if (!v || v === 'FFFFFF') return false; const n = [0, 2, 4].map((i) => parseInt(v.substr(i, 2), 16)); return 0.3 * n[0] + 0.59 * n[1] + 0.11 * n[2] >= 170; }, dica: (v) => (v ? 'essa cor é escura demais para ler o texto. Escolha uma mais clara' : 'Design > Cor da Página') },
          { n: '7.2', nome: 'Sai na impressão?', txt: ['Complete a linha "Resposta:" com sim ou não: por padrão, a cor da página sai na impressão?'],
            v: (T) => S(((T.p('Resposta:') || {}).nt || '').split(':')[1]), ok: (v) => /^nao\b/.test(v), dica: 'releia o conceito Impressão' },
        ],
        doc: () => W.docNovo(P('Convite de formatura', 'data-st="Titulo" data-al="center"') + P('A turma de informática convida você para a festa de encerramento do curso.', 'data-al="center"') + P('') + P('Resposta:&nbsp;')),
      },
      {
        id: '8', nome: '8. Nota de rodapé', titulo: '8. Nota de rodapé: a explicação no pé da página',
        tempo: 'Tempo sugerido: 15 min · Inserir notas numeradas.',
        conceitos: [
          ['O que é', [
            'Um número pequeno no texto leva a uma explicação no fim da mesma página. Serve para fonte, definição ou comentário.',
            'Caminho: clique depois da palavra > Referências > Inserir Nota de Rodapé. Atalho: Alt+Ctrl+F.',
          ]],
          ['Não confunda', [
            'Rodapé se repete em todas as páginas. Nota de rodapé aparece só na página da palavra explicada.',
            'O Word numera sozinho. Apague o número no texto e a nota some junto.',
            'No Google Docs: Inserir > Nota de rodapé.',
          ]],
        ],
        exs: [
          { n: '8.1', nome: 'Primeira nota', txt: ['Insira uma nota de rodapé logo depois de "LGPD" com o texto: Lei Geral de Proteção de Dados.'],
            v: (T) => T.refs.map((r) => [r.antes.slice(-12), r.texto]), ok: (v) => v.some((r) => /LGPD$/.test(r[0]) && /lei geral de protecao de dados/.test(S(r[1]))), dica: (v) => (v.some((r) => /LGPD$/.test(r[0])) ? 'escreva na nota: Lei Geral de Proteção de Dados.' : 'o número da nota deve ficar logo depois de LGPD') },
          { n: '8.2', nome: 'Segunda nota', txt: ['Insira outra nota depois de "backup", explicando com suas palavras o que é.', 'Repare que a numeração se ajusta sozinha.'],
            v: (T) => T.refs.map((r) => [r.antes.slice(-12), r.texto]), ok: (v) => v.some((r) => /backup$/.test(r[0]) && r[1].length >= 8), pend: (v) => v.length === 1 && /LGPD$/.test(v[0][0]), dica: (v) => (v.some((r) => /backup$/.test(r[0])) ? 'escreva a explicação na nota' : 'falta a nota logo depois de "backup"') },
        ],
        doc: () => W.docNovo(P('Cuidados com os dados', T1) + P('Toda empresa que guarda dados de clientes precisa seguir a LGPD e explicar para que usa cada informação.') + P('Também é preciso fazer backup com frequência e guardar uma cópia fora do escritório.')),
      },
      {
        id: '9', nome: '9. Legenda', titulo: '9. Legenda: o nome de figuras e tabelas',
        tempo: 'Tempo sugerido: 15 min · Legendas numeradas.',
        conceitos: [
          ['O que é', [
            'Uma linha que identifica a figura ou a tabela: "Figura 1 – Laboratório". O número é automático.',
            'Caminho: selecione a figura ou clique na tabela > Referências > Inserir Legenda > escolha o rótulo.',
          ]],
          ['Por que não digitar', [
            'Se entrar uma figura nova no meio, o Word renumera as outras. Com número digitado, você teria de corrigir uma por uma.',
            'Em trabalhos, é comum a legenda da tabela vir acima e a fonte abaixo. Siga a regra da sua escola.',
            'No Google Docs: não há legenda automática. Digite o texto ou use um complemento.',
          ]],
        ],
        exs: [
          { n: '9.1', nome: 'Legenda da figura', txt: ['Clique na imagem e insira uma legenda com o rótulo Figura e o texto: Laboratório de informática'],
            v: (T) => T.pars.filter((p) => p.runs.some((r) => r.seq === 'Figura')).map((p) => p.nt), ok: (v) => v.some((t) => /laboratorio de informatica/.test(S(t))), dica: 'rótulo Figura, com o texto: Laboratório de informática' },
          { n: '9.2', nome: 'Legenda da tabela', txt: ['Clique na tabela e insira uma legenda com o rótulo Tabela e o texto: Alunos por turno'],
            v: (T) => T.pars.filter((p) => p.runs.some((r) => r.seq === 'Tabela')).map((p) => p.nt), ok: (v) => v.some((t) => /alunos por turno/.test(S(t))), dica: 'rótulo Tabela, com o texto: Alunos por turno' },
        ],
        doc: () => W.docNovo(P('Nossa estrutura', T1) + P('O curso acontece numa sala com vinte computadores.') + P(img('Computador', 240, 150, 'Computador'), 'data-al="center"') + P('A escola funciona em três turnos.') + tab([['Turno', 'Alunos'], ['Manhã', '48'], ['Tarde', '52'], ['Noite', '35']]) + P('')),
      },
      {
        id: '10', nome: '10. Mala direta', titulo: '10. Mala direta: uma carta, muitas pessoas',
        tempo: 'Tempo sugerido: 30 min · Lista, campos, visualização e conclusão.',
        conceitos: [
          ['O que é', [
            'Junta um modelo (a carta) com uma lista de pessoas. Cada linha da lista vira uma carta pronta.',
            'Uso real: convites, avisos, certificados, cobranças.',
          ]],
          ['Passo a passo', [
            '1) Iniciar Mala Direta > Cartas. 2) Selecionar Destinatários > Usar uma Lista Existente. 3) Inserir Campo de Mesclagem onde o dado deve entrar.',
            '4) Visualizar Resultados para conferir. 5) Concluir e Mesclar > Editar Documentos Individuais.',
            'O campo aparece como «Nome». Não digite as setas: insira pelo botão.',
          ]],
          ['A lista', [
            'É uma planilha com uma linha para cada pessoa e títulos na primeira linha: Nome, Curso, Data. No simulador, a lista Lista_Alunos.xlsx já está pronta para usar.',
            'No Google Docs: não há mala direta própria. Faça este tema no simulador ou no Word.',
          ]],
        ],
        exs: [
          { n: '10.1', nome: 'Escolher a lista', txt: ['Use Iniciar Mala Direta > Cartas. Depois, em Selecionar Destinatários, use a lista existente Lista_Alunos.xlsx.'],
            v: (T) => (T.mala ? [T.mala.tipo, T.mala.lista] : null), ok: (v) => v && v[0] === 'cartas' && v[1], dica: (v) => (v && v[0] !== 'cartas' ? 'escolha Iniciar Mala Direta > Cartas' : 'falta Selecionar Destinatários') },
          { n: '10.2', nome: 'Campo Nome', txt: ['Clique depois de "Prezado(a) " e insira o campo Nome.'],
            v: (T) => (T.p('Prezado(a)') || {}).nt, ok: (v) => /^Prezado\(a\) ?«Nome»/i.test(v || ''), dica: 'o campo Nome deve vir logo depois de "Prezado(a)"' },
          { n: '10.3', nome: 'Campos Curso e Data', txt: ['Insira o campo Curso depois de "no curso de" e o campo Data depois de "começam em".'],
            v: (T) => (T.p('Sua matrícula') || {}).nt, ok: (v) => /no curso de ?«Curso»/i.test(v || '') && /começam em ?«Data»/i.test(v || ''), dica: (v) => (/no curso de ?«Curso»/i.test(v || '') ? 'falta o campo Data depois de "começam em"' : 'falta o campo Curso depois de "no curso de"') },
          { n: '10.4', nome: 'Concluir e mesclar', txt: ['Use Visualizar Resultados para conferir as cartas. Depois Concluir e Mesclar > Editar Documentos Individuais.'], docx: 'manual',
            v: (T) => !!(T.mala && T.mala.fim), ok: (v) => v === true, dica: 'termine com Concluir e Mesclar > Editar Documentos Individuais' },
        ],
        doc: () => W.docNovo(P('Escola Técnica Horizonte', T1) + P('Prezado(a)&nbsp;') + P('Sua matrícula no curso de&nbsp; foi confirmada. As aulas começam em&nbsp; no laboratório de informática.') + P('Esperamos você!') + P('Secretaria')),
      },
      {
        id: '11', nome: '11. Envelopes e etiquetas', titulo: '11. Envelopes e etiquetas',
        tempo: 'Tempo sugerido: 15 min · Endereços prontos para imprimir.',
        conceitos: [
          ['Envelopes', [
            'Correspondências > Envelopes. Preencha o destinatário (quem recebe) e o remetente (quem envia).',
            'Adicionar ao Documento cria uma página no tamanho do envelope antes do texto.',
          ]],
          ['Etiquetas', [
            'Correspondências > Etiquetas. Em Opções, escolha a marca e o número que está na caixa da folha de etiquetas.',
            'Página inteira da mesma etiqueta repete o texto em todas. Para nomes diferentes, use a mala direta do tipo Etiquetas.',
            'No Google Docs: não há esse recurso. Faça no simulador ou no Word.',
          ]],
        ],
        exs: [
          { n: '11.1', nome: 'Criar um envelope', txt: ['Crie um envelope com destinatário Maria Souza, Rua das Flores, 120, e remetente Escola Técnica Horizonte.', 'Clique em Adicionar ao Documento.'],
            v: (T) => (T.env ? [W.norm(T.env.dest), W.norm(T.env.rem)] : null), ok: (v) => v && /maria souza/.test(S(v[0])) && /rua das flores/.test(S(v[0])) && /escola tecnica horizonte/.test(S(v[1])), dica: (v) => (v && /maria souza/.test(S(v[0])) && /rua das flores/.test(S(v[0])) ? 'falta o remetente: Escola Técnica Horizonte' : 'o destinatário deve ter Maria Souza e Rua das Flores, 120') },
          { n: '11.2', nome: 'Folha de etiquetas', txt: ['Crie uma página inteira de etiquetas com o texto: Laboratório de Informática', 'Clique em Novo Documento.'], docx: 'manual',
            v: (T) => T.etqTexto || null, ok: (v) => /laboratorio de informatica/.test(S(v)), dica: 'o texto da etiqueta deve ser: Laboratório de Informática' },
        ],
        doc: () => W.docNovo(P('Convite', T1) + P('Convidamos para a mostra de trabalhos dos alunos, no dia vinte de novembro, às dezenove horas.') + P('Contamos com a sua presença.')),
      },
      {
        id: '12', nome: '12. Tabelas', titulo: '12. Tabelas e suas finalidades',
        tempo: 'Tempo sugerido: 25 min · Criar, preencher, dar estilo, incluir linha, mesclar e converter.',
        conceitos: [
          ['Para que serve', [
            'Comparar opções (preço, prazo, qualidade). Organizar horários e agendas. Montar formulários e listas de contatos.',
            'Precisa calcular, ordenar muitos dados ou fazer gráfico? Use uma planilha e cole o resultado no Word.',
          ]],
          ['Partes e ferramentas', [
            'Linha é na horizontal, coluna é na vertical, célula é o encontro das duas. Tab vai para a próxima célula.',
            'Com o cursor na tabela aparecem duas abas: Design da Tabela (cores e estilo) e Layout da Tabela (linhas, colunas, mesclar).',
            'No Google Docs: clique com o botão direito na tabela, ou use Formatar > Tabela.',
          ]],
          ['Converter texto em tabela', [
            'Se os dados já estão digitados e separados por ponto e vírgula: selecione > Inserir > Tabela > Converter Texto em Tabela.',
            'No Google Docs: não há esse comando. Crie a tabela e copie os dados.',
          ]],
        ],
        exs: [
          { n: '12.1', nome: 'Criar e preencher', txt: ['Na linha vazia abaixo de "Agenda da semana:", insira uma tabela de 3 colunas e 2 linhas.', 'Na primeira linha escreva: Dia, Horário, Atividade.'],
            v: (T) => T.tabs.map((t) => [t.rows[0].map((c) => c.t).join('|'), t.rows.length]).filter((t) => !/Produto|Loja/.test(t[0])), ok: (v) => v.some((t) => /^dia\|horario\|atividade$/.test(S(t[0])) && t[1] >= 2), dica: 'a primeira linha deve ter Dia, Horário e Atividade, uma palavra por célula' },
          { n: '12.2', nome: 'Estilo de tabela', txt: ['Clique na tabela de produtos e escolha um estilo colorido em Design da Tabela.'],
            v: (T) => { const t = achaTab(T, 'Teclado'); return t ? t.ts : null; }, ok: (v) => !!v && !/^(Grade|Normal)$/.test(v), dica: 'escolha um modelo da galeria Estilos de Tabela' },
          { n: '12.3', nome: 'Incluir uma linha', txt: ['Na tabela de produtos, inclua uma linha no fim com: Monitor, 3, R$ 900,00'],
            v: (T) => { const t = achaTab(T, 'Teclado'); return t ? t.rows.map((r) => r.map((c) => c.t).join('|')) : null; }, ok: (v) => v && /monitor/.test(S(v[v.length - 1])) && /900/.test(v[v.length - 1]) && /\b3\b/.test(v[v.length - 1]), dica: 'a última linha deve ser: Monitor | 3 | R$ 900,00' },
          { n: '12.4', nome: 'Mesclar células', txt: ['Na tabela "Loja Centro", selecione as duas células da primeira linha e use Layout da Tabela > Mesclar Células.'],
            v: (T) => { const t = achaTab(T, 'Loja Centro'); return t ? t.rows[0].map((c) => c.cs) : null; }, ok: (v) => v && v.length === 1 && v[0] === 2, dica: 'a primeira linha deve virar uma célula só' },
          { n: '12.5', nome: 'Converter texto em tabela', txt: ['Selecione as três linhas que começam em "Cidade;Alunos" e converta em tabela, com separador ponto e vírgula.'],
            v: (T) => { const t = achaTab(T, 'Maringá'); return t ? t.rows.map((r) => r.map((c) => c.t).join('|')) : null; }, ok: (v) => v && v.length === 3 && v[0] === 'Cidade|Alunos' && /^Maringá\|/.test(v[1]), dica: 'escolha o separador ponto e vírgula. O resultado tem 2 colunas e 3 linhas' },
        ],
        doc: () => W.docNovo(P('Agenda da semana:') + P('') + P('Produtos:') + tab([['Produto', 'Quantidade', 'Valor'], ['Teclado', '10', 'R$ 80,00'], ['Mouse', '15', 'R$ 45,00']]) + P('') + P('Vendas por loja:') + tab([['Loja Centro', ''], ['Janeiro', 'R$ 12.000,00'], ['Fevereiro', 'R$ 14.500,00']]) + P('') + P('Alunos por cidade:') + P('Cidade;Alunos', 'data-st="SemEspaco"') + P('Maringá;42', 'data-st="SemEspaco"') + P('Sarandi;27', 'data-st="SemEspaco"') + P('')),
      },
      {
        id: 'D', nome: 'Desafio', titulo: 'Desafio: relatório completo',
        tempo: 'Tempo sugerido: 20 min · Junte os recursos da aula, sem passo a passo.',
        conceitos: [['Como fazer', [
          'Deixe este relatório com cara de documento profissional. Se travar, volte ao tema e releia o conceito.',
          'Faça na ordem que quiser. O status mostra o que ainda falta.',
        ]]],
        exs: [
          { n: 'D.1', nome: 'Estilos', txt: ['"Relatório de Estágio" com o estilo Título. "Apresentação" e "Equipamentos" com Título 1.'],
            v: (T) => ['Relatório de Estágio', 'Apresentação', 'Equipamentos'].map((t) => (T.pars.find((p) => p.nt === t) || {}).st), ok: (v) => v[0] === 'Titulo' && v[1] === 'Titulo1' && v[2] === 'Titulo1', dica: (v) => (v[0] !== 'Titulo' ? 'o nome do relatório usa o estilo Título' : '"Apresentação" e "Equipamentos" usam Título 1') },
          { n: 'D.2', nome: 'Hiperlink', txt: ['Crie um link em "página da empresa" para https://www.exemplo.com'],
            v: (T) => T.fmt('página da empresa', 'link'), ok: (v) => /^https?:\/\/(www\.)?exemplo\.com\/?$/i.test(v || ''), dica: 'o endereço é https://www.exemplo.com' },
          { n: 'D.3', nome: 'Nota de rodapé', txt: ['Insira uma nota depois de "help desk" com o texto: Central de atendimento técnico.'],
            v: (T) => T.refs.map((r) => [r.antes.slice(-12), r.texto]), ok: (v) => v.some((r) => /help desk$/.test(r[0]) && /central de atendimento tecnico/.test(S(r[1]))), dica: 'a nota fica logo depois de "help desk", com o texto: Central de atendimento técnico.' },
          { n: 'D.4', nome: 'Tabela com legenda', txt: ['Dê um estilo colorido à tabela e insira a legenda (rótulo Tabela) com o texto: Equipamentos usados'],
            v: (T) => { const t = achaTab(T, 'Notebook'); return [t && t.ts, T.pars.filter((p) => p.runs.some((r) => r.seq === 'Tabela')).map((p) => p.nt)]; }, ok: (v) => !!v[0] && !/^(Grade|Normal)$/.test(v[0]) && v[1].some((t) => /equipamentos usados/.test(S(t))), dica: (v) => (!v[0] || /^(Grade|Normal)$/.test(v[0]) ? 'falta o estilo da tabela' : 'falta a legenda Tabela com o texto: Equipamentos usados') },
        ],
        doc: () => W.docNovo(P('Relatório de Estágio') + P('Apresentação') + P('O estágio aconteceu na área de suporte, dentro do help desk da empresa. Mais informações na página da empresa.') + P('Equipamentos') + P('A tabela mostra o que foi usado no período.') + tab([['Equipamento', 'Quantidade'], ['Notebook', '4'], ['Impressora', '2']]) + P('')),
      },
    ],
  };
  W.AULAS = { 1: aula1, 2: aula2 };
  W.CONTATO = 'Prof. Wagner Barreto · Contato: (44) 99978-2969';
  // Lista usada na mala direta (igual ao arquivo Lista_Alunos.xlsx)
  W.LISTA = { campos: ['Nome', 'Curso', 'Data'], linhas: [['Ana Lima', 'Informática Básica', '3 de março'], ['Bruno Alves', 'Planilhas', '5 de março'], ['Carla Dias', 'Edição de Textos', '10 de março'], ['Diego Rocha', 'Planilhas', '5 de março'], ['Elisa Prado', 'Informática Básica', '3 de março']] };
  W.LEGENDA = [['⏳ Pendente', 'você ainda não fez'], ['✅ Correto!', 'exercício certo'], ['❌ com uma dica', 'algo precisa ser corrigido']];
})();
