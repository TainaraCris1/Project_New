/* A jornada do avatar: perguntas, capítulos, selos e habilidades.
 * Tudo aqui é "definição" + um cálculo (compute) que lê os dados salvos e
 * devolve o estado do avatar. Nada é guardado duas vezes: se você muda uma
 * resposta, os selos e a fase mudam sozinhos. */
(function (root) {
  'use strict';

  const STAGES = [
    { name: 'Chama', blurb: 'O ponto de partida. Ainda sem forma.' },
    { name: 'Criança', blurb: 'Sua origem tem forma. Faltam a infância e a escola.' },
    { name: 'Adolescente', blurb: 'Infância registrada. Agora a juventude e os estudos.' },
    { name: 'Adulto', blurb: 'Juventude, estudos e idiomas registrados.' },
    { name: 'Sabedoria', blurb: 'O espelho completo: o que você viveu, sabe e quer.' }
  ];

  const CHAPTERS = [
    { id: 'despertar', name: 'Despertar', icon: 'flame', goal: 'a chama ganhar forma' },
    { id: 'infancia', name: 'Infância', icon: 'sprout', goal: 'a fase Adolescente' },
    { id: 'juventude', name: 'Juventude', icon: 'compass', goal: 'a fase Adulto' },
    { id: 'maturidade', name: 'Maturidade', icon: 'tree', goal: 'a fase Sabedoria' }
  ];

  const LEVELS = [
    { id: 'basico', label: 'Básico', pts: 1 },
    { id: 'intermediario', label: 'Intermediário', pts: 2 },
    { id: 'avancado', label: 'Avançado', pts: 3 },
    { id: 'fluente', label: 'Fluente', pts: 4 },
    { id: 'nativo', label: 'Nativo', pts: 5 }
  ];

  const LANGS = [
    'Português', 'Inglês', 'Espanhol', 'Francês', 'Alemão',
    'Italiano', 'Libras', 'Japonês', 'Mandarim', 'Árabe'
  ];

  const EDU = {
    fundamental: [
      { id: 'completo', label: 'Completo', done: true },
      { id: 'cursando', label: 'Ainda estou estudando' },
      { id: 'incompleto', label: 'Comecei e não terminei' },
      { id: 'nao', label: 'Não fiz' }
    ],
    medio: [
      { id: 'completo', label: 'Completo', done: true },
      { id: 'tecnico', label: 'Completo, com curso técnico', done: true },
      { id: 'eja', label: 'Completo pelo supletivo (EJA)', done: true },
      { id: 'cursando', label: 'Ainda estou estudando' },
      { id: 'incompleto', label: 'Comecei e não terminei' },
      { id: 'nao', label: 'Não fiz' }
    ],
    superior: [
      { id: 'nao', label: 'Não fiz' },
      { id: 'cursando', label: 'Estou cursando' },
      { id: 'incompleto', label: 'Comecei e não terminei' },
      { id: 'graduacao', label: 'Graduação completa', done: true },
      { id: 'tecnologo', label: 'Tecnólogo completo', done: true },
      { id: 'pos', label: 'Pós-graduação ou MBA', done: true, high: true },
      { id: 'mestrado', label: 'Mestrado', done: true, high: true },
      { id: 'doutorado', label: 'Doutorado', done: true, high: true }
    ]
  };

  // type: text | choice | lang1 | langs | auto (preenchida no início)
  const QUESTIONS = [
    { id: 'nome', chapter: 0, req: true, type: 'auto', title: 'Seu nome' },
    { id: 'nascimento', chapter: 0, req: true, type: 'auto', title: 'Seu ano de nascimento' },
    { id: 'local_nascimento', chapter: 0, req: true, type: 'text', title: 'Em que cidade e país você nasceu?',
      placeholder: 'Ex.: Recife, Brasil' },
    { id: 'idioma_materno', chapter: 0, req: true, type: 'lang1', title: 'Qual é o seu idioma materno?',
      help: 'A língua em que você aprendeu a falar.' },

    { id: 'onde_cresceu', chapter: 1, req: true, type: 'text', title: 'Onde você passou a infância?',
      placeholder: 'Cidade, bairro, casa… o que lembrar' },
    { id: 'fundamental', chapter: 1, req: true, type: 'choice', edu: 'fundamental',
      title: 'Como foi o ensino fundamental?', help: 'Os primeiros anos de escola.' },
    { id: 'lembranca_infancia', chapter: 1, req: true, type: 'text',
      title: 'Qual lembrança de infância vem primeiro à sua cabeça?',
      placeholder: 'Um cheiro, uma brincadeira, um lugar, uma pessoa…' },
    { id: 'familia', chapter: 1, req: false, type: 'text',
      title: 'Quem estava com você na infância?', help: 'Família ou quem cuidou de você.' },

    { id: 'medio', chapter: 2, req: true, type: 'choice', edu: 'medio', title: 'Como foi o ensino médio?' },
    { id: 'idiomas', chapter: 2, req: true, type: 'langs',
      title: 'Você fala outros idiomas além do materno?', help: 'Escolha o idioma e o seu nível.' },
    { id: 'primeiro_trabalho', chapter: 2, req: true, type: 'text',
      title: 'Qual foi o seu primeiro trabalho ou responsabilidade fora de casa?',
      placeholder: 'Ex.: ajudei na loja da família, estágio, venda de doces…' },
    { id: 'sonho_jovem', chapter: 2, req: false, type: 'text',
      title: 'O que você sonhava ser quando era adolescente?' },

    { id: 'superior', chapter: 3, req: true, type: 'choice', edu: 'superior',
      title: 'Como foi (ou está sendo) o ensino superior?' },
    { id: 'ocupacao', chapter: 3, req: true, type: 'text',
      title: 'O que você faz hoje?', help: 'Trabalho, negócios, estudos… o que ocupa seus dias.',
      placeholder: 'Ex.: tenho uma loja online e estudo design' },
    { id: 'habilidade', chapter: 3, req: true, type: 'text',
      title: 'Uma coisa que você sabe fazer muito bem', placeholder: 'Pode ser qualquer coisa!' },
    { id: 'conquista', chapter: 3, req: true, type: 'text', title: 'Qual foi a sua maior conquista até agora?' },
    { id: 'objetivo', chapter: 3, req: true, type: 'text',
      title: 'Qual é o seu principal objetivo para os próximos anos?' },
    { id: 'cursos', chapter: 3, req: false, type: 'text', title: 'Cursos e certificações que você já fez',
      placeholder: 'Um por linha, se quiser' }
  ];

  const STATUS = {
    answered: { label: 'Sei', icon: 'check-circle' },
    unknown: { label: 'Não sei', icon: 'help' },
    forgot: { label: 'Não lembro', icon: 'clock' }
  };

  const BADGES = [
    { id: 'faisca', icon: 'sparkle', title: 'Ponto de partida', desc: 'Você acendeu a sua chama.',
      test: (c) => c.hasProfile },
    { id: 'raizes', icon: 'tree', title: 'Raízes', desc: 'Contou onde nasceu e onde cresceu.', acc: 'coracao',
      test: (c) => c.ok('local_nascimento') && c.ok('onde_cresceu') },
    { id: 'mochila', icon: 'backpack', title: 'Base escolar', desc: 'Ensino fundamental completo.', acc: 'mochila',
      test: (c) => c.edu.fundamental > 0 },
    { id: 'oculos', icon: 'glasses', title: 'Ensino médio', desc: 'Ensino médio completo.', acc: 'oculos',
      test: (c) => c.edu.medio > 0 },
    { id: 'capelo', icon: 'cap', title: 'Graduação', desc: 'Ensino superior completo.', acc: 'capelo',
      test: (c) => c.edu.superior > 0 },
    { id: 'estrelas', icon: 'star', title: 'Pós-graduação', desc: 'Pós-graduação, mestrado ou doutorado.',
      acc: 'estrelas', test: (c) => c.edu.superior > 1 },
    { id: 'bilingue', icon: 'globe', title: 'Bilíngue', desc: 'Fala pelo menos 2 idiomas.', acc: 'globo',
      test: (c) => c.languages.length >= 2 },
    { id: 'poliglota', icon: 'chat', title: 'Poliglota', desc: 'Fala 3 idiomas ou mais.',
      test: (c) => c.languages.length >= 3 },
    { id: 'profissional', icon: 'briefcase', title: 'Atuação', desc: 'Contou o que faz hoje.', acc: 'gravata',
      test: (c) => c.ok('ocupacao') },
    { id: 'narrador', icon: 'book', title: 'Narrador', desc: 'Contou 5 lembranças de anos da sua vida.',
      test: (c) => c.memories >= 5 },
    { id: 'medalha', icon: 'medal', title: 'Memória ativa', desc: '10 anos da sua vida com lembranças.',
      acc: 'medalha', test: (c) => c.yearsFilled >= 10 },
    { id: 'espelho', icon: 'mirror', title: 'Espelho honesto', desc: 'Admitiu 3 vezes "não sei" ou "não lembro".',
      test: (c) => c.gaps >= 3 },
    { id: 'leve', icon: 'feather', title: 'Mente leve', desc: 'Resolveu 5 pensamentos que estavam com o avatar.',
      test: (c) => c.thoughtsDone >= 5 },
    { id: 'sabedoria', icon: 'flame', title: 'Chama completa', desc: 'Chegou à fase Sabedoria.',
      test: (c) => c.stage >= 4 }
  ];

  const questionById = (id) => QUESTIONS.find((q) => q.id === id);

  function todayStr(d) {
    const t = d || new Date();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const day = String(t.getDate()).padStart(2, '0');
    return t.getFullYear() + '-' + m + '-' + day;
  }

  /* Lê os dados salvos e calcula tudo o que o avatar precisa mostrar. */
  function compute(state) {
    const p = state.profile;
    const cur = new Date().getFullYear();
    const today = todayStr();

    // respostas efetivas (nome e nascimento vêm do perfil)
    const eff = Object.assign({}, state.answers);
    if (p) {
      eff.nome = { status: 'answered', value: p.name, at: p.createdAt };
      eff.nascimento = { status: 'answered', value: p.birthYear, at: p.createdAt };
    }
    const ok = (id) => !!eff[id] && eff[id].status === 'answered';

    // capítulos e fase
    const chapters = CHAPTERS.map((ch, i) => {
      const qs = QUESTIONS.filter((q) => q.chapter === i).map((q) => ({ q, a: eff[q.id] || null }));
      const reqs = qs.filter((x) => x.q.req);
      const reqDone = reqs.filter((x) => x.a && x.a.status === 'answered').length;
      return Object.assign({}, ch, { index: i, qs, reqTotal: reqs.length, reqDone, done: reqDone === reqs.length });
    });
    let rawStage = 0;
    while (rawStage < chapters.length && chapters[rawStage].done) rawStage += 1;
    const stage = Math.max(rawStage, state.seenStage || 0);
    const chapter = chapters[Math.min(stage, chapters.length - 1)];
    const finished = stage >= STAGES.length - 1;

    // próxima pergunta sugerida
    let nextQ = null;
    if (!finished) {
      const own = chapter.qs;
      nextQ =
        own.find((x) => x.q.req && !x.a) ||
        own.find((x) => x.q.req && x.a && x.a.status !== 'answered') ||
        own.find((x) => !x.a) ||
        null;
    }
    if (!nextQ) nextQ = QUESTIONS.map((q) => ({ q, a: eff[q.id] || null })).find((x) => !x.a) || null;

    // contagens do espelho
    const counts = { answered: 0, unknown: 0, forgot: 0, pending: 0, total: QUESTIONS.length };
    QUESTIONS.forEach((q) => {
      const a = eff[q.id];
      if (!a) counts.pending += 1;
      else counts[a.status] += 1;
    });
    const forgotYears = Object.keys(state.yearFlags || {}).filter((y) => state.yearFlags[y] === 'forgot');

    // idiomas
    const languages = [];
    const seen = new Set();
    const addLang = (lang, level) => {
      const k = String(lang).trim().toLowerCase();
      if (!k || seen.has(k)) return;
      seen.add(k);
      languages.push({ lang: String(lang).trim(), level });
    };
    if (ok('idioma_materno')) addLang(eff.idioma_materno.value, 'nativo');
    if (ok('idiomas')) (eff.idiomas.value || []).forEach((l) => addLang(l.lang, l.level));

    // escolaridade
    const eduLevel = (key) => {
      if (!ok(key)) return 0;
      const opt = EDU[key].find((o) => o.id === eff[key].value);
      if (!opt || !opt.done) return 0;
      return opt.high ? 2 : 1;
    };
    const edu = { fundamental: eduLevel('fundamental'), medio: eduLevel('medio'), superior: eduLevel('superior') };
    let eduPts = 0;
    let eduText = 'Ainda sem respostas';
    if (edu.fundamental) { eduPts = 1; eduText = 'Ensino fundamental'; }
    if (edu.fundamental && edu.medio) { eduPts = 2; eduText = 'Ensino médio'; }
    if (edu.medio && edu.superior) { eduPts = 3; eduText = 'Ensino superior'; }
    if (edu.superior > 1) { eduPts = 4; eduText = 'Pós-graduação ou mais'; }

    // linha do tempo
    const byYear = {};
    let memories = 0;
    state.entries.forEach((e) => {
      (byYear[e.year] = byYear[e.year] || []).push(e);
      memories += 1;
    });
    let yearsFilled = 0;
    let minYear = p ? p.birthYear : cur;
    let maxYear = cur + 10;
    Object.keys(byYear).forEach((y) => {
      minYear = Math.min(minYear, Number(y));
      maxYear = Math.max(maxYear, Number(y));
    });
    if (p) for (let y = p.birthYear; y <= cur; y += 1) if (byYear[y]) yearsFilled += 1;
    const yearsTotal = p ? cur - p.birthYear + 1 : 0;

    // pensamentos que o avatar está guardando
    const rank = (t) => (t.due ? (t.due <= today ? 0 : 1) : 2);
    const pending = state.thoughts
      .filter((t) => !t.done)
      .sort((a, b) => {
        const d = rank(a) - rank(b);
        if (d) return d;
        if (a.due && b.due) return a.due < b.due ? -1 : a.due > b.due ? 1 : 0;
        return b.createdAt - a.createdAt;
      });
    const thoughtsDone = state.thoughts.filter((t) => t.done).length;

    // selos
    const gaps = counts.unknown + counts.forgot + forgotYears.length;
    const ctx = { hasProfile: !!p, ok, edu, languages, memories, yearsFilled, gaps, thoughtsDone, stage };
    const badges = BADGES.map((b) => Object.assign({}, b, { earned: !!p && b.test(ctx) }));
    const acc = {};
    badges.forEach((b) => {
      if (b.acc && b.earned) acc[b.acc] = true;
    });

    // habilidades
    const langPts = languages.reduce((s, l) => s + (LEVELS.find((x) => x.id === l.level) || LEVELS[0]).pts, 0);
    const skills = [
      { id: 'estudos', icon: 'book', label: 'Estudos', value: eduPts / 4, text: eduText },
      { id: 'idiomas', icon: 'globe', label: 'Idiomas', value: Math.min(1, langPts / 12),
        text: languages.length ? languages.length + (languages.length === 1 ? ' idioma' : ' idiomas') : 'Ainda sem respostas' },
      { id: 'memoria', icon: 'calendar', label: 'Memória da vida', value: yearsTotal ? yearsFilled / yearsTotal : 0,
        text: yearsFilled + ' de ' + yearsTotal + ' anos' },
      { id: 'conhecimento', icon: 'mirror', label: 'Autoconhecimento', value: counts.answered / counts.total,
        text: counts.answered + ' de ' + counts.total + ' respostas' },
      { id: 'leveza', icon: 'feather', label: 'Mente leve', value: Math.min(1, thoughtsDone / 10),
        text: thoughtsDone + (thoughtsDone === 1 ? ' pensamento resolvido' : ' pensamentos resolvidos') }
    ];

    // humor do avatar: depende de quando você mexeu nele pela última vez
    let last = 0;
    Object.keys(state.answers).forEach((k) => (last = Math.max(last, state.answers[k].at || 0)));
    state.entries.forEach((e) => (last = Math.max(last, e.updatedAt || e.createdAt || 0)));
    state.thoughts.forEach((t) => (last = Math.max(last, t.doneAt || t.createdAt || 0)));
    const daysSince = last ? Math.floor((Date.now() - last) / 86400000) : 0;
    const mood = daysSince <= 2 ? 'happy' : daysSince <= 6 ? 'curious' : 'sleepy';

    return {
      cur, today, stage, rawStage, stageName: STAGES[stage].name, blurb: STAGES[stage].blurb, finished,
      chapters, chapter, nextQ, counts, forgotYears, languages, edu, byYear, memories, yearsFilled, yearsTotal,
      minYear, maxYear, pending, thoughtsDone, badges, acc, skills, mood, daysSince, eff
    };
  }

  root.Journey = {
    STAGES, CHAPTERS, LEVELS, LANGS, EDU, QUESTIONS, STATUS, BADGES, questionById, todayStr, compute
  };
})(typeof window !== 'undefined' ? window : globalThis);
