/* Salvamento dos dados. Tudo fica no próprio aparelho (localStorage).
 * As regras do jogo (fase, selos, habilidades) ficam em journey.js. */
(function (root) {
  'use strict';

  const KEY = 'mascote-da-vida.v2';
  const HORIZON = 10; // anos de futuro na linha do tempo
  const COLORS = [
    { id: '#6c7bff', label: 'Índigo' },
    { id: '#2fae8a', label: 'Esmeralda' },
    { id: '#e0983c', label: 'Âmbar' },
    { id: '#d9556b', label: 'Rubi' },
    { id: '#3aa6c7', label: 'Ciano' },
    { id: '#8a90a6', label: 'Grafite' }
  ];
  // cores da primeira versão, convertidas para a paleta nova
  // silhueta do avatar (mais formas podem ser adicionadas aqui e em mascot.js)
  const FORMS = [
    { id: 'feminina', label: 'Feminina' },
    { id: 'neutra', label: 'Neutra' }
  ];

  const LEGACY_COLORS = {
    '#7c5cff': '#6c7bff', '#ff7a59': '#d9556b', '#35c28b': '#2fae8a',
    '#ffb938': '#e0983c', '#3fa9f5': '#3aa6c7', '#ff6fae': '#d9556b'
  };

  const J = root.Journey;
  let state = null;
  let memoryOnly = null; // plano B se o navegador bloquear o salvamento
  let persistent = true;

  const currentYear = () => new Date().getFullYear();
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const emptyState = () => ({
    version: 2, profile: null, answers: {}, entries: [], yearFlags: {}, thoughts: [], seenStage: 0
  });

  function readRaw() {
    try {
      const raw = root.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      persistent = false;
      return memoryOnly;
    }
  }

  function save() {
    try {
      root.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      persistent = false;
      memoryOnly = state;
    }
  }

  function load() {
    const saved = readRaw();
    state = (saved && sanitize(saved)) || emptyState();
    return state;
  }

  /* ---------- validação (também usada na importação de backup) ---------- */

  function cleanAnswer(q, a) {
    if (!a || !['answered', 'unknown', 'forgot'].includes(a.status)) return null;
    const out = { status: a.status, at: Number(a.at) || Date.now() };
    if (a.status !== 'answered') return out;
    if (q.type === 'text') {
      const v = String(a.value || '').trim().slice(0, 2000);
      if (!v) return null;
      out.value = v;
    } else if (q.type === 'lang1') {
      const v = String(a.value || '').trim().slice(0, 40);
      if (!v) return null;
      out.value = v;
    } else if (q.type === 'choice') {
      if (!J.EDU[q.edu].some((o) => o.id === a.value)) return null;
      out.value = a.value;
    } else if (q.type === 'langs') {
      if (!Array.isArray(a.value)) return null;
      out.value = a.value
        .filter((l) => l && String(l.lang || '').trim() && J.LEVELS.some((x) => x.id === l.level))
        .slice(0, 30)
        .map((l) => ({ lang: String(l.lang).trim().slice(0, 40), level: l.level }));
    } else {
      return null;
    }
    return out;
  }

  function sanitize(data) {
    if (!data || typeof data !== 'object') return null;
    const out = emptyState();
    const cur = currentYear();
    const p = data.profile;
    if (p) {
      const birth = Number(p.birthYear);
      if (!Number.isInteger(birth) || birth < 1900 || birth > cur) return null;
      out.profile = {
        name: String(p.name || '').trim().slice(0, 30) || 'Você',
        color: COLORS.some((c) => c.id === (LEGACY_COLORS[p.color] || p.color)) ? LEGACY_COLORS[p.color] || p.color : COLORS[0].id,
        form: p.form === 'feminina' ? 'feminina' : 'neutra',
        birthYear: birth,
        createdAt: Number(p.createdAt) || Date.now()
      };
    }
    J.QUESTIONS.forEach((q) => {
      if (q.type === 'auto' || !data.answers) return;
      const a = cleanAnswer(q, data.answers[q.id]);
      if (a) out.answers[q.id] = a;
    });
    (Array.isArray(data.entries) ? data.entries : []).forEach((e) => {
      const year = Number(e && e.year);
      if (!e || typeof e.text !== 'string' || !e.text.trim() || !Number.isInteger(year)) return;
      out.entries.push({
        id: String(e.id || newId()),
        year,
        text: e.text.trim().slice(0, 3000),
        createdAt: Number(e.createdAt) || Date.now(),
        updatedAt: Number(e.updatedAt) || Number(e.createdAt) || Date.now()
      });
    });
    Object.keys(data.yearFlags || {}).forEach((y) => {
      if (Number.isInteger(Number(y)) && data.yearFlags[y] === 'forgot') out.yearFlags[y] = 'forgot';
    });
    (Array.isArray(data.thoughts) ? data.thoughts : []).forEach((t) => {
      if (!t || typeof t.text !== 'string' || !t.text.trim()) return;
      out.thoughts.push({
        id: String(t.id || newId()),
        text: t.text.trim().slice(0, 1000),
        due: /^\d{4}-\d{2}-\d{2}$/.test(t.due || '') ? t.due : null,
        done: !!t.done,
        createdAt: Number(t.createdAt) || Date.now(),
        doneAt: t.done ? Number(t.doneAt) || Date.now() : null
      });
    });
    out.seenStage = Math.max(0, Math.min(J.STAGES.length - 1, Number(data.seenStage) || 0));
    return out;
  }

  /* ---------- alterações ---------- */

  function setProfile(patch) {
    state.profile = Object.assign({ createdAt: Date.now() }, state.profile, patch);
    save();
  }

  function setAnswer(id, status, value) {
    const q = J.questionById(id);
    const a = cleanAnswer(q, { status, value, at: Date.now() });
    if (!a) return false;
    state.answers[id] = a;
    save();
    return true;
  }

  function clearAnswer(id) {
    delete state.answers[id];
    save();
  }

  function addEntry(year, text) {
    const now = Date.now();
    const e = { id: newId(), year, text: text.trim(), createdAt: now, updatedAt: now };
    state.entries.push(e);
    delete state.yearFlags[year]; // se contou algo, o ano deixa de ser "não lembro"
    save();
    return e;
  }

  function updateEntry(id, patch) {
    const e = state.entries.find((x) => x.id === id);
    if (!e) return;
    Object.assign(e, patch, { updatedAt: Date.now() });
    if (patch.year != null) delete state.yearFlags[patch.year];
    save();
  }

  function deleteEntry(id) {
    state.entries = state.entries.filter((x) => x.id !== id);
    save();
  }

  function setYearForgot(year, on) {
    if (on) state.yearFlags[year] = 'forgot';
    else delete state.yearFlags[year];
    save();
  }

  function addThought(text, due) {
    const t = { id: newId(), text: text.trim(), due: due || null, done: false, createdAt: Date.now(), doneAt: null };
    state.thoughts.push(t);
    save();
    return t;
  }

  function setThoughtDone(id, done) {
    const t = state.thoughts.find((x) => x.id === id);
    if (!t) return;
    t.done = done;
    t.doneAt = done ? Date.now() : null;
    save();
  }

  function deleteThought(id) {
    state.thoughts = state.thoughts.filter((x) => x.id !== id);
    save();
  }

  function markStageSeen(stage) {
    state.seenStage = Math.max(state.seenStage || 0, stage);
    save();
  }

  function reset() {
    state = emptyState();
    save();
  }

  /* ---------- backup ---------- */

  function exportJSON() {
    return JSON.stringify(
      { app: 'meu-mascote-da-vida', exportedAt: new Date().toISOString(), ...state },
      null,
      2
    );
  }

  function importJSON(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error('Este arquivo não é um backup válido.');
    }
    const clean = sanitize(data);
    if (!clean || !clean.profile) throw new Error('Este arquivo não parece um backup do mascote.');
    state = clean;
    save();
  }

  root.Store = {
    COLORS, FORMS, HORIZON, currentYear, load, save,
    get state() { return state; },
    get persistent() { return persistent; },
    setProfile, setAnswer, clearAnswer, addEntry, updateEntry, deleteEntry, setYearForgot,
    addThought, setThoughtDone, deleteThought, markStageSeen, reset, exportJSON, importJSON,
    compute: () => J.compute(state)
  };
})(typeof window !== 'undefined' ? window : globalThis);
