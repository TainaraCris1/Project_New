/* Telas e interações. Os dados ficam em store.js e as regras em journey.js. */
(function () {
  'use strict';

  const S = window.Store;
  const J = window.Journey;
  const M = window.Mascot;
  const I = (name, size, cls) => window.Icons.svg(name, size, cls);
  const app = document.getElementById('app');
  const overlayRoot = document.getElementById('overlay-root');
  const toastRoot = document.getElementById('toast-root');

  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
  const fmtDate = (s) => (s ? s.split('-').reverse().join('/') : '');
  const levelLabel = (id) => (J.LEVELS.find((l) => l.id === id) || J.LEVELS[0]).label;

  /* ---------- estado só da tela (não é salvo) ---------- */
  let view = 'avatar';
  let cloudOpen = false;
  let cloudIdx = 0;
  let onlyEmpty = false;
  let scrollToNow = false;
  let obColor = S.COLORS[0].id;
  let obForm = 'feminina';
  let sheet = null; // 'question' | 'thoughts' | 'year' | 'entry' | 'celebrate'
  let qd = null; // rascunho da pergunta
  let ed = null; // rascunho da lembrança de um ano
  let td = { text: '', due: '' }; // rascunho do pensamento
  let yearOpen = null;
  let cel = null;

  const PROMPTS_PAST = [
    'Onde eu morava?', 'Quem estava por perto?', 'O que eu estava fazendo?',
    'O que eu aprendi?', 'Qual foi o maior desafio?', 'Do que eu me orgulho?'
  ];
  const PROMPTS_FUTURE = [
    'O que eu quero que aconteça?', 'Onde eu quero estar?',
    'O que preciso fazer até lá?', 'Quem eu quero ao meu lado?'
  ];

  /* ---------- utilitários de tela ---------- */

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(() => el.remove(), 2700);
  }

  function ageLabel(year, d) {
    const birth = S.state.profile.birthYear;
    if (year === birth) return 'ano em que você nasceu';
    if (year < birth) return 'antes de você nascer';
    if (year < d.cur) return plural(year - birth, 'ano', 'anos') + ' de idade';
    if (year === d.cur) return 'este ano';
    return 'daqui a ' + plural(year - d.cur, 'ano', 'anos');
  }

  function dueLabel(due, today) {
    if (!due) return '';
    if (due < today) return 'Atrasado desde ' + fmtDate(due);
    if (due === today) return 'Para hoje';
    return 'Para ' + fmtDate(due);
  }

  function answerText(q, a) {
    if (!a) return '';
    if (a.status === 'unknown') return 'Não sei';
    if (a.status === 'forgot') return 'Não lembro';
    if (q.type === 'choice') return (J.EDU[q.edu].find((o) => o.id === a.value) || {}).label || '';
    if (q.type === 'langs') {
      return a.value.length
        ? a.value.map((l) => l.lang + ' (' + levelLabel(l.level) + ')').join(', ')
        : 'Só o idioma materno';
    }
    return String(a.value);
  }

  function mascotSVG(d, stage) {
    return M.render({
      stage: stage == null ? d.stage : stage,
      color: S.state.profile.color,
      form: S.state.profile.form,
      mood: d.mood,
      acc: d.acc
    });
  }

  /* ---------- registrar mudanças e comemorar ---------- */

  function commit(change, okMsg) {
    const before = S.compute();
    change();
    const after = S.compute();
    const fresh = after.badges.filter((b, i) => b.earned && !before.badges[i].earned);
    const evolved = after.rawStage > S.state.seenStage;
    if (evolved) S.markStageSeen(after.rawStage);
    render();
    if (evolved) {
      toastRoot.innerHTML = '';
      cel = { stage: after.rawStage, badges: fresh };
      openSheet('celebrate');
    } else {
      if (okMsg) toast(okMsg);
      fresh.forEach((b, i) => setTimeout(() => toast('Novo selo: ' + b.title), 900 + i * 2800));
    }
    return after;
  }

  /* ---------- boas-vindas ---------- */

  function swatches(selected, action) {
    return S.COLORS.map(
      (c) => `<button type="button" class="swatch" style="background:${c.id}" data-action="${action}" data-v="${c.id}"
        aria-label="${c.label}" aria-pressed="${c.id === selected}"></button>`
    ).join('');
  }

  function formPicker(selected, action) {
    return `<div class="pills">${S.FORMS.map(
      (f) => `<button type="button" class="pill" aria-pressed="${f.id === selected}" data-action="${action}" data-v="${f.id}">${f.label}</button>`
    ).join('')}</div>`;
  }

  function onboardingHTML() {
    const cur = S.currentYear();
    return `<main class="view welcome" style="--mascot:${obColor}">
      <div class="mascot" id="flame-preview">${M.render({ stage: 0, color: obColor })}</div>
      <div class="stack">
        <h1>Tudo começa com uma chama</h1>
        <p class="muted">Conforme você registra a sua história, ela ganha forma e se torna o seu avatar:
        um espelho do que você sabe, lembra e quer fazer.</p>
      </div>
      <form data-form="onboard" class="stack" novalidate>
        <div><label for="f-name">Como você quer ser chamado?</label>
          <input id="f-name" type="text" maxlength="30" autocomplete="given-name" placeholder="Seu nome ou apelido"></div>
        <div><label for="f-birth">Em que ano você nasceu?</label>
          <input id="f-birth" type="number" inputmode="numeric" min="1900" max="${cur}" placeholder="Ex.: 1990"></div>
        <div><label>Silhueta do avatar</label>
          <div id="ob-forms">${formPicker(obForm, 'ob-form')}</div>
          <p class="small muted" style="margin-top:6px">Define como a chama vai ganhar forma. Dá para mudar depois no Perfil.</p></div>
        <div><label>Cor do avatar</label>
          <div class="swatches" id="ob-swatches">${swatches(obColor, 'ob-color')}</div></div>
        <p class="error" id="f-err" role="alert" hidden></p>
        <button class="btn block" type="submit">Acender a chama</button>
      </form>
      <p class="privacy">${I('lock', 16)}<span>Seus dados ficam só neste aparelho. Nada é enviado para a internet.</span></p>
    </main>`;
  }

  /* ---------- avatar (tela inicial) ---------- */

  function statusMessage(d) {
    if (d.mood === 'sleepy') return `Faz ${plural(d.daysSince, 'dia', 'dias')} desde o último registro. Retome de onde parou.`;
    if (d.finished) return 'Última fase concluída. Continue registrando anos e pensamentos.';
    const left = d.chapter.reqTotal - d.chapter.reqDone;
    return `Faltam ${plural(left, 'resposta', 'respostas')} do capítulo ${d.chapter.name} para ${d.chapter.goal}.`;
  }

  function cloudHTML(d) {
    const n = d.pending.length;
    if (!n) {
      return `<div class="panel cloud" role="status">
        <span class="eyebrow">Pensamento guardado</span>
        <p>Nenhum pensamento guardado. Quando algo ocupar a sua mente, deixe comigo.</p>
        <div class="row"><button class="btn small" data-action="open-thoughts">Registrar pensamento</button></div>
      </div>`;
    }
    const t = d.pending[cloudIdx % n];
    return `<div class="panel cloud" role="status">
      <span class="eyebrow">Lembre agora${n > 1 ? ` · ${(cloudIdx % n) + 1} de ${n}` : ''}</span>
      <p class="cloud-text">${esc(t.text)}</p>
      ${t.due ? `<p class="small muted">${dueLabel(t.due, d.today)}</p>` : ''}
      <div class="row wrap">
        <button class="btn small" data-action="cloud-done" data-id="${t.id}">${I('check', 16)} Resolvido</button>
        ${n > 1 ? '<button class="btn small ghost" data-action="cloud-next">Próximo</button>' : ''}
        <button class="btn small ghost" data-action="open-thoughts">Ver todos</button>
      </div>
    </div>`;
  }

  function avatarHTML(d) {
    const p = S.state.profile;
    const nq = d.nextQ;
    const pct = d.finished ? 100 : Math.round((d.chapter.reqDone / d.chapter.reqTotal) * 100);
    const earned = d.badges.filter((b) => b.earned);
    return `<main class="view stack" style="--mascot:${p.color}">
      ${S.persistent ? '' : '<p class="notice">Este navegador não está deixando salvar. Use o backup (aba Perfil) para não perder nada.</p>'}
      <section class="card stage">
        ${cloudOpen ? cloudHTML(d) : `<div class="panel" role="status"><span class="eyebrow">Situação</span>${statusMessage(d)}</div>`}
        <button class="mascot" data-action="tap-avatar" aria-label="Toque no avatar para ver os pensamentos que ele guarda">
          ${mascotSVG(d)}
          ${d.pending.length ? `<span class="thought-dot">${I('cloud', 14)} ${d.pending.length}</span>` : ''}
        </button>
        <div class="mascot-name">${esc(p.name)} <span class="badge">${esc(d.stageName)}</span></div>
        <p class="muted small">${esc(d.blurb)}</p>
        ${d.finished ? '' : `<div class="stage-progress">
          <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"
            aria-label="Progresso para a próxima fase"><i style="width:${pct}%"></i></div>
          <span class="muted small">${d.chapter.name}: ${d.chapter.reqDone} de ${d.chapter.reqTotal} respostas essenciais</span>
        </div>`}
      </section>

      ${nq ? `<button class="card next" data-action="open-question" data-id="${nq.q.id}">
        <span class="eyebrow">Próxima pergunta</span>
        <b>${esc(nq.q.title)}</b>
        <span class="btn small">Responder ${I('arrow-right', 16)}</span>
      </button>` : ''}

      <div class="row two">
        <button class="btn secondary block" data-action="open-thoughts">${I('cloud', 18)} Descarregar a mente</button>
        <button class="btn secondary block" data-action="go" data-view="anos">${I('calendar', 18)} Registrar um ano</button>
      </div>

      <div class="chips">
        <div class="stat"><b>${d.counts.answered}/${d.counts.total}</b><span>Respostas</span></div>
        <div class="stat"><b>${d.yearsFilled}/${d.yearsTotal}</b><span>Anos</span></div>
        <div class="stat"><b>${earned.length}/${d.badges.length}</b><span>Selos</span></div>
      </div>

      <section class="card stack">
        <div class="row between"><h2>Selos</h2>
          <button class="btn small ghost" data-action="go" data-view="espelho">Ver espelho</button></div>
        <div class="badge-row">${
          earned.length
            ? earned.map((b) => `<span class="seal">${I(b.icon, 18)}${esc(b.title)}</span>`).join('')
            : '<p class="muted small">Responda as perguntas para ganhar os primeiros selos.</p>'
        }</div>
      </section>
    </main>`;
  }

  /* ---------- jornada (perguntas) ---------- */

  function journeyHTML(d) {
    return `<main class="view stack">
      <div class="stack tight"><h1>Jornada</h1>
        <p class="muted">Cada capítulo reúne perguntas. Responder as essenciais faz o avatar mudar de fase.
        Se não souber ou não lembrar, registre isso e volte depois.</p></div>
      ${d.chapters
        .map((ch) => {
          const pct = Math.round((ch.reqDone / ch.reqTotal) * 100);
          const current = ch.index === Math.min(d.stage, d.chapters.length - 1) && !d.finished;
          return `<section class="card stack ${current ? 'current' : ''}">
            <div class="row between"><h2 class="row">${I(ch.icon, 20)} ${ch.name}</h2>
              <span class="count">${ch.reqDone}/${ch.reqTotal}</span></div>
            <div class="bar"><i style="width:${pct}%"></i></div>
            <div class="stack tight">${ch.qs
              .map(({ q, a }) => {
                const st = a ? J.STATUS[a.status].icon : 'ring';
                const txt = a ? answerText(q, a) : q.req ? 'Pendente' : 'Opcional';
                return `<button class="qrow ${a ? a.status : ''}" ${q.type === 'auto' ? 'disabled' : ''}
                  data-action="open-question" data-id="${q.id}">
                  <span class="qi">${I(st, 22)}</span>
                  <span class="qt"><b>${esc(q.title)}</b><small>${esc(txt)}</small></span>
                </button>`;
              })
              .join('')}</div>
          </section>`;
        })
        .join('')}
    </main>`;
  }

  /* ---------- linha do tempo ---------- */

  function timelineHTML(d) {
    const birth = S.state.profile.birthYear;
    const flags = S.state.yearFlags;
    let rows = '';
    let lastDecade = null;
    for (let y = d.minYear; y <= d.maxYear; y += 1) {
      const list = d.byYear[y] || [];
      const forgot = flags[y] === 'forgot';
      const future = y > d.cur;
      if (onlyEmpty && (future || list.length || forgot)) continue;
      const decade = Math.floor(y / 10) * 10;
      if (decade !== lastDecade) {
        rows += `<h3 class="decade" ${decade <= d.cur && d.cur < decade + 10 ? 'id="decade-now"' : ''}>${decade}s</h3>`;
        lastDecade = decade;
      }
      const cls = ['year-row', list.length ? 'filled' : 'empty', future ? 'future' : '', y === d.cur ? 'now' : '']
        .filter(Boolean)
        .join(' ');
      let preview;
      if (list.length) preview = esc(list[0].text.split('\n')[0]);
      else if (forgot) preview = 'Não lembro deste ano';
      else preview = future ? 'Sem planos registrados' : 'Sem registros';
      rows += `<button class="${cls}" data-action="open-year" data-year="${y}" ${y === d.cur ? 'id="year-now"' : ''}>
        <span class="y">${y}</span>
        <span class="body"><span class="age">${ageLabel(y, d)}</span><span class="preview">${preview}</span></span>
        ${list.length ? `<span class="count">${list.length}</span>` : ''}
        ${y === d.cur ? '<span class="tag">Hoje</span>' : ''}
      </button>`;
    }
    return `<main class="view">
      <div class="stack tight"><h1>Linha do tempo</h1>
        <p class="muted">Cada ano da sua vida, do nascimento até os próximos ${S.HORIZON} anos. Registre o que lembra ou o que espera.
        Se não lembrar, marque isso também.</p></div>
      <div class="toolbar">
        <button class="pill" aria-pressed="${onlyEmpty}" data-action="toggle-empty">Só anos vazios</button>
        <button class="pill" data-action="jump" data-to="start">${I('arrow-up', 16)} Nascimento</button>
        <button class="pill" data-action="jump" data-to="now">Hoje</button>
      </div>
      <p class="muted small">Registros em ${d.yearsFilled} de ${d.yearsTotal} anos (de ${birth} até hoje).</p>
      <div style="margin-top:8px">${rows || '<p class="empty-state">Nenhum ano vazio.</p>'}</div>
    </main>`;
  }

  /* ---------- espelho ---------- */

  function mirrorHTML(d) {
    const forgotAll = d.counts.forgot + d.forgotYears.length;
    const review = [];
    d.chapters.forEach((ch) =>
      ch.qs.forEach(({ q, a }) => {
        if (a && a.status !== 'answered') review.push({ type: 'q', id: q.id, title: q.title, st: a.status });
      })
    );
    d.forgotYears.forEach((y) => review.push({ type: 'y', id: y, title: 'Ano ' + y, st: 'forgot' }));
    const earned = d.badges.filter((b) => b.earned).length;
    return `<main class="view stack">
      <div class="stack tight"><h1>Espelho</h1>
        <p class="muted">O que você sabe, o que não sabe, o que lembra e o que não lembra.</p></div>
      <div class="chips four">
        <div class="stat good"><b>${d.counts.answered}</b><span>Sei</span></div>
        <div class="stat"><b>${d.counts.unknown}</b><span>Não sei</span></div>
        <div class="stat"><b>${forgotAll}</b><span>Não lembro</span></div>
        <div class="stat"><b>${d.counts.pending}</b><span>Pendente</span></div>
      </div>

      <section class="card stack"><h2>Habilidades</h2>
        ${d.skills
          .map(
            (s) => `<div class="skill"><div class="row between"><span>${I(s.icon, 18)} <b>${s.label}</b></span>
              <span class="muted small">${esc(s.text)}</span></div>
              <div class="bar"><i style="width:${Math.round(s.value * 100)}%"></i></div></div>`
          )
          .join('')}
      </section>

      <section class="card stack"><h2>Idiomas</h2>
        ${
          d.languages.length
            ? `<div class="pills">${d.languages
                .map((l) => `<span class="pill static">${esc(l.lang)} · ${levelLabel(l.level)}</span>`)
                .join('')}</div>`
            : '<p class="muted small">Ainda sem respostas. Veja a Jornada.</p>'
        }
      </section>

      <section class="card stack"><h2>Para revisitar</h2>
        ${
          review.length
            ? `<div class="stack tight">${review
                .map(
                  (r) => `<button class="qrow ${r.st}" data-action="${r.type === 'q' ? 'open-question' : 'open-year'}"
                    data-id="${r.id}" data-year="${r.id}">
                    <span class="qi">${I(J.STATUS[r.st].icon, 22)}</span>
                    <span class="qt"><b>${esc(r.title)}</b><small>${J.STATUS[r.st].label}. Toque para tentar de novo</small></span>
                  </button>`
                )
                .join('')}</div>`
            : '<p class="muted small">Nada pendente. Quando você responder "não sei" ou "não lembro", o item aparece aqui.</p>'
        }
      </section>

      <section class="card stack"><div class="row between"><h2>Selos</h2><span class="count">${earned}/${d.badges.length}</span></div>
        <div class="badge-grid">${d.badges
          .map(
            (b) => `<div class="seal-card ${b.earned ? 'on' : ''}">
              <span class="medallion">${I(b.earned ? b.icon : 'lock', 22)}</span>
              <b>${esc(b.title)}</b><small>${esc(b.desc)}</small></div>`
          )
          .join('')}</div>
      </section>
    </main>`;
  }

  /* ---------- perfil ---------- */

  function profileHTML() {
    const p = S.state.profile;
    const cur = S.currentYear();
    return `<main class="view stack" style="--mascot:${p.color}">
      <h1>Perfil</h1>
      <form class="card stack" data-form="profile" novalidate>
        <div><label for="p-name">Seu nome</label>
          <input id="p-name" type="text" maxlength="30" value="${esc(p.name)}"></div>
        <div><label for="p-birth">Ano de nascimento</label>
          <input id="p-birth" type="number" inputmode="numeric" min="1900" max="${cur}" value="${p.birthYear}"></div>
        <div><label>Silhueta do avatar</label>
          ${formPicker(p.form, 'pick-form')}</div>
        <div><label>Cor do avatar</label>
          <div class="swatches" id="p-swatches">${swatches(p.color, 'pick-color')}</div></div>
        <p class="error" id="p-err" role="alert" hidden></p>
        <button class="btn block" type="submit">Salvar</button>
      </form>

      <section class="card stack">
        <h2>Backup</h2>
        <p class="muted small">Seus dados ficam só neste aparelho. Se você limpar os dados do navegador, eles somem.
        Baixe um backup de vez em quando. O mesmo arquivo restaura tudo em outro aparelho.</p>
        <button class="btn secondary block" data-action="export">${I('download', 18)} Baixar backup</button>
        <button class="btn ghost block" data-action="import">${I('upload', 18)} Restaurar de um backup</button>
        <input type="file" id="import-file" accept="application/json,.json" hidden>
      </section>

      <section class="card stack">
        <h2>Instalar no celular</h2>
        <p class="muted small">Abra este endereço no navegador do celular e use a opção
        <b>"Adicionar à tela inicial"</b> do menu. O avatar passa a abrir como um aplicativo.</p>
      </section>

      <section class="card stack">
        <h2>Recomeçar</h2>
        <p class="muted small">Apaga tudo e volta para a chama inicial. Não dá para desfazer.</p>
        <button class="btn danger block" data-action="reset">Apagar tudo</button>
      </section>
    </main>`;
  }

  /* ---------- montagem da tela ---------- */

  const NAV = [
    ['avatar', 'flame', 'Avatar'],
    ['jornada', 'compass', 'Jornada'],
    ['anos', 'calendar', 'Anos'],
    ['espelho', 'mirror', 'Espelho'],
    ['perfil', 'user', 'Perfil']
  ];

  function render() {
    const y = window.scrollY;
    if (!S.state.profile) {
      app.innerHTML = onboardingHTML();
      return;
    }
    const d = S.compute();
    document.documentElement.style.setProperty('--mascot', S.state.profile.color);
    const views = { avatar: avatarHTML, jornada: journeyHTML, anos: timelineHTML, espelho: mirrorHTML, perfil: profileHTML };
    app.innerHTML = `${views[view](d)}
      <nav class="nav" aria-label="Principal"><div class="nav-inner">${NAV.map(
        ([id, ico, label]) =>
          `<button data-action="go" data-view="${id}" ${id === view ? 'aria-current="page"' : ''}>
            ${I(ico, 22)}${label}</button>`
      ).join('')}</div></nav>`;
    if (scrollToNow && view === 'anos') {
      scrollToNow = false;
      const el = document.getElementById('year-now') || document.getElementById('decade-now');
      if (el) el.scrollIntoView({ block: 'center' });
    } else {
      window.scrollTo(0, y);
    }
  }

  /* ---------- janelas (sheets) ---------- */

  function openSheet(name) {
    sheet = name;
    renderSheet();
    document.body.classList.add('lock');
  }

  function closeSheet() {
    sheet = null;
    overlayRoot.innerHTML = '';
    document.body.classList.remove('lock');
  }

  function sheetShell(inner, cls) {
    return `<div class="overlay" data-action="backdrop"><div class="sheet ${cls || ''}" role="dialog" aria-modal="true">
      <div class="grab"></div>${inner}</div></div>`;
  }

  function renderSheet() {
    if (!sheet) return;
    const d = S.compute();
    const map = {
      question: () => questionSheet(),
      thoughts: () => thoughtsSheet(d),
      year: () => yearSheet(d),
      entry: () => entrySheet(d),
      celebrate: () => celebrateSheet(d)
    };
    overlayRoot.innerHTML = map[sheet]();
    const focusEl = overlayRoot.querySelector('[data-autofocus]');
    if (focusEl && sheet !== 'celebrate') focusEl.focus({ preventScroll: true });
  }

  /* --- pergunta --- */

  function openQuestion(id) {
    const q = J.questionById(id);
    if (!q || q.type === 'auto') return;
    const a = S.state.answers[id];
    const has = a && a.status === 'answered';
    qd = { id, text: '', value: null, custom: '', list: [], lang: null, level: null, err: '' };
    if (has) {
      if (q.type === 'text') qd.text = a.value;
      else if (q.type === 'choice') qd.value = a.value;
      else if (q.type === 'lang1') {
        if (J.LANGS.includes(a.value)) qd.value = a.value;
        else qd.custom = a.value;
      } else if (q.type === 'langs') qd.list = a.value.map((l) => Object.assign({}, l));
    }
    openSheet('question');
  }

  function questionSheet() {
    const q = J.questionById(qd.id);
    const a = S.state.answers[q.id];
    let body = '';
    if (q.type === 'text') {
      body = `<textarea id="q-text" rows="5" data-autofocus placeholder="${esc(q.placeholder || 'Escreva do seu jeito…')}">${esc(qd.text)}</textarea>`;
    } else if (q.type === 'choice') {
      body = `<div class="stack tight">${J.EDU[q.edu]
        .map(
          (o) => `<button type="button" class="pill big" aria-pressed="${qd.value === o.id}"
            data-action="q-choice" data-v="${o.id}">${esc(o.label)}</button>`
        )
        .join('')}</div>`;
    } else if (q.type === 'lang1') {
      body = `<div class="pills">${J.LANGS.map(
        (l) => `<button type="button" class="pill" aria-pressed="${qd.value === l}" data-action="q-lang1" data-v="${esc(l)}">${esc(l)}</button>`
      ).join('')}</div>
        <div><label for="q-custom">Outro idioma</label>
        <input id="q-custom" type="text" maxlength="40" value="${esc(qd.custom)}" placeholder="Escreva aqui se não estiver na lista"></div>`;
    } else if (q.type === 'langs') {
      body = `${
        qd.list.length
          ? `<div class="pills">${qd.list
              .map(
                (l, i) => `<span class="pill static">${esc(l.lang)} · ${levelLabel(l.level)}
                  <button type="button" class="x" data-action="lg-del" data-i="${i}" aria-label="Remover ${esc(l.lang)}">${I('x', 14)}</button></span>`
              )
              .join('')}</div>`
          : '<p class="muted small">Nenhum idioma adicionado ainda.</p>'
      }
        <div><label>Idioma</label><div class="pills">${J.LANGS.map(
          (l) => `<button type="button" class="pill" aria-pressed="${qd.lang === l}" data-action="lg-pick" data-v="${esc(l)}">${esc(l)}</button>`
        ).join('')}</div></div>
        <div><label for="q-custom">Outro idioma</label>
        <input id="q-custom" type="text" maxlength="40" value="${esc(qd.custom)}" placeholder="Escreva aqui se não estiver na lista"></div>
        <div><label>Nível</label><div class="pills">${J.LEVELS.map(
          (l) => `<button type="button" class="pill" aria-pressed="${qd.level === l.id}" data-action="lg-level" data-v="${l.id}">${l.label}</button>`
        ).join('')}</div></div>
        <button type="button" class="btn secondary" data-action="lg-add">${I('plus', 18)} Adicionar este idioma</button>`;
    }
    const simple = q.type !== 'langs';
    return sheetShell(`<form data-form="question" class="stack" novalidate>
      <div><h2>${esc(q.title)}</h2>${q.help ? `<p class="muted">${esc(q.help)}</p>` : ''}</div>
      ${body}
      <p class="error" role="alert" ${qd.err ? '' : 'hidden'}>${esc(qd.err)}</p>
      <button class="btn block" type="submit">Registrar resposta</button>
      ${q.type === 'langs' ? '<button type="button" class="btn ghost block" data-action="lg-none">Só falo o meu idioma</button>' : ''}
      ${simple ? `<div class="row two">
        <button type="button" class="btn ghost block" data-action="q-status" data-status="unknown">${I('help', 18)} Não sei</button>
        <button type="button" class="btn ghost block" data-action="q-status" data-status="forgot">${I('clock', 18)} Não lembro</button></div>` : ''}
      <div class="row between">
        <button type="button" class="btn small ghost" data-action="close-sheet">Fechar</button>
        ${a ? '<button type="button" class="btn small danger" data-action="q-clear">Limpar resposta</button>' : ''}
      </div>
    </form>`);
  }

  function saveQuestion() {
    const q = J.questionById(qd.id);
    let value;
    if (q.type === 'text') {
      value = (document.getElementById('q-text') || {}).value || '';
      if (!value.trim()) return fail('Escreva alguma coisa ou use "Não sei" / "Não lembro".');
    } else if (q.type === 'choice') {
      if (!qd.value) return fail('Escolha uma opção.');
      value = qd.value;
    } else if (q.type === 'lang1') {
      value = (qd.custom || '').trim() || qd.value;
      if (!value) return fail('Escolha ou escreva um idioma.');
    } else {
      value = qd.list;
    }
    finishAnswer(() => S.setAnswer(q.id, 'answered', value));
  }

  function fail(msg) {
    qd.err = msg;
    renderSheet();
  }

  function finishAnswer(change) {
    closeSheet();
    commit(change, 'Resposta registrada.');
  }

  /* --- pensamentos --- */

  function thoughtsSheet(d) {
    const done = S.state.thoughts.filter((t) => t.done).sort((a, b) => b.doneAt - a.doneAt);
    return sheetShell(`<div class="stack">
      <div><h2>Descarregar a mente</h2>
        <p class="muted">Registre o que você não quer esquecer ou precisa fazer. O avatar guarda e lembra
        na hora certa, para você poder soltar.</p></div>
      <form data-form="thought" class="stack" novalidate>
        <textarea id="t-text" rows="3" data-autofocus placeholder="Ex.: ligar para o contador, renovar o passaporte…">${esc(td.text)}</textarea>
        <div><label for="t-due">Lembrar em (opcional)</label>
          <input id="t-due" type="date" value="${esc(td.due)}"></div>
        <button class="btn block" type="submit">Registrar</button>
      </form>
      <h3>Guardados (${d.pending.length})</h3>
      ${
        d.pending.length
          ? `<div class="stack tight">${d.pending
              .map(
                (t) => `<div class="thought">
                  <div class="txt">${esc(t.text)}${t.due ? `<small>${dueLabel(t.due, d.today)}</small>` : ''}</div>
                  <button class="icon-btn" data-action="t-done" data-id="${t.id}" aria-label="Marcar como resolvido">${I('check', 18)}</button>
                  <button class="icon-btn" data-action="t-del" data-id="${t.id}" aria-label="Apagar">${I('trash', 18)}</button>
                </div>`
              )
              .join('')}</div>`
          : '<p class="muted small">Nada guardado no momento.</p>'
      }
      ${
        done.length
          ? `<details><summary class="muted">Resolvidos (${done.length})</summary><div class="stack tight" style="margin-top:8px">${done
              .map(
                (t) => `<div class="thought done"><div class="txt">${esc(t.text)}</div>
                  <button class="icon-btn" data-action="t-undo" data-id="${t.id}" aria-label="Voltar para pendente">${I('undo', 18)}</button></div>`
              )
              .join('')}</div></details>`
          : ''
      }
      <button class="btn ghost block" data-action="close-sheet">Fechar</button>
    </div>`);
  }

  /* --- ano da linha do tempo --- */

  function openYear(y) {
    yearOpen = y;
    openSheet('year');
  }

  function yearSheet(d) {
    const y = yearOpen;
    const list = (d.byYear[y] || []).slice().sort((a, b) => a.createdAt - b.createdAt);
    const forgot = S.state.yearFlags[y] === 'forgot';
    return sheetShell(`<div class="stack">
      <div><h2>${y}</h2><p class="muted">${ageLabel(y, d)}</p></div>
      ${
        list.length
          ? `<div class="stack tight">${list
              .map(
                (e) => `<button class="entry" data-action="edit-entry" data-id="${e.id}">
                  <span class="txt">${esc(e.text)}</span>${I('pencil', 16)}</button>`
              )
              .join('')}</div>`
          : `<p class="empty-state">${forgot ? 'Você marcou que não lembra deste ano.' : y > d.cur ? 'Sem planos registrados para este ano.' : 'Sem registros deste ano.'}</p>`
      }
      <button class="btn block" data-action="new-entry">${I('plus', 18)} ${y > d.cur ? 'Registrar o que espero' : 'Registrar uma lembrança'}</button>
      ${
        y <= d.cur && !list.length
          ? `<button class="btn ghost block" data-action="y-forgot">${forgot ? 'Desmarcar "não lembro"' : 'Não lembro deste ano'}</button>`
          : ''
      }
      <button class="btn small ghost" data-action="close-sheet">Fechar</button>
    </div>`);
  }

  function openEntry(entry, year) {
    ed = entry
      ? { id: entry.id, year: entry.year, text: entry.text, err: '' }
      : { id: null, year, text: '', err: '' };
    openSheet('entry');
  }

  function entrySheet(d) {
    const prompts = ed.year > d.cur ? PROMPTS_FUTURE : PROMPTS_PAST;
    return sheetShell(`<form data-form="entry" class="stack" novalidate>
      <div><h2>${ed.id ? 'Editar registro' : ed.year > d.cur ? 'O que você espera' : 'O que você lembra'}</h2>
        <p class="muted">${ed.year} · ${ageLabel(ed.year, d)}</p></div>
      <div><label for="e-year">Ano</label>
        <input id="e-year" type="number" inputmode="numeric" min="${S.state.profile.birthYear}" max="${d.cur + S.HORIZON}" value="${ed.year}"></div>
      <div class="pills">${prompts
        .map((t, i) => `<button type="button" class="pill hint" data-action="e-prompt" data-i="${i}">${esc(t)}</button>`)
        .join('')}</div>
      <textarea id="e-text" rows="6" data-autofocus placeholder="Escreva do seu jeito. Pode ser só uma frase.">${esc(ed.text)}</textarea>
      <p class="error" role="alert" ${ed.err ? '' : 'hidden'}>${esc(ed.err)}</p>
      <button class="btn block" type="submit">Registrar</button>
      <div class="row between">
        <button type="button" class="btn small ghost" data-action="entry-back">Voltar</button>
        ${ed.id ? '<button type="button" class="btn small danger" data-action="e-del">Apagar</button>' : ''}
      </div>
    </form>`);
  }

  /* --- mudança de fase --- */

  function celebrateSheet() {
    const st = J.STAGES[cel.stage];
    const d = S.compute();
    return sheetShell(`
      <div class="stack" style="--mascot:${S.state.profile.color}">
        <span class="eyebrow">${cel.stage === 1 ? 'A chama ganhou forma' : 'Nova fase'}</span>
        <div class="mascot ring">${mascotSVG(d, cel.stage)}</div>
        <h2>${esc(st.name)}</h2>
        <p class="muted">${esc(st.blurb)}</p>
        ${cel.badges.length ? `<div class="badge-row" style="justify-content:center">${cel.badges
          .map((b) => `<span class="seal">${I(b.icon, 18)}${esc(b.title)}</span>`)
          .join('')}</div>` : ''}
        <button class="btn block" data-action="close-sheet">Continuar</button>
      </div>`, 'center');
  }

  /* ---------- eventos ---------- */

  const actions = {
    go(el) {
      view = el.dataset.view;
      if (view === 'anos') scrollToNow = true;
      cloudOpen = false;
      closeSheet();
      render();
      if (view !== 'anos') window.scrollTo(0, 0);
    },
    'ob-color'(el) {
      obColor = el.dataset.v;
      document.getElementById('ob-swatches').innerHTML = swatches(obColor, 'ob-color');
      document.getElementById('flame-preview').innerHTML = M.render({ stage: 0, color: obColor });
      app.firstElementChild.style.setProperty('--mascot', obColor);
    },
    'ob-form'(el) {
      obForm = el.dataset.v;
      document.getElementById('ob-forms').innerHTML = formPicker(obForm, 'ob-form');
    },
    'pick-form'(el) {
      S.setProfile({ form: el.dataset.v });
      render();
    },
    'pick-color'(el) {
      S.setProfile({ color: el.dataset.v });
      render();
    },
    'tap-avatar'() {
      cloudOpen = !cloudOpen;
      render();
      const m = document.querySelector('.mascot');
      if (m) {
        m.classList.add('jump');
        setTimeout(() => m.classList.remove('jump'), 600);
      }
    },
    'cloud-next'() {
      cloudIdx += 1;
      render();
    },
    'cloud-done'(el) {
      cloudIdx = 0;
      commit(() => S.setThoughtDone(el.dataset.id, true), 'Resolvido.');
    },
    'open-thoughts'() {
      td = { text: '', due: '' };
      openSheet('thoughts');
    },
    't-done'(el) {
      commit(() => S.setThoughtDone(el.dataset.id, true), 'Resolvido.');
      renderSheet();
    },
    't-undo'(el) {
      S.setThoughtDone(el.dataset.id, false);
      render();
      renderSheet();
    },
    't-del'(el) {
      S.deleteThought(el.dataset.id);
      render();
      renderSheet();
    },
    'open-question'(el) {
      openQuestion(el.dataset.id);
    },
    'q-choice'(el) {
      qd.value = el.dataset.v;
      qd.err = '';
      renderSheet();
    },
    'q-lang1'(el) {
      qd.value = el.dataset.v;
      qd.custom = '';
      qd.err = '';
      renderSheet();
    },
    'lg-pick'(el) {
      qd.lang = el.dataset.v;
      qd.custom = '';
      renderSheet();
    },
    'lg-level'(el) {
      qd.level = el.dataset.v;
      renderSheet();
    },
    'lg-add'() {
      const lang = (qd.custom || '').trim() || qd.lang;
      if (!lang) return fail('Escolha ou escreva o idioma.');
      if (!qd.level) return fail('Escolha o seu nível nesse idioma.');
      if (!qd.list.some((l) => l.lang.toLowerCase() === lang.toLowerCase())) qd.list.push({ lang, level: qd.level });
      qd.lang = null;
      qd.level = null;
      qd.custom = '';
      qd.err = '';
      renderSheet();
    },
    'lg-del'(el) {
      qd.list.splice(Number(el.dataset.i), 1);
      renderSheet();
    },
    'lg-none'() {
      finishAnswer(() => S.setAnswer(qd.id, 'answered', []));
    },
    'q-status'(el) {
      finishAnswer(() => S.setAnswer(qd.id, el.dataset.status));
    },
    'q-clear'() {
      closeSheet();
      commit(() => S.clearAnswer(qd.id), 'Resposta apagada.');
    },
    'open-year'(el) {
      openYear(Number(el.dataset.year));
    },
    'toggle-empty'() {
      onlyEmpty = !onlyEmpty;
      render();
    },
    jump(el) {
      const target = el.dataset.to === 'now' ? document.getElementById('year-now') : document.querySelector('.year-row');
      if (target) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    },
    'new-entry'() {
      openEntry(null, yearOpen);
    },
    'edit-entry'(el) {
      const e = S.state.entries.find((x) => x.id === el.dataset.id);
      if (e) openEntry(e);
    },
    'e-prompt'(el) {
      const d = S.compute();
      const t = (ed.year > d.cur ? PROMPTS_FUTURE : PROMPTS_PAST)[Number(el.dataset.i)];
      const ta = document.getElementById('e-text');
      ta.value = (ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n' : '') + t + ' ';
      ed.text = ta.value;
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    },
    'e-del'() {
      const y = ed.year;
      S.deleteEntry(ed.id);
      yearOpen = y;
      render();
      openSheet('year');
    },
    'entry-back'() {
      if (yearOpen != null) openSheet('year');
      else closeSheet();
    },
    'y-forgot'() {
      commit(() => S.setYearForgot(yearOpen, S.state.yearFlags[yearOpen] !== 'forgot'));
      closeSheet();
    },
    'close-sheet'() {
      closeSheet();
    },
    backdrop(el, ev) {
      if (ev.target === el && sheet !== 'celebrate') closeSheet();
    },
    export() {
      const blob = new Blob([S.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mascote-da-vida-' + J.todayStr() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('Backup baixado.');
    },
    import() {
      document.getElementById('import-file').click();
    },
    reset() {
      if (!window.confirm('Apagar tudo e voltar para a chama inicial? Isso não pode ser desfeito.')) return;
      S.reset();
      view = 'avatar';
      cloudOpen = false;
      render();
      window.scrollTo(0, 0);
    }
  };

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const fn = actions[el.dataset.action];
    if (fn) fn(el, ev);
  });

  document.addEventListener('submit', (ev) => {
    const form = ev.target.closest('[data-form]');
    if (!form) return;
    ev.preventDefault();
    const kind = form.dataset.form;

    if (kind === 'onboard') {
      const name = document.getElementById('f-name').value.trim();
      const birth = Number(document.getElementById('f-birth').value);
      const err = document.getElementById('f-err');
      const bad = !name ? 'Escreva como você quer ser chamado.'
        : !Number.isInteger(birth) || birth < 1900 || birth > S.currentYear() ? 'Escreva um ano de nascimento válido, entre 1900 e ' + S.currentYear() + '.'
        : '';
      if (bad) {
        err.textContent = bad;
        err.hidden = false;
        return;
      }
      S.setProfile({ name, birthYear: birth, color: obColor, form: obForm });
      view = 'avatar';
      render();
      window.scrollTo(0, 0);
      toast('Chama acesa.');
    } else if (kind === 'profile') {
      const name = document.getElementById('p-name').value.trim();
      const birth = Number(document.getElementById('p-birth').value);
      const err = document.getElementById('p-err');
      const bad = !name ? 'O nome não pode ficar vazio.'
        : !Number.isInteger(birth) || birth < 1900 || birth > S.currentYear() ? 'Ano de nascimento inválido.'
        : '';
      if (bad) {
        err.textContent = bad;
        err.hidden = false;
        return;
      }
      S.setProfile({ name, birthYear: birth });
      render();
      toast('Perfil salvo.');
    } else if (kind === 'question') {
      saveQuestion();
    } else if (kind === 'thought') {
      const text = document.getElementById('t-text').value;
      if (!text.trim()) {
        document.getElementById('t-text').focus();
        return;
      }
      const due = document.getElementById('t-due').value;
      td = { text: '', due: '' };
      commit(() => S.addThought(text, due), 'Registrado. Você pode soltar isso agora.');
      renderSheet();
    } else if (kind === 'entry') {
      const text = document.getElementById('e-text').value;
      const year = Number(document.getElementById('e-year').value);
      const d = S.compute();
      const min = S.state.profile.birthYear;
      const max = d.cur + S.HORIZON;
      if (!text.trim()) ed.err = 'Escreva alguma coisa, nem que seja uma frase.';
      else if (!Number.isInteger(year) || year < min || year > max) ed.err = 'O ano precisa estar entre ' + min + ' e ' + max + '.';
      else ed.err = '';
      if (ed.err) {
        ed.text = text;
        ed.year = Number.isInteger(year) ? year : ed.year;
        renderSheet();
        return;
      }
      const id = ed.id;
      yearOpen = year;
      closeSheet();
      commit(() => (id ? S.updateEntry(id, { year, text: text.trim() }) : S.addEntry(year, text)), 'Registro salvo.');
      if (!sheet) openSheet('year');
    }
  });

  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.id === 'f-name') {
      const grow = 1 + Math.min(t.value.length, 14) * 0.035;
      const box = document.getElementById('flame-preview');
      if (box) box.style.transform = 'scale(' + grow.toFixed(3) + ')';
    } else if (t.id === 'q-text') qd.text = t.value;
    else if (t.id === 'q-custom') qd.custom = t.value;
    else if (t.id === 'e-text') ed.text = t.value;
    else if (t.id === 'e-year') {
      const y = Number(t.value);
      if (Number.isInteger(y)) ed.year = y;
    } else if (t.id === 't-text') td.text = t.value;
    else if (t.id === 't-due') td.due = t.value;
  });

  document.addEventListener('change', (ev) => {
    if (ev.target.id !== 'import-file') return;
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (!window.confirm('Isso substitui tudo o que está neste aparelho pelos dados do backup. Continuar?')) return;
        S.importJSON(String(reader.result));
        view = 'avatar';
        render();
        toast('Backup restaurado.');
      } catch (e) {
        window.alert(e.message);
      }
    };
    reader.readAsText(file);
    ev.target.value = '';
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && sheet && sheet !== 'celebrate') closeSheet();
  });

  /* ---------- início ---------- */

  S.load();
  render();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
