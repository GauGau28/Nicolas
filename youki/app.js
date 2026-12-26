/* MOTEUR : données, règles du jeu, écrans */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const key = (d = new Date()) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return key(d); };
  const gap = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
  const monday = k => add(k, -((toDate(k).getDay() + 6) % 7));
  const nice = (k, o = { weekday: 'long', day: 'numeric', month: 'long' }) => toDate(k).toLocaleDateString('fr-BE', o);
  const mmss = s => Math.floor(s / 60) + ':' + p2(Math.floor(s % 60));
  const plu = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');

  /* ---------- Sauvegarde : appareil + compte ----------
     D = état local, B = dernière version connue du compte.
     Un document est « à envoyer » quand D et B diffèrent. Si un autre appareil a écrit
     entre-temps, les deux versions sont fusionnées : aucune séance n’est écrasée. */
  let LS = 'yuki-academy-v1';
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const HASH = location.hash; let recover = /type=recovery/.test(HASH);
  const CFG = window.YOUKI_SB, SB = !window.claude && CFG && window.supabase ? supabase.createClient(CFG.url, CFG.key, { auth: { storageKey: 'youki-auth' } }) : null;
  const HERE = location.origin + location.pathname;
  let me = null, sending = false, leaving = false, D = {}, B = {}, tried = {}, legacy = new Set(), col = null, net = false, timers = {}, busy = {};
  SB?.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && me && !leaving) location.reload(); if (ev === 'TOKEN_REFRESHED' && me) setTimeout(sync, 0); });
  const clone = x => JSON.parse(JSON.stringify(x));
  const newDog = o => ({ name: 'Youki', breed: 'Shiba Inu', sex: 'f', birth: '2025-10-25', coat: 'blanc', stars: 0, earned: 0, xp: 0, ex: {}, sess: [], days: {}, day: null, week: null, hist: [], tro: {}, wk: {}, own: ['prairie'], eq: { bg: 'prairie' }, mdone: 0, n: 0, okn: 0, time: 0, walks: 0, pauses: 0, ser: [], start: null, ack: null, u: 0, ...o });
  const newMeta = () => ({ dogs: ['yuki'], active: 'yuki', custom: [], sound: true, u: 0 });
  const blank = k => k === 'meta' ? newMeta() : k.startsWith('j-') ? { e: {}, u: 0 } : newDog();
  const defaults = () => { D.meta ||= newMeta(); D['dog-yuki'] ||= newDog(); const y = D['dog-yuki']; if (y.name === 'Yuki') y.name = 'Youki'; if (y.birth === '2025-06') y.birth = '2025-10-25';  };
  const fixActive = () => { if (!D['dog-' + D.meta.active]) D.meta.active = D.meta.dogs.find(i => D['dog-' + i]) || 'yuki'; };
  const local = () => { jset(LS, D); jset(LS + '-base', B); jset(LS + '-envois', tried); };
  const loadLocal = () => { D = jget(LS, {}); const b = jget(LS + '-base', null); B = b || {}; tried = jget(LS + '-envois', {}); legacy = new Set(b ? [] : Object.keys(D).filter(k => D[k].u && !D[k].f)); for (const k in D) delete D[k].f; defaults(); fixActive(); };
  const dirty = k => !!D[k]?.u && D[k].u !== B[k]?.u, pending = () => Object.keys(D).some(dirty) || (SB && me && getQ().length > 0);

  /* Fusion à trois : b = base commune, l = ici, x = l’autre appareil */
  const canon = v => v && typeof v === 'object' ? Array.isArray(v) ? '[' + v.map(canon) + ']' : '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => k + ':' + canon(v[k])) + '}' : String(JSON.stringify(v));
  const same = (a, b) => canon(a) === canon(b), obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const SUM = { '': ['stars', 'earned', 'xp', 'mdone', 'n', 'okn', 'time', 'walks', 'pauses'], ex: ['n', 'ok'], days: ['m', 's', 'k'] };
  function merge(b, l, x, path = []) {
    if (l === undefined) return x; if (x === undefined) return l; if (same(x, b)) return l; if (same(l, b)) return x;
    const key = path.at(-1), top = path[0];
    if (top === 'day' && path.length === 1) { if (!l || !x || l.date !== x.date) return !l || (x && x.date > l.date) ? x : l; return { ...x, done: [...new Set([...x.done, ...l.done])].filter(d => x.ids.includes(d)), sw: Math.max(l.sw, x.sw) }; }
    if (top === 'week' && path.length === 1 && l && x && l.key !== x.key) return l.key > x.key ? l : x;
    if (typeof l === 'number' && typeof x === 'number') {
      if ((path.length === 1 && SUM[''].includes(key)) || top === 'wk' || (path.length === 3 && SUM[top]?.includes(key))) return Math.max(0, x + l - (typeof b === 'number' ? b : 0));
      return key === 'p' || key === 'best' ? Math.max(l, x) : l;
    }
    if (Array.isArray(l) && Array.isArray(x)) {
      const has = a => new Set((Array.isArray(a) ? a : []).map(canon)), hb = has(b), hl = has(l), hx = has(x);
      return [...x.filter(v => !hb.has(canon(v)) || hl.has(canon(v))), ...l.filter(v => !hx.has(canon(v)) && !hb.has(canon(v)))];
    }
    if (obj(l) && obj(x)) {
      const o = {}, bb = obj(b) ? b : {};
      for (const k of new Set([...Object.keys(x), ...Object.keys(l)])) {
        if (!(k in l) && k in bb) { if (!same(x[k], bb[k])) o[k] = x[k]; } else if (!(k in x) && k in bb) { if (!same(l[k], bb[k])) o[k] = l[k]; } else o[k] = merge(bb[k], l[k], x[k], [...path, k]);
      }
      return o;
    }
    return l;
  }
  const tidy = d => { if (d.sess) d.sess = d.sess.sort((a, b) => (a.at || Date.parse(a.d) || 0) - (b.at || Date.parse(b.d) || 0)).slice(-400); return d; };
  /* Prend en compte la version x reçue du compte. Renvoie true si l’écran doit changer. */
  function absorb(k, x) {
    const l = D[k], b = B[k]; B[k] = x;
    if (l?.u === x.u || (l?.u && mine(k, x))) return false;
    if (!l?.u || (b && b.u === l.u) || (!b && legacy.has(k) && x.u >= l.u)) { D[k] = clone(x); legacy.delete(k); return true; }
    if (!b && legacy.has(k)) { legacy.delete(k); return false; }
    D[k] = tidy(merge(b || blank(k), l, clone(x))); D[k].u = Math.max(Date.now(), l.u + 1, x.u + 1); return true;
  }
  /* Réponse du serveur perdue : la version reçue est notre propre envoi, rien à fusionner */
  const mine = (k, x) => tried[k]?.includes(x.u);
  const typing = () => document.activeElement?.matches('textarea,input,select') || $$('dialog').some(d => d.open);
  let stale = false; const refresh = () => { if (!started) return; if (typing()) stale = true; else render(true); };
  const status = () => { const el = $('#sv'); if (el) el.innerHTML = saveTxt(); };
  async function push(k) {
    if (!col || !dirty(k)) return; if (busy[k]) { busy[k] = 2; return; } busy[k] = 1; let ch = false;
    try {
      for (let t = 0; t < 5 && dirty(k); t++) {
        const c = clone(D[k]); tried[k] = [...(tried[k] || []).filter(u => u !== c.u), c.u].slice(-6); jset(LS + '-envois', tried);
        if (await col.swap(k, B[k]?.u, c)) { B[k] = c; legacy.delete(k); net = true; }
        else { const x = await col.one(k); if (x) ch = absorb(k, x) || ch; else delete B[k]; }
      }
    } catch { net = false; }
    const again = busy[k] === 2; busy[k] = 0; if (ch) defaults(); local(); status(); if (ch && k === 'meta') pull().then(refresh).catch(() => { }); else if (ch) refresh(); if (again) push(k);
  }
  const touch = k => { D[k].u = Math.max(Date.now(), (D[k].u || 0) + 1); local(); clearTimeout(timers[k]); timers[k] = setTimeout(() => push(k), 250); };
  const sync = () => { sendQ(); for (const k in D) push(k); };
  const flush = () => { local(); saveR(); sync(); };
  const limit = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, false))]);
  async function pull() {
    const { list, cache } = await col.all(), got = new Set(); let ch = false; net = true;
    for (const { id, v } of list) { got.add(id); ch = absorb(id, v) || ch; }
    if (!cache) for (const k in B) if (!got.has(k)) delete B[k];
    defaults(); fixActive(); local(); sync(); status(); return ch;
  }

  /* Journal des séances : une ligne par séance, file d’attente si le réseau manque */
  const getQ = () => jget('youki-file-' + me?.id, []), putQ = q => jset('youki-file-' + me?.id, q);
  async function sendQ() {
    if (!SB || !me || sending) return; const q = getQ(); if (!q.length) return; sending = true; let ok = false;
    const send = async rows => { const { error } = await SB.from('youki_seances').upsert(rows, { onConflict: 'id' }); if (error) throw error; const sent = new Set(rows.map(canon)); putQ(getQ().filter(x => !sent.has(canon(x)))); ok = true; };
    try { await send(q); } catch (e) { if (/^2[23]/.test(e?.code || '')) for (const x of q) try { await send([x]); } catch { } }
    sending = false; status(); if (ok && getQ().length) sendQ();
  }
  const plain = h => { const e = document.createElement('textarea'); e.innerHTML = h; return e.value; };
  const logSession = (e, x) => { if (!SB) return; putQ([...getQ().filter(q => q.id !== x.i), { id: x.i, user_id: me.id, chien: D.meta.active, chien_nom: S().name, exercice: e.id, exercice_nom: plain(T(e.name)), resultat: x.r, duree_s: x.s, note: x.t, sur10: x.g, faite_le: new Date(x.at).toISOString() }]); sendQ(); };
  addEventListener('online', () => { if (col) pull().then(ch => ch && refresh()).catch(() => { }); });
  addEventListener('offline', () => { net = false; status(); });

  async function connect() {
    if (SB) {
      const chk = x => { if (x.error) throw x.error; return x.data; }, tb = () => SB.from('youki_documents');
      col = {
        all: async () => ({ list: chk(await tb().select('id,contenu')).map(x => ({ id: x.id, v: x.contenu })) }),
        one: async k => chk(await tb().select('contenu').eq('id', k).maybeSingle())?.contenu,
        swap: async (k, u, v) => { if (u) return chk(await tb().update({ contenu: v }).eq('id', k).eq('contenu->>u', String(u)).select('id')).length > 0; const { error } = await tb().insert({ user_id: me.id, id: k, contenu: v }); if (error?.code === '23505') return false; if (error) throw error; return true; }
      };
      return pull();
    }
    if (!window.claude?.use) return false;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return false;
    const id = await user.id(); if (!id) return false; const c = db.collection('data/users/' + id);
    const one = async k => { const d = await c.doc(k).get(); return d.exists ? clone(d.data()) : undefined; };
    col = { one, all: async () => { const q = await c.get(); return { list: q.docs.map(d => ({ id: d.id, v: clone(d.data()) })), cache: q.metadata?.fromCache }; }, swap: async (k, u, v) => { const x = await one(k); if ((x?.u || 0) !== (u || 0)) return false; await c.doc(k).set(v); return true; } };
    return pull();
  }

  /* ---------- Raccourcis d’état ---------- */
  const S = () => D['dog-' + D.meta.active] || D['dog-yuki'], hit = () => touch('dog-' + D.meta.active);
  const T = s => { const d = S(), f = d.sex === 'f', m = { n: d.name, e: f ? 'e' : '', il: f ? 'elle' : 'il', Il: f ? 'Elle' : 'Il', la: f ? 'la' : 'le', lui: f ? 'elle' : 'lui', soi: f ? 'toute seule' : 'tout seul' }; return esc(s).replace(/\{(\w+)\}/g, (_, k) => esc(m[k])).replace(/\b([Ss])’elle\b/g, '$1i elle').replace(/\b([Ss])i il\b/g, '$1’il').replace(/« /g, '«\u00a0').replace(/ ([»!?:;])/g, '\u00a0$1'); };
  const worlds = () => D.meta.custom.length ? [...WORLDS, { id: 'wx', name: 'Mes exercices', icon: 'pen', color: '#f7b267', text: 'Vos propres idées.', ex: D.meta.custom, own: true }] : WORLDS;
  const findEx = id => { for (const w of worlds()) { const i = w.ex.findIndex(e => e.id === id); if (i >= 0) return { w, i, e: w.ex[i] }; } };
  const E = id => S().ex[id] || { p: 0, ok: 0, n: 0 };
  const seen = id => E(id).n > 0 || E(id).ok > 0 || !!E(id).k, pct = id => Math.max(E(id).p, E(id).n ? 10 : 0), mast = id => E(id).ok >= 3 && E(id).p >= 80;
  const wDone = i => WORLDS[i].ex.filter(e => seen(e.id)).length;
  const wOpen = i => i === 0 || i >= WORLDS.length || (wDone(i - 1) >= 3 && wOpen(i - 1));
  const exOpen = id => { const f = findEx(id); if (!f) return false; if (f.w.own) return true; return wOpen(WORLDS.indexOf(f.w)) || seen(id); };
  const topWorld = () => { let i = 0; while (i < WORLDS.length - 1 && wOpen(i + 1)) i++; return i; };
  const nextEx = () => { for (const w of WORLDS) for (const e of w.ex) if (!seen(e.id) && exOpen(e.id)) return e; for (const w of WORLDS) for (const e of w.ex) if (!mast(e.id)) return e; return WORLDS.at(-1).ex[0]; };
  const activeDays = () => Object.values(S().days).filter(d => d.s || d.k).length;
  const J = k => D['j-' + D.meta.active + '-' + k.slice(0, 7)]?.e?.[k];
  const filled = j => j && (SCALES.some(s => j[s.id]) || j.w || j.min || j.t || j.g?.length);
  const jCount = () => Object.keys(D).filter(k => k.startsWith('j-' + D.meta.active + '-')).reduce((a, k) => a + Object.values(D[k].e).filter(filled).length, 0);
  const level = () => { let x = S().xp, n = 0; while (x >= 40 + 30 * n) { x -= 40 + 30 * n; n++; } return { n: n + 1, x, need: 40 + 30 * n, name: LEVELS[Math.min(Math.floor(n / 2), LEVELS.length - 1)] }; };
  const age = b => { const [y, m, j = 1] = b.split('-').map(Number), d = new Date(), t = (d.getFullYear() - y) * 12 + d.getMonth() + 1 - m - (d.getDate() < j ? 1 : 0); if (!(t >= 0)) return ''; const a = Math.floor(t / 12), r = t % 12; return [a ? plu(a, 'an') : '', r || !a ? r + ' mois' : ''].filter(Boolean).join(' et '); };
  const today = () => { const d = S().days, k = key(); return d[k] ||= { m: 0, s: 0, k: 0 }; };
  const begin = () => { S().start ||= key(); };

  /* ---------- Missions et défi ---------- */
  const rng = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; };
  const missionPool = () => { const t = topWorld(); return MISSIONS.filter(m => m.w <= t && (!m.exo || exOpen(m.exo))); };
  const low = j => !!j && ((j.energy > 0 && j.energy <= 2) || (j.mood > 0 && j.mood <= 2));
  function ensureDay() {
    const k = key(), s = S(), tired = !!alertNow() || low(J(add(k, -1))), fresh = s.day?.date !== k;
    if (fresh || (s.day.tired && !tired && !s.day.done.length)) {
      if (fresh) s.hist = [...(s.hist || []), ...(s.day?.ids || [])].slice(-24);
      const r = rng(k + D.meta.active), pool = missionPool().map(m => [r() + (s.hist.includes(m.id) ? 2 : 0) + (m.exo && mast(m.exo) ? .7 : m.exo && !seen(m.exo) ? -.4 : 0), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const count = tired ? 3 : Math.min(5, 3 + Math.floor(level().n / 3)), out = [];
      const take = f => { const m = pool.find(m => !out.includes(m) && f(m)); if (m) out.push(m); };
      if (tired) { take(m => m.tag === 'calm'); take(m => m.tag === 'calm'); take(m => m.id === 'm-renifle'); }
      else { take(m => m.exo); take(m => m.tag === 'walk'); take(m => m.tag === 'calm'); take(m => m.tag === 'fun'); while (out.length < count) { const l = out.length; take(() => true); if (out.length === l) break; } }
      s.day = { date: k, ids: out.slice(0, count).map(m => m.id), done: [], sw: 0, tired };
    }
    const w = monday(k); if (s.week?.key !== w) s.week = { key: w, dates: [], done: false };
  }
  const challenge = () => WEEKLY[Math.floor(gap('2024-01-01', monday(key())) / 7) % WEEKLY.length];
  const give = (st, xp) => { const s = S(), a = level().n; s.stars += st; s.earned += st; s.xp += xp; const b = level(); if (b.n > a) queue({ art: dogArt(s.coat, 'happy', s.eq, 'hop'), h: 'Niveau ' + b.n, p: T('{n} devient « ' + b.name + ' ». Merci d’avancer à son rythme.') }); };
  const take = (st, xp) => { const s = S(); s.stars = Math.max(0, s.stars - st); s.earned = Math.max(0, s.earned - st); s.xp = Math.max(0, s.xp - xp); };
  function setMission(id, on) {
    const s = S(), m = MISSIONS.find(x => x.id === id), z = SIZES[m.size], has = s.day.done.includes(id); if (has === on) return;
    begin(); const v = on ? 1 : -1; today().k = Math.max(0, today().k + v); s.mdone = Math.max(0, s.mdone + v); if (m.tag === 'walk') s.walks = Math.max(0, s.walks + v);
    if (on) { s.day.done.push(id); give(z.st, z.xp); } else { s.day.done = s.day.done.filter(x => x !== id); take(z.st, z.xp); }
  }
  function rewards() {
    const s = S(), n = activeDays();
    for (const k of STREAKS) if (n >= k.d && !s.ser.includes(k.d)) { s.ser.push(k.d); s.stars += k.st; s.earned += k.st; queue({ art: medal(k.icon, 'burst', 0, 130), h: k.name, p: plu(k.d, 'jour') + ' d’entraînement.', st: k.st }); }
    const z = sum(); for (const t of TROPHIES) { const [a, b] = t.v(z); if (a >= b && !s.tro[t.id]) { s.tro[t.id] = key(); queue({ art: medal(t.icon, t.shape, t.tone, 130), h: t.name, p: t.text }); } }
  }
  const sum = () => { const s = S(); return { missions: s.mdone, success: s.okn, walks: s.walks, pauses: s.pauses, active: activeDays(), since: s.start ? gap(s.start, key()) + 1 : 0, journal: jCount(), found: WORLDS.reduce((a, _, i) => a + wDone(i), 0), ok: id => E(id).ok, world: wDone }; };

  /* ---------- Bien-être ---------- */
  function alertNow() {
    const t = key(), s = S(), rec = []; for (let i = 0; i < 7; i++) { const k = add(t, -i), j = J(k); if (filled(j) && (!s.ack || k > s.ack)) rec.push([i, j]); }
    const why = [], five = rec.filter(r => r[0] < 5).map(r => r[1]);
    const urg = rec.filter(r => r[0] < 2).flatMap(r => r[1].g || []).filter(g => URGENT.some(u => u.id === g)); if (urg.length) return { urgent: true, why: [...new Set(urg)].map(g => URGENT.find(u => u.id === g).n) };
    if (five.length > 1 && five[0].food && five[1].food && five[0].food <= 2 && five[1].food <= 2) why.push('Appétit faible deux relevés de suite');
    for (const [id, n] of [['mood', 'Humeur basse'], ['energy', 'Peu d’énergie'], ['play', 'Peu d’envie de jouer'], ['rest', 'Repos agité']]) if (five.filter(j => j[id] && j[id] <= 2).length >= 3) why.push(n + ' au moins 3 jours sur 5');
    for (const g of SIGNS) if (five.filter(j => j.g?.includes(g.id)).length >= 2) why.push(g.n + ' plusieurs jours');
    if (five.some(j => j.g?.includes('vomi') && j.g.includes('diar'))) why.push('Vomissement et diarrhée le même jour');
    return why.length ? { why } : null;
  }
  const alertCard = () => { const a = alertNow(); return a ? `<div class="card al" role="alert"><div class="row">${ico('vet', 30)}<h3 class="grow">${a.urgent ? 'Appelez un vétérinaire maintenant' : T('Un avis vétérinaire serait utile pour {n}')}</h3></div><ul>${a.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p style="margin:10px 0">${a.urgent ? 'Ces signes peuvent être une urgence. En dehors des heures d’ouverture, contactez la garde vétérinaire la plus proche.' : 'Ces changements persistent. Laissez les exercices de côté et contactez votre vétérinaire : l’entraînement ne règle pas un problème de santé.'}</p><button class="btn w s" data-a="ack" style="color:#43230f">C’est fait, on suit ses conseils</button></div>` : ''; };

  /* ---------- Effets ---------- */
  const host = () => ['#party', '#sheet', '#train'].map($).find(d => d.open) || document.body;
  const calmMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function confetti(n = 34) {
    if (calmMotion()) return; const h = host(), ks = ['paw', 'star', 'heart', 'bone'], cs = ['#f58a2e', '#ffc83d', '#5a321b', '#fff', '#dc4f16'];
    for (let i = 0; i < n; i++) { const e = document.createElement('div'); e.className = 'cf'; e.style.color = cs[i % 5]; e.innerHTML = ico(ks[i % 4], 16 + Math.random() * 18); h.append(e); const a = Math.random() * 6.300, r = 110 + Math.random() * 230, x = Math.cos(a) * r, y = Math.sin(a) * r; e.animate([{ transform: 'translate(-50%,-50%) scale(.2)' }, { transform: `translate(${x}px,${y - 70}px) rotate(${a * 60}deg) scale(1)`, opacity: 1, offset: .5 }, { transform: `translate(${x * 1.150}px,${y + 260}px) rotate(${a * 160}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => e.remove(); }
  }
  let ac; const audio = () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); return ac; } catch { } };
  const tone = (f, t, d, v = .12, type = 'triangle') => { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d); };
  const chime = () => D.meta.sound && [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .3));
  const click = () => { tone(2600, 0, .03, .35, 'square'); tone(1900, .06, .03, .25, 'square'); };
  let tt; const toast = m => { const e = $('#toast'); e.textContent = m; try { e.hidePopover(); } catch { } e.className = 'on'; try { e.showPopover(); } catch { } clearTimeout(tt); tt = setTimeout(() => { e.className = ''; try { e.hidePopover(); } catch { } }, 2800); };
  let Q = []; const queue = q => Q.push(q);
  function party() { const q = Q[0], d = $('#party'); if (!q || d.open) return; d.firstElementChild.innerHTML = `<div style="height:160px;display:grid;place-items:center">${q.art.replace('<svg class="dog', '<svg height="160" class="dog')}</div><h2>${esc(q.h)}</h2><p>${esc(q.p).replace(/&amp;(#39|amp|quot|lt|gt);/g, '&$1;')}</p>${q.st ? `<div class="st big" style="font-size:26px">+${q.st} ${ico('star', 28)}</div>` : ''}<button class="btn full" data-a="party">Super !</button>`; d.showModal(); confetti(); chime(); }

  /* ---------- Écrans ---------- */
  let started = false, popId = null, openW = null, tab = 'aventure', seg = 'boutique', jd = key(), R = null, tick = 0;
  const TABS = [['aventure', 'Aventure', 'home'], ['parcours', 'Parcours', 'map'], ['journal', 'Journal', 'heart'], ['tresors', 'Trésors', 'trophy'], ['profil', '', 'dog']];
  const bar = (v, l) => `<div class="bar" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100" aria-label="${l}"><i style="width:${Math.min(100, v)}%"></i></div>`;
  const starsOf = n => `<span class="st">+${n} ${ico('star', 18)}</span>`;

  function vHome() {
    const s = S(), l = level(), n = activeDays(), c = challenge(), w = s.week, a = alertNow(), done = s.day.done.length, nx = nextEx(), h = new Date().getHours(), sleep = h < 6;
    const bub = a ? '{n} a besoin de douceur et d’un avis vétérinaire.' : sleep ? 'Chut… {n} dort. Les missions attendront.' : done === s.day.ids.length ? 'Quelle belle journée ! {n} a bien mérité une sieste.' : done ? 'Encore une petite aventure ? Seulement si {n} en a envie.' : 'On part à l’aventure ?';
    const badge = SHOP[2].items.find(i => i.id === s.eq.badge), st = SHOP[4].items.find(i => i.id === s.eq.statue), ti = SHOP[3].items.find(i => i.id === s.eq.title), nxS = STREAKS.find(k => k.d > n);
    return `<div class="hero">${sceneArt(s.eq.bg)}<div class="bub">${T(bub)}</div>${st ? `<div class="deco">${medal(st.icon, 'round', 0, 66)}</div>` : ''}<button class="pet" data-a="pet" aria-label="${T('Caresser {n}')}">${dogArt(s.coat, a ? 'sad' : sleep ? 'sleep' : 'calm', s.eq)}</button></div>
    <div class="plate"><div class="row">${badge ? `<span class="badge">${ico(badge.icon, 26)}</span>` : ''}<div class="grow"><h1>${esc(s.name)}</h1><div class="sm">${esc(ti ? ti.name : l.name)}</div></div><div style="text-align:right"><div class="big" style="font-size:22px">Niveau ${l.n}</div><div class="sm">${l.x} / ${l.need} XP</div></div></div>${bar(l.x / l.need * 100, 'Expérience')}</div>
    <div class="in home"><section>${alertCard()}${a ? '<div style="height:18px"></div>' : ''}<div class="row sp wrap"><h2>Missions du jour</h2><span class="tag">${done} sur ${s.day.ids.length}</span></div><p class="soft sm" style="margin-top:4px">${s.day.tired ? T('Programme tout doux : le journal montre que {n} a besoin de calme.') : 'Une seule suffit pour une bonne journée. Nouvelles missions demain.'}</p>
    <div class="mis">${s.day.ids.map(id => { const m = MISSIONS.find(x => x.id === id), z = SIZES[m.size], ok = s.day.done.includes(id); return `<article class="card mi ${ok ? 'ok' : ''}"><button class="chk ${ok ? 'on' : ''} ${popId === id ? 'pop' : ''}" data-a="mission" data-v="${id}" role="checkbox" aria-checked="${ok}" aria-label="Valider : ${T(m.name)}">${ico('check', 28)}</button><div class="grow stackv" style="gap:7px"><h3>${T(m.name)}</h3><p class="sm">${T(m.text)}</p><div class="row wrap sm"><span class="tag">${z.n}</span><span class="tag">${z.d}</span>${starsOf(z.st)}<span>${z.xp} XP</span></div>${ok ? '' : `<div class="row wrap">${m.exo ? `<button class="btn s" data-a="train" data-v="${m.exo}">${ico('play', 18)}S’entraîner</button>` : ''}${s.day.sw < 2 ? `<button class="btn w s" data-a="swap" data-v="${id}">${ico('redo', 18)}Changer</button>` : ''}</div>`}</div></article>`; }).join('')}</div></section>
    <section class="stackv" style="gap:22px"><div class="card"><p class="soft sm">Prochaine étape du parcours</p><div class="row" style="margin-top:6px"><div class="grow"><h3>${T(nx.name)}</h3><p class="sm soft">Environ ${nx.min} minutes</p></div><button class="btn" data-a="train" data-v="${nx.id}">${ico('play', 20)}Jouer</button></div></div>
    <div class="card wk stackv"><div class="row"><div class="grow"><p class="sm">Défi de la semaine</p><h2>${T(c.name)}</h2></div>${medal(c.icon, 'burst', 0, 70, !w.done)}</div><p>${T(c.text)}</p><div class="row sp wrap"><div class="d3">${[0, 1, 2].map(i => `<span class="${w.dates[i] ? 'on' : ''}">${ico('paw', 26)}</span>`).join('')}</div><span class="st" style="color:#381a08">+40 ${ico('star', 18)}</span></div>${w.done ? '<p><strong>Défi réussi, trophée gagné !</strong></p>' : `<button class="btn w" data-a="week">${w.dates.includes(key()) ? 'Annuler aujourd’hui' : 'Fait aujourd’hui'}</button>`}</div>
    <div class="card stackv" id="serie"><div class="row sp"><h2>Série : ${plu(n, 'jour')}</h2><span style="color:#dc4f16">${ico('flame', 32)}</span></div><div class="ser">${STREAKS.map(k => `<div>${medal(k.icon, 'burst', 0, 50, n < k.d)}<span>${k.d} j</span></div>`).join('')}</div>${nxS ? bar(n / nxS.d * 100, 'Série') : ''}<p class="sm soft">${nxS ? `Prochain : ${nxS.name.toLowerCase()}. ` : 'Tous les badges sont gagnés. '}Un jour sans entraînement met la série en pause, elle ne redescend jamais.</p></div>
    <div class="card row" style="align-items:flex-start"><span style="color:#c9591a">${ico('bulb', 30)}</span><div class="grow"><h3>Conseil du jour</h3><p>${T(ADVICE[gap('2024-01-01', key()) % ADVICE.length])}</p></div></div></section></div>`;
  }

  function vMap() {
    const cur = nextEx().id, lit = ['w1', 'w2', 'w3', 'w7', 'w8', 'wx']; openW ??= findEx(cur).w.id; const X = [50, 74, 46, 24, 52];
    return `<div class="in"><h1>Le grand parcours</h1><p class="soft">${WORLDS.reduce((a, w) => a + w.ex.length, 0)} exercices différents. Commencez par celui que vous voulez. Trois essayés dans un monde ouvrent le suivant.</p><p class="row wrap sm lg">${[['dn', 'Réussi'], ['mz', 'Maîtrisé'], ['es', 'Essayé'], ['', 'À découvrir']].map(([c, n]) => `<span><i class="${c}"></i>${n}</span>`).join('')}</p><div class="worlds">${worlds().map((w, i) => { const own = w.own, op = own || wOpen(i), dn = w.ex.filter(e => seen(e.id)).length, step = 114, H = w.ex.length * step + 10, pt = w.ex.map((e, j) => [X[j % 5], j * step + 40]);
      return `<section class="world ${lit.includes(w.id) ? 'lt' : ''}" style="background:${w.color};--w:${w.color}"><button class="row wh" data-a="world" data-v="${w.id}" aria-expanded="${openW === w.id}"><div class="grow"><p class="sm">${own ? 'Atelier' : 'Monde ' + (i + 1)}</p><h2>${esc(w.name)}</h2><p>${esc(w.text)}</p></div><div style="text-align:center">${ico(op ? w.icon : 'lock', 38)}<strong>${dn}/${w.ex.length}</strong></div></button><div class="path" ${openW === w.id ? '' : 'hidden'} style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" fill="none"><path d="M${pt.map((p, j) => j ? `C${pt[j - 1][0]} ${pt[j - 1][1] + 60} ${p[0]} ${p[1] - 60} ${p[0]} ${p[1]}` : p.join(' ')).join('')}" stroke="#fff3de" stroke-opacity=".6" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 22" vector-effect="non-scaling-stroke"/></svg>${w.ex.map((e, j) => { const o = exOpen(e.id), st = E(e.id), m = mast(e.id), ok = st.ok > 0 || st.k, tr = !ok && seen(e.id); return `<button class="nd ${o ? '' : 'lk'} ${m ? 'ms' : ''} ${e.id === cur ? 'cur' : ''}" style="left:${pt[j][0]}%;top:${pt[j][1] - 36}px" data-a="ex" data-v="${e.id}"><b class="${ok ? 'dn' : tr ? 'es' : ''}" style="${ok || tr ? '' : `background:${lit.includes(w.id) ? 'rgba(90,50,27,.28)' : 'rgba(255,255,255,.3)'}`}"><span>${ico(o ? m ? 'star' : e.icon : 'lock', 30)}</span>${st.last ? `<em>${st.last}/10</em>` : ok ? `<em>${ico('check', 18)}</em>` : ''}</b><span>${T(e.name)}</span></button>`; }).join('')}</div></section>`; }).join('')}</div><div class="card row wrap" style="margin-top:22px"><div class="grow" style="min-width:200px"><h3>Une idée d’exercice ?</h3><p class="sm soft">Ajoutez le vôtre, il aura ses étapes et son suivi.</p></div><button class="btn" data-a="newex">${ico('plus', 20)}Créer</button></div></div>`;
  }

  const face = n => `<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><circle cx="17" cy="17" r="14"/><circle cx="12" cy="14" r="1" /><circle cx="22" cy="14" r="1"/><path d="M11 ${[24.500, 23.500, 22, 21, 20][n - 1]}q6 ${[-6, -3, 0, 4, 7][n - 1]} 12 0"/></svg>`;
  function vJournal() {
    const j = J(jd) || {}, t = key(), s = S();
    return `<div class="in"><h1>Humeur et bien-être</h1><div class="row sp" style="margin:14px 0"><button class="icb" data-a="jd" data-v="-1" aria-label="Jour précédent">${ico('prev')}</button><strong style="text-align:center">${jd === t ? 'Aujourd’hui, ' : ''}${nice(jd)}</strong><button class="icb" data-a="jd" data-v="1" aria-label="Jour suivant" ${jd >= t ? 'style="visibility:hidden"' : ''}>${ico('next')}</button></div>${alertCard()}
    ${filled(j) ? '' : `<button class="btn w full" data-a="normal" style="margin-top:14px">${ico('check', 20)}Journée normale, tout remplir d’un coup</button>`}
    <div class="jg">${SCALES.map(c => `<div class="card"><div class="row sp"><h3>${c.name}</h3><span class="sm soft">${j[c.id] ? T((s.sex === 'm' && c.lm || c.l)[j[c.id] - 1]) : 'À noter'}</span></div><div class="fac">${[1, 2, 3, 4, 5].map(n => `<button data-a="scale" data-v="${c.id}:${n}" class="${popId === c.id + ':' + n ? 'pop' : ''}" aria-pressed="${j[c.id] === n}" aria-label="${c.name} : ${T((s.sex === 'm' && c.lm || c.l)[n - 1])}">${c.id === 'mood' ? face(n) : ico(c.icon, 12 + n * 4)}</button>`).join('')}</div></div>`).join('')}
    <div class="card stackv"><h3>Promenades</h3>${[['w', 'Sorties', 1, ''], ['min', 'Durée totale', 5, ' min']].map(([k, n, q, u]) => `<div class="row sp"><span>${n}</span><div class="step"><button class="icb" data-a="stepv" data-v="${k}:-${q}" aria-label="Moins, ${n}"><span class="big" style="font-size:26px">−</span></button><output>${j[k] || 0}${u}</output><button class="icb" data-a="stepv" data-v="${k}:${q}" aria-label="Plus, ${n}">${ico('plus')}</button></div></div>`).join('')}</div>
    <div class="card"><h3>À surveiller</h3><div class="chips">${SIGNS.map(g => `<button data-a="sign" data-v="${g.id}" aria-pressed="${!!j.g?.includes(g.id)}">${g.n}</button>`).join('')}</div></div>
    <div class="card"><h3>Signes d’urgence</h3><div class="chips u">${URGENT.map(g => `<button data-a="sign" data-v="${g.id}" aria-pressed="${!!j.g?.includes(g.id)}">${g.n}</button>`).join('')}</div></div>
    <div class="card" style="grid-column:1/-1"><label><h3>Mes observations</h3><textarea id="jnote" maxlength="1500" placeholder="Ce qui lui a plu, ce qui l’a surpris…">${esc(j.t)}</textarea></label><p class="sm soft" style="margin-top:6px">Enregistrement automatique.</p></div></div></div>`;
  }

  const slotLabel = { bg: 'Installer', title: 'Porter', badge: 'Porter', statue: 'Exposer' };
  function preview(i, big) {
    const s = S(), h = big ? 220 : 112;
    if (i.slot === 'bg') return sceneArt(i.id) + (big ? dogArt(s.coat, 'happy', { ...s.eq }) : '');
    if (['neck', 'head', 'eyes', 'back'].includes(i.slot)) return dogArt(s.coat, big ? 'happy' : 'calm', big ? { ...s.eq, [i.slot]: i.id } : { [i.slot]: i.id });
    if (i.slot === 'title') return `<span class="big" style="font-size:${big ? 30 : 20}px;padding:8px;color:#8a3a10">${esc(i.name)}</span>`;
    if (i.slot === 'statue') return medal(i.icon, 'round', 0, big ? 130 : 78);
    return `<span style="width:${big ? 120 : 72}px;height:${big ? 120 : 72}px;border-radius:50%;background:#ffc83d;color:#5a321b;display:grid;place-items:center">${ico(i.icon, big ? 70 : 42)}</span>`;
  }
  function vLoot() {
    const s = S(), z = sum(), all = [{ cat: SHOP[0].cat, items: SHOP[0].items }, { cat: SHOP[1].cat, items: [{ id: 'prairie', slot: 'bg', name: 'Prairie dorée', p: 0 }, ...SHOP[1].items] }, ...SHOP.slice(2)], got = TROPHIES.filter(t => s.tro[t.id]).length;
    return `<div class="in"><h1>Trésors</h1><div class="seg"><button data-a="seg" data-v="boutique" aria-pressed="${seg === 'boutique'}">Boutique</button><button data-a="seg" data-v="trophees" aria-pressed="${seg === 'trophees'}">Trophées</button></div>` + (seg === 'boutique' ? `<p class="soft">Ici, tout est virtuel. Les vraies récompenses, ce sont vos caresses, le jeu et les friandises adaptées.</p>` + all.map(c => `<h2 style="margin-top:18px">${c.cat}</h2><div class="gr">${c.items.map(i => { const own = s.own.includes(i.id), on = s.eq[i.slot] === i.id; return `<article class="it ${on ? 'on' : ''}"><button class="pv" data-a="item" data-v="${i.id}" aria-label="Aperçu : ${esc(i.name)}">${preview(i)}</button><span>${esc(i.name)}</span>${own ? `<button class="btn ${on ? 'b' : 'w'} s full" data-a="equip" data-v="${i.id}">${on ? i.slot === 'bg' ? 'Installé' : 'Retirer' : slotLabel[i.slot] || 'Mettre'}</button>` : `<button class="btn s full" data-a="item" data-v="${i.id}">${i.p} ${ico('star', 18)}</button>`}</article>`; }).join('')}</div>`).join('')
      : `<p class="soft">${got} sur ${TROPHIES.length} souvenirs collectionnés.</p><div class="gr">${TROPHIES.map(t => { const [a, b] = t.v(z), ok = s.tro[t.id]; return `<button class="it" data-a="tro" data-v="${t.id}">${medal(t.icon, t.shape, t.tone, 84, !ok)}<span>${t.name}</span>${ok ? `<span class="sm soft">${nice(ok, { day: 'numeric', month: 'short', year: 'numeric' })}</span>` : `<span style="width:100%">${bar(a / b * 100, t.name)}</span>`}</button>`; }).join('')}</div><h2>Séries quotidiennes</h2><div class="gr">${STREAKS.map(k => `<div class="it">${medal(k.icon, 'burst', 0, 84, !s.ser.includes(k.d))}<span>${k.name}</span><span class="sm soft">${plu(k.d, 'jour')}</span></div>`).join('')}</div><h2>Défis hebdomadaires</h2><div class="gr">${WEEKLY.map((c, i) => `<div class="it">${medal(c.icon, ['heart', 'burst', 'shield', 'hex', 'round', 'burst', 'hex', 'heart'][i], [1, 1, 1, 0, 2, 2, 1, 0][i], 84, !s.wk[c.id])}<span>${T(c.name)}</span><span class="sm soft">${s.wk[c.id] ? 'Gagné ' + s.wk[c.id] + ' fois' : 'À venir'}</span></div>`).join('')}</div>`) + '</div>';
  }

  const saveTxt = () => { const ok = net && !pending(), where = SB ? ['Tout est enregistré dans votre compte.', 'Enregistré sur cet appareil, envoi vers votre compte dès que possible.'] : ['Sauvegardé dans votre compte Claude, sur tous vos appareils.', 'Sauvegardé sur cet appareil uniquement.']; return ico(ok ? 'check' : 'clock', 20) + `<span>${where[ok ? 0 : 1]}</span>`; };
  function vDog() {
    const s = S(), t = key(), d14 = Array.from({ length: 14 }, (_, i) => add(t, i - 13)), mins = d14.map(k => Math.ceil((s.days[k]?.m || 0) / 60)), mx = Math.max(5, ...mins), ms = worlds().flatMap(w => w.ex).filter(e => mast(e.id)).length, won = worlds().flatMap(w => w.ex).filter(e => E(e.id).ok || E(e.id).k).length, short = { mood: 'Humeur', energy: 'Énergie', food: 'Appétit', play: 'Jeu', rest: 'Repos' }, pl = (n, a, b) => [n, n > 1 ? b : a], tm = s.time >= 3600 ? Math.floor(s.time / 3600) + ' h ' + p2(Math.floor(s.time % 3600 / 60)) : s.time && s.time < 60 ? '< 1 min' : Math.round(s.time / 60) + ' min';
    const heat = ['', '#5a321b', '#a65b2c', '#f0c493', '#f8a04c', '#ffc83d'];
    return `<div class="in"><div class="card row wrap"><div style="width:104px">${dogArt(s.coat, 'happy', s.eq)}</div><div class="grow" style="min-width:150px"><h1>${esc(s.name)}</h1><p>${esc(s.breed)}, ${s.sex === 'f' ? 'femelle' : 'mâle'}</p><p class="soft">${age(s.birth)}</p></div><button class="btn w s" data-a="editdog" data-v="${D.meta.active}">${ico('pen', 18)}Modifier</button></div>
    <h2 style="margin-top:26px">Statistiques</h2><div class="tl">${[pl(s.n, 'séance enregistrée', 'séances enregistrées'), pl(won, 'exercice réussi sur ' + worlds().flatMap(w => w.ex).length, 'exercices réussis sur ' + worlds().flatMap(w => w.ex).length), pl(ms, 'compétence maîtrisée', 'compétences maîtrisées'), pl(s.mdone, 'mission réussie', 'missions réussies'), [tm, 'd’entraînement'], pl(activeDays(), 'jour actif', 'jours actifs')].map(([a, b]) => `<div><span class="big">${a}</span><p class="sm">${b}</p></div>`).join('')}</div>
    <div class="jg"><div class="card"><h3>Minutes d’entraînement, 14 jours</h3><div class="col">${mins.map((m, i) => `<div><span>${m || ''}</span><i class="${m ? '' : 'z'}" style="height:${m / mx * 74}%"></i><span class="soft">${toDate(d14[i]).getDate()}</span></div>`).join('')}</div></div>
    <div class="card"><h3>Bien-être, 14 jours</h3><div class="ht">${SCALES.map(c => `<span>${short[c.id]}</span>` + d14.map(k => { const v = J(k)?.[c.id]; return `<i title="${nice(k)} : ${v || '–'}" ${v ? `style="background:${heat[v]}"` : ''}></i>`; }).join('')).join('')}</div><p class="sm soft row wrap" style="margin-top:10px;gap:5px">Bas ${[1, 2, 3, 4, 5].map(v => `<i style="width:18px;height:18px;border-radius:5px;background:${heat[v]}"></i>`).join('')} Haut</p></div></div>
    <h2 style="margin-top:26px">Progression par compétence</h2><div class="jg">${worlds().map((w, i) => `<details class="card" ${w.id === findEx(nextEx().id).w.id ? 'open' : ''}><summary><h3>${esc(w.name)}</h3><span class="sm soft">${w.ex.filter(e => seen(e.id)).length} sur ${w.ex.length}</span></summary><div class="sk">${w.ex.map(e => `<div><div class="row sp sm"><span>${T(e.name)}</span><strong>${mast(e.id) ? 'Maîtrisé' : pct(e.id) + ' %'}</strong></div>${bar(pct(e.id), T(e.name))}</div>`).join('')}</div></details>`).join('')}</div>
    ${s.sess.length ? `<h2 style="margin-top:26px">Dernières séances</h2><div class="card stackv" style="margin-top:12px">${s.sess.slice(-6).reverse().map(x => `<div class="row"><span class="tag">${x.g ? x.g + '/10' : { ok: 'Réussi', half: 'Presque', stop: 'Pause' }[x.r]}</span><div class="grow"><strong>${T(findEx(x.x)?.e.name || 'Exercice')}</strong>${x.t ? `<p class="sm">${esc(x.t)}</p>` : ''}</div><span class="sm soft">${nice(x.d, { day: 'numeric', month: 'short' })}, ${mmss(x.s)}</span></div>`).join('')}<button class="btn w" data-a="hist">${ico('book', 20)}Toutes les séances</button></div>` : ''}
    <h2 style="margin-top:26px">Outils</h2><div class="jg"><div class="card row"><div class="grow"><h3>Clicker</h3><p class="sm soft">Un clic, une récompense. Sur iPhone, coupez le mode silencieux pour l’entendre.</p></div><button class="btn b" data-a="click">Clic !</button></div><div class="card row"><div class="grow"><h3>Sons de fête</h3><p class="sm soft">${D.meta.sound ? 'Activés' : 'Coupés'}</p></div><button class="icb" data-a="sound" aria-label="Activer ou couper les sons">${ico(D.meta.sound ? 'sound' : 'mute')}</button></div></div>
    <h2 style="margin-top:26px">Mes chiens</h2><div class="card stackv" style="margin-top:12px">${D.meta.dogs.map(id => { const d = D['dog-' + id]; return d ? `<div class="row"><div style="width:52px">${dogArt(d.coat, 'calm', {})}</div><strong class="grow">${esc(d.name)}</strong>${id === D.meta.active ? '<span class="tag">En aventure</span>' : `<button class="btn w s" data-a="dog" data-v="${id}">Choisir</button>`}</div>` : ''; }).join('')}<button class="btn w" data-a="editdog" data-v="">${ico('plus', 20)}Ajouter un chien</button></div>${SB ? `<h2 style="margin-top:26px">Mon compte</h2><div class="card stackv" style="margin-top:12px"><p style="overflow-wrap:anywhere">${esc(me.email)}</p>${navigator.standalone || matchMedia('(display-mode:standalone)').matches ? '' : '<p class="sm soft">Pour l’avoir comme une vraie appli : dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Il faudra vous y connecter une fois.</p>'}<button class="btn w" data-a="logout">Se déconnecter</button></div>` : ''}<p class="row sm soft" id="sv" style="margin-top:18px">${saveTxt()}</p></div>`;
  }

  function render(keep) {
    stale = false; ensureDay(); const s = S(), y = scrollY, f = document.activeElement, sel = keep && f?.dataset?.a ? `[data-a="${f.dataset.a}"]` + (f.dataset.v !== undefined ? `[data-v="${CSS.escape(f.dataset.v)}"]` : ':not([data-v])') : null, zone = f?.closest?.('#app,#top')?.id;
    $('#top').innerHTML = `<div class="logo">${ico('paw', 28)}<span>Youki Academy</span></div><button class="pill f" data-a="serie" aria-label="Série : ${plu(activeDays(), 'jour')}">${ico('flame', 22)}${activeDays()}</button><button class="pill" data-a="shop" aria-label="${plu(s.stars, 'étoile')}, ouvrir la boutique">${ico('star', 22)}${s.stars}</button>`;
    const nav = $('#nav'); if (nav.dataset.n !== s.name) { nav.dataset.n = s.name; nav.innerHTML = TABS.map(([i, n, c]) => `<button data-a="tab" data-v="${i}">${ico(c, 26)}<span>${n || esc(s.name)}</span></button>`).join(''); }
    for (const b of nav.children) if (b.dataset.v === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    $('#app').innerHTML = { aventure: vHome, parcours: vMap, journal: vJournal, tresors: vLoot, profil: vDog }[tab](); popId = null;
    scrollTo(0, keep ? y : 0); if (sel && zone) $('#' + zone + ' ' + sel)?.focus({ preventScroll: true });
  }
  const done = () => { rewards(); hit(); render(true); party(); };

  /* ---------- Fiches ---------- */
  const sheet = h => { const d = $('#sheet'); d.firstElementChild.innerHTML = h; d.setAttribute('aria-label', d.querySelector('h2')?.textContent || 'Fiche'); if (!d.open) d.showModal(); d.firstElementChild.scrollTop = 0; };
  const shut = () => $('#sheet').close();
  const headS = (h, i) => `<div class="row">${i ? `<span style="color:#c9591a">${ico(i, 34)}</span>` : ''}<h2 class="grow">${h}</h2><button class="icb" data-a="shut" aria-label="Fermer">${ico('x')}</button></div>`;
  function exSheet(id) {
    const { w, i, e } = findEx(id), st = E(id);
    const open = exOpen(id), note = open ? '' : `<div class="tip">${ico('bulb', 26)}<p class="grow">${T('Cet exercice vient d’un monde pas encore ouvert. Vous pouvez l’essayer quand même, si {n} est à l’aise.')}</p></div>`;
    sheet(headS(T(e.name), e.icon) + `<p>${T(e.goal)}</p><div class="row wrap">${e.kind ? `<span class="tag kd">${e.kind}</span>` : ''}<span class="tag">${['', 'Facile', 'Moyen', 'Corsé'][e.diff]}</span><span class="tag">Environ ${e.min} min</span></div>${st.last ? `<div class="mk"><div><span class="big">${st.last}/10</span><p class="sm">Dernière note</p></div><div><span class="big">${st.best}/10</span><p class="sm">Meilleure note</p></div><div><span class="big">${st.n}</span><p class="sm">${st.n > 1 ? 'séances' : 'séance'}</p></div></div>` : seen(id) ? `<p class="mk1">${st.ok || st.k ? 'Déjà réussi' : 'Déjà essayé'}. La note sur 10 s’affichera après la prochaine séance.</p>` : ''}<div>${bar(pct(id), 'Progression')}</div><ol style="margin:0;padding-left:22px;display:grid;gap:7px">${e.steps.map(x => `<li>${T(x)}</li>`).join('')}</ol>${note}<button class="btn" data-a="train" data-v="${id}">${ico('play', 20)}${open ? 'Commencer' : 'Essayer quand même'}</button>${st.k && !st.n ? `<button class="btn w" data-a="unknown" data-v="${id}">Finalement, à apprendre</button>` : ''}${!seen(id) && !w.own ? `<button class="btn w" data-a="known" data-v="${id}">${T('{n} sait déjà le faire')}</button>` : ''}${w.own ? `<button class="btn w" data-a="delex" data-v="${id}">${ico('bin', 20)}Supprimer cet exercice</button>` : ''}`);
  }
  const itemOf = id => id === 'prairie' ? { id, slot: 'bg', name: 'Prairie dorée', p: 0 } : SHOP.flatMap(c => c.items).find(i => i.id === id);
  function itemSheet(id) {
    const i = itemOf(id), s = S(), own = s.own.includes(id), on = s.eq[i.slot] === id, miss = i.p - s.stars;
    sheet(headS(esc(i.name)) + `<div style="position:relative;height:240px;border-radius:24px;overflow:hidden;background:#ffdcab;display:grid;place-items:center" class="pvb">${preview(i, true).replace('<svg class="dog', '<svg style="position:relative" height="225" class="dog')}</div>` + (own ? `<button class="btn" data-a="equip" data-v="${id}">${on ? i.slot === 'bg' ? 'Installé' : 'Retirer' : slotLabel[i.slot] || 'Mettre'}</button>` : miss > 0 ? `<p>Il manque ${plu(miss, 'étoile')}. Elles viendront doucement, avec les missions.</p><button class="btn w" data-a="tab" data-v="aventure">Voir les missions</button>` : `<button class="btn" data-a="buy" data-v="${id}">Débloquer pour ${i.p} ${ico('star', 20)}</button>`));
  }
  function dogSheet(id) {
    const d = id ? D['dog-' + id] : { name: '', breed: '', sex: 'f', birth: '', coat: 'roux' };
    sheet(headS(id ? 'Modifier la fiche' : 'Nouveau chien', 'dog') + `<form id="fdog" data-id="${id}" class="stackv"><label>Prénom<input id="d-name" required maxlength="20" value="${esc(d.name)}"></label><label>Race<input id="d-breed" maxlength="40" value="${esc(d.breed)}"></label><label>Sexe<select id="d-sex"><option value="f">Femelle</option><option value="m" ${d.sex === 'm' ? 'selected' : ''}>Mâle</option></select></label><label>Date de naissance<input id="d-birth" type="date" max="${key()}" value="${esc(d.birth.length === 7 ? d.birth + '-01' : d.birth)}"></label><label>Robe<select id="d-coat">${Object.entries(COATS).map(([k, c]) => `<option value="${k}" ${k === d.coat ? 'selected' : ''}>${c.n}</option>`).join('')}</select></label><button class="btn">${id ? 'Enregistrer' : 'Commencer son aventure'}</button>${id && D.meta.dogs.length > 1 ? `<button type="button" class="lk2" data-a="deldog" data-v="${id}">Retirer ce chien</button>` : ''}</form>`);
  }

  /* ---------- Entraînement ---------- */
  const elapsed = () => Math.min(1200, (R.el + (R.on ? Date.now() - R.on : 0)) / 1000);
  const rk = () => LS + '-seance';
  /* La séance en cours est gardée : si Safari ferme la page, on la retrouve */
  const saveR = () => { if (!R) return; if (['steps', 'pause', 'end'].includes(R.ph)) jset(rk(), { ...R, dog: D.meta.active, at: Date.now(), snap: undefined, post: undefined }); else try { localStorage.removeItem(rk()); } catch { } };
  function ticker() { clearInterval(tick); let c = 0; tick = setInterval(() => { if (!R) return; const t = $('#tm'); if (t) t.textContent = mmss(elapsed()); if (elapsed() > 300 && !R.warn && R.on) { R.warn = 1; toast('5 minutes déjà : terminez sur une réussite facile.'); } if (++c % 8 === 0 && R.on) saveR(); }, 500); }
  const openT = () => { ticker(); drawT(); const d = $('#train'); if (!d.open) d.showModal(); };
  function train(id) { if ($('#sheet').open) shut(); R = { id, sid: crypto.randomUUID(), i: -1, el: 0, on: 0, ch: R?.ch ?? false, note: '', ph: 'intro' }; openT(); }
  function resume() { const x = jget(rk(), null); if (!x) return; if (Date.now() - x.at > 6 * 36e5 || x.dog !== D.meta.active || !findEx(x.id)) return localStorage.removeItem(rk()); R = { ...x, el: x.el + (x.on ? Math.max(0, x.at - x.on) : 0), on: 0, back: 1, ph: x.ph === 'end' ? 'end' : 'pause' }; openT(); }
  const hold = () => { if (R.on) { R.el += Date.now() - R.on; R.on = 0; } };
  function drawT() {
    saveR(); $('#train').setAttribute('aria-label', plain(T(findEx(R.id).e.name)));
    const s = S(), { e } = findEx(R.id), N = e.steps.length, sc = m => `<div class="tr-sc">${sceneArt(s.eq.bg)}${dogArt(s.coat, m, s.eq, m === 'happy' && R.ph === 'done' ? 'hop' : '')}</div>`;
    const top = `<div class="tr-top"><button class="icb" data-a="quit" aria-label="Quitter">${ico('x')}</button><div class="pr">${e.steps.map((_, k) => `<i class="${k <= R.i || R.ph === 'end' || R.ph === 'done' ? 'on' : ''}"></i>`).join('')}</div>${R.ph === 'steps' ? `<button class="icb" data-a="clock" aria-pressed="${R.ch}" aria-label="Afficher ou masquer le chronomètre">${ico('clock')}</button>` : ''}</div>`;
    let b = '', f = '', m = 'calm';
    if (R.ph === 'intro') { b = `<div class="row wrap">${e.kind ? `<span class="tag kd">${e.kind}</span>` : ''}<span class="tag">Environ ${e.min} min</span></div><h1>${T(e.name)}</h1><p class="stp" style="font-size:18px">${T(e.goal)}</p><div class="tip">${ico('heart', 26)}<p class="grow">${T('Vérifiez que {n} a envie de jouer. Séance courte, eau à disposition, et on s’arrête dès qu’{il} le souhaite.')}</p></div>${today().s >= 4 ? `<div class="tip">${ico('moon', 26)}<p class="grow">${T('Déjà ' + today().s + ' séances aujourd’hui. Une sieste aiderait {n} à retenir ce qu’{il} a appris.')}</p></div>` : ''}`; f = `<button class="btn grow" data-a="go">${ico('play', 20)}C’est parti</button>`; }
    else if (R.ph === 'pause') { m = 'sleep'; b = `<h1>${T(R.back ? 'On reprend la séance ?' : '{n} souffle un peu')}</h1><p>${R.back ? 'La page s’était fermée. ' + T(e.name) + ', étape ' + (R.i + 1) + ' sur ' + N + '.' : 'De l’eau, une caresse, un coin tranquille. Rien ne presse.'}</p><button class="btn w" data-a="mark">${ico('star', 20)}Noter et terminer</button>`; f = `<button class="btn w grow" data-a="res" data-v="stop">Pas aujourd’hui</button><button class="btn grow" data-a="resume">${ico('play', 20)}Reprendre</button>`; }
    else if (R.ph === 'steps') { const tip = e.tips[R.i % (e.tips.length || 1)]; b = `<div class="row sp"><span class="tag">Étape ${R.i + 1} sur ${N}</span>${R.ch ? `<span class="big" id="tm" style="font-size:30px">${mmss(elapsed())}</span>` : ''}</div><p class="stp">${T(e.steps[R.i])}</p>${tip ? `<div class="tip">${ico('bulb', 26)}<p class="grow">${T(tip)}</p></div>` : ''}<div class="row wrap"><button class="btn w s" data-a="pause">${ico('pause', 18)}Pause</button><button class="btn b s" data-a="click">Clicker</button></div>`; f = `${R.i ? `<button class="btn w" data-a="stp" data-v="-1" aria-label="Étape précédente">${ico('prev', 22)}</button>` : ''}<button class="btn grow" data-a="stp" data-v="1">${R.i === N - 1 ? 'Terminer la séance' : 'Étape suivante'}</button>`; }
    else if (R.ph === 'end') b = `<h1>Quelle note pour cette séance ?</h1><p>${T('On note le moment partagé, jamais {n}.')}</p><label>Un mot sur la séance (facultatif)<input id="tnote" maxlength="160" autocomplete="off" value="${esc(R.note)}"></label><div class="nt">${Array.from({ length: 10 }, (_, k) => `<button data-a="res" data-v="${k + 1}" aria-label="${k + 1} sur 10" class="${k > 5 ? 'hi' : ''}">${k + 1}</button>`).join('')}</div><p class="sm soft">1 à 6 : on progresse. 7 à 10 : exercice réussi.</p><div class="res"><button data-a="res" data-v="stop"><span style="color:#dc6a1a">${ico('moon', 32)}</span><span class="grow">Pas aujourd’hui<br><span class="sm soft">${T('{n} avait besoin d’une pause. Bien vu.')}</span></span></button></div>`;
    else { m = R.r === 'stop' ? 'sleep' : 'happy'; b = `<h1>${R.r === 'ok' ? T('Bravo {n} !') : R.r === 'half' ? 'Beau travail d’équipe' : 'Merci de l’avoir écoutée'}</h1>`.replace('écoutée', T('écouté{e}')) + `<div class="row wrap">${R.mark ? `<span class="tag kd">${R.mark} sur 10</span>` : ''}<span class="tag">${mmss(R.sec)} d’entraînement</span><span class="tag">${R.xp} XP</span></div><div>${bar(pct(e.id), 'Progression')}</div><p>${mast(e.id) ? 'Compétence maîtrisée. À entretenir de temps en temps.' : 'Progression : ' + pct(e.id) + ' %, d’après votre meilleure note. Trois séances réussies, et c’est maîtrisé.'}</p><button class="btn w s" style="justify-self:start" data-a="remark">${ico('pen', 18)}Changer la note</button>${R.xp ? '' : `<p>${T('Pas d’XP au-delà de 5 séances par jour : le repos de {n} compte davantage.')}</p>`}`; f = `<button class="btn w grow" data-a="train" data-v="${e.id}">${ico('redo', 20)}Recommencer</button><button class="btn grow" data-a="endt">Terminer</button>`; }
    $('#train').firstElementChild.innerHTML = top + sc(m) + `<div class="tr-b">${b}</div>` + (f ? `<div class="tr-f">${f}</div>` : '');
  }
  function result(v) {
    if (R.ph === 'done') return;
    const mark = v === 'stop' ? null : +v, r = v === 'stop' ? 'stop' : mark >= 7 ? 'ok' : 'half'; hold(); const s = S(), e = findEx(R.id), st = s.ex[R.id] ||= { p: 0, ok: 0, n: 0 }, d = today(), sec = Math.round(elapsed()), note = ($('#tnote')?.value ?? R.note ?? '').trim(); R.note = note; R.snap = clone(s);
    begin(); d.s++; d.m += sec; s.time += sec; s.n++; st.n++; st.p = Math.max(st.p, mark ? mark * 10 : 10); const xp = d.s > 5 ? 0 : r === 'ok' ? 10 + 5 * e.e.diff : r === 'half' ? 8 : 5;
    if (r === 'ok') { st.ok++; s.okn++; if (e.w.id === 'w3') s.walks++; } if (r === 'stop') s.pauses++;
    if (mark) { st.last = mark; st.best = Math.max(st.best || 0, mark); } const row = { i: R.sid, at: Date.now(), d: key(), x: R.id, r, s: sec, t: note, g: mark }; s.sess = [...s.sess, row].slice(-400); logSession(e.e, row); give(0, xp);
    if (r === 'ok') for (const m of s.day.ids) if (MISSIONS.find(x => x.id === m)?.exo === R.id && !s.day.done.includes(m)) { setMission(m, true); toast('Mission du jour validée !'); }
    openW = null; Object.assign(R, { ph: 'done', mark, r, xp, sec }); drawT(); if (r !== 'stop') { confetti(); chime(); } rewards(); hit(); R.post = clone(S()); saveR(); render(true); clearTimeout(A.py); A.py = setTimeout(party, 900);
  }

  /* ---------- Actions ---------- */
  const editJ = fn => { const k = 'j-' + D.meta.active + '-' + jd.slice(0, 7); D[k] ||= { e: {}, u: 0 }; fn(D[k].e[jd] ||= {}); touch(k); };
  const afterJ = () => { rewards(); hit(); render(true); party(); };
  const go = t => { tab = t; if ($('#sheet').open) shut(); try { if (location.hash.slice(1) !== t) location.hash = t; } catch { } render(); };
  const A = {
    tab: v => go(v), shop: () => { seg = 'boutique'; go('tresors'); }, serie: () => { go('aventure'); $('#serie').scrollIntoView({ behavior: calmMotion() ? 'auto' : 'smooth', block: 'center' }); }, seg: v => { seg = v; render(true); },
    shut, party: () => { Q.shift(); $('#party').close(); party(); },
    pet: (_, el) => { const s = S(); el.innerHTML = dogArt(s.coat, 'happy', s.eq, 'hop'); $('.bub').textContent = [T('{n} adore ça !'), 'Encore une gratouille ?', 'Wouf !', T('{n} remue la queue.')][Math.floor(Math.random() * 4)].replace(/&#39;/g, "'"); confetti(9); clearTimeout(A.pt); A.pt = setTimeout(() => { if (el.isConnected) el.innerHTML = dogArt(s.coat, 'calm', s.eq); }, 2200); },
    mission: v => { const on = !S().day.done.includes(v); popId = v; setMission(v, on); if (on) { confetti(); chime(); toast('Mission réussie ! +' + SIZES[MISSIONS.find(m => m.id === v).size].st + ' étoiles'); } done(); },
    swap: v => { const s = S(), o = MISSIONS.find(m => m.id === v), p = missionPool().filter(m => !s.day.ids.includes(m.id)), c = p.filter(m => m.tag === o.tag), l = c.length ? c : p; if (!l.length) return toast('Pas d’autre mission disponible aujourd’hui.'); s.day.ids[s.day.ids.indexOf(v)] = l[Math.floor(Math.random() * l.length)].id; s.day.sw++; hit(); render(true); },
    week: () => { const s = S(), w = s.week, k = key(), c = challenge(); if (w.dates.includes(k)) { w.dates = w.dates.filter(x => x !== k); hit(); return render(true); } w.dates.push(k); begin(); if (w.dates.length >= 3) { w.done = true; s.wk[c.id] = (s.wk[c.id] || 0) + 1; give(40, 60); queue({ art: medal(c.icon, 'burst', 0, 130), h: 'Défi réussi !', p: T(c.name), st: 40 }); } else { confetti(14); toast('Encore ' + plu(3 - w.dates.length, 'jour') + ' cette semaine.'); } done(); },
    ack: () => { S().ack = key(); hit(); render(true); toast('Noté. Prenez bien soin de ' + S().name + '.'); },
    world: v => { openW = openW === v ? '' : v; render(true); const b = $(`[data-a=world][data-v=${v}]`); if (b.getBoundingClientRect().top < 70) b.scrollIntoView(); b.focus({ preventScroll: true }); },
    ex: v => exSheet(v), unknown: v => { const x = S().ex[v]; if (x) { delete x.k; x.p = x.best ? x.best * 10 : 0; if (!x.n) delete S().ex[v]; } hit(); shut(); render(true); }, known: v => { (S().ex[v] ||= { p: 0, ok: 0, n: 0 }).k = 1; S().ex[v].p = Math.max(60, S().ex[v].p); shut(); toast('Parfait, la suite s’ouvre.'); done(); },
    train: v => train(v), go: () => { R.ph = 'steps'; R.i = 0; R.on = Date.now(); drawT(); }, stp: v => { const N = findEx(R.id).e.steps.length; R.i += +v; if (R.i >= N) { R.i = N - 1; R.ph = 'end'; hold(); } drawT(); },
    pause: () => { hold(); R.ph = 'pause'; drawT(); }, resume: () => { R.back = 0; R.ph = 'steps'; R.on = Date.now(); drawT(); }, clock: () => { R.ch = !R.ch; drawT(); }, res: v => result(v),
    quit: () => { if (R.ph === 'end' && R.redo) return result(R.redo); R.note = $('#tnote')?.value ?? R.note; if (R.ph === 'intro' || R.ph === 'done') return A.endt(); hold(); if (R.ph === 'steps') { R.ph = 'pause'; drawT(); } sheet(headS('Terminer la séance ?') + `<p>${T('{n} a le droit de s’arrêter à tout moment.')}</p><button class="btn" data-a="mark">${ico('star', 20)}Noter et enregistrer</button><button class="btn w" data-a="savestop">Pas aujourd’hui, garder une trace</button><button class="lk2" data-a="drop">Quitter sans rien enregistrer</button>`); },
    remark: () => { R.redo = R.mark ?? 'stop'; clearTimeout(A.py); Q = []; const k = 'dog-' + D.meta.active, u = D[k].u; D[k] = merge(R.post, R.snap, D[k]); D[k].u = u; hit(); R.ph = 'end'; drawT(); render(true); },
    mark: () => { if ($('#sheet').open) shut(); R.ph = 'end'; drawT(); }, savestop: () => { shut(); result('stop'); }, drop: () => { shut(); A.endt(); }, endt: () => { clearInterval(tick); R = { ch: R.ch, ph: 'off' }; saveR(); $('#train').close(); render(true); },
    click, sound: () => { D.meta.sound = !D.meta.sound; touch('meta'); render(true); chime(); },
    jd: v => { const n = add(jd, +v); if (n <= key()) { jd = n; render(true); } }, scale: v => { const [k, n] = v.split(':'); popId = v; editJ(j => { j[k] = j[k] === +n ? 0 : +n; }); afterJ(); }, stepv: v => { const [k, n] = v.split(':'); editJ(j => { j[k] = Math.max(0, Math.min(k === 'w' ? 12 : 600, (j[k] || 0) + +n)); }); afterJ(); },
    sign: v => { editJ(j => { j.g ||= []; j.g = j.g.includes(v) ? j.g.filter(x => x !== v) : [...j.g, v]; }); if (J(jd).g.includes(v) && S().ack >= jd) S().ack = add(jd, -1); afterJ(); const a = $('.al'); if (a && alertNow()?.urgent) a.scrollIntoView({ block: 'start' }); },
    normal: () => { editJ(j => SCALES.forEach(c => j[c.id] ||= c.id === 'energy' ? 3 : 4)); afterJ(); toast('Journée notée, ajustez si besoin.'); },
    item: v => itemSheet(v), buy: v => { const s = S(), i = itemOf(v); if (s.own.includes(v) || s.stars < i.p) return; s.stars -= i.p; s.own.push(v); s.eq[i.slot] = v; hit(); shut(); render(true); confetti(); chime(); toast(i.name + ' : débloqué !'); },
    equip: v => { const s = S(), i = itemOf(v); if (s.eq[i.slot] === v) { if (i.slot === 'bg') return toast('Ce décor est déjà installé.'); delete s.eq[i.slot]; } else s.eq[i.slot] = v; hit(); if ($('#sheet').open) shut(); render(true); },
    tro: v => { const t = TROPHIES.find(x => x.id === v), [a, b] = t.v(sum()), ok = S().tro[v]; sheet(headS(t.name) + `<div style="display:grid;place-items:center">${medal(t.icon, t.shape, t.tone, 150, !ok)}</div><p style="text-align:center">${esc(t.text)}</p>${ok ? `<p style="text-align:center" class="soft">Obtenu le ${nice(ok)}.</p>` : bar(a / b * 100, t.name) + `<p style="text-align:center">${Math.min(a, b)} sur ${b}</p>`}`); },
    dog: v => { D.meta.active = v; touch('meta'); render(); toast('Au tour de ' + S().name + ' !'); }, editdog: v => dogSheet(v),
    deldog: v => sheet(headS('Retirer ce chien ?') + `<p>${esc(D['dog-' + v].name)} et sa progression n’apparaîtront plus dans l’appli.</p><button class="btn" data-a="deldog2" data-v="${v}">Retirer</button><button class="btn w" data-a="shut">Garder</button>`), deldog2: v => { D.meta.dogs = D.meta.dogs.filter(x => x !== v); if (D.meta.active === v) D.meta.active = D.meta.dogs[0]; touch('meta'); shut(); render(); },
    newex: () => sheet(headS('Nouvel exercice', 'pen') + `<form id="fex" class="stackv"><label>Nom<input id="x-name" required maxlength="40"></label><label>Objectif<input id="x-goal" maxlength="100"></label><label>Étapes, une par ligne<textarea id="x-steps" required maxlength="1200"></textarea></label><label>Un conseil<input id="x-tip" maxlength="160"></label><label>Durée<select id="x-min"><option value="2">2 minutes</option><option value="3">3 minutes</option><option value="5">5 minutes</option></select></label><button class="btn">Ajouter au parcours</button></form>`),
    hist: async () => {
      const s = S(), names = { ok: 'Réussi', half: 'Presque', stop: 'Pause' }, id = D.meta.active;
      const show = (l, info) => sheet(headS('Toutes les séances', 'book') + `<p class="soft">${plu(l.length, 'séance')}${info}</p>` + l.map(x => `<div class="card" style="padding:12px 16px"><div class="row sp"><strong>${esc(x.n)}</strong><span class="tag">${x.g ? +x.g + ' sur 10' : names[x.r]}</span></div><p class="sm soft">${x.d}, ${mmss(x.s)}</p>${x.t ? `<p class="sm">${esc(x.t)}</p>` : ''}</div>`).join(''));
      const loc = s.sess.slice().reverse().map(x => ({ n: findEx(x.x)?.e.name || 'Exercice', r: x.r, s: x.s, t: x.t, g: x.g, d: nice(x.d) })); if (!SB) return show(loc, '');
      sheet(headS('Toutes les séances', 'book') + '<p>Chargement…</p>');
      try { const { data, error } = await SB.from('youki_seances').select('*').eq('chien', id).order('faite_le', { ascending: false }).limit(1000); if (error) throw error; const have = new Set(data.map(x => x.id)); if ($('#sheet').open) show([...getQ().filter(x => x.chien === id && !have.has(x.id)).reverse(), ...data].map(x => ({ n: x.exercice_nom, r: x.resultat, s: x.duree_s, t: x.note, g: x.sur10, d: new Date(x.faite_le).toLocaleString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) })), ''); }
      catch { if ($('#sheet').open) show(loc, ', depuis cet appareil (pas de réseau)'); }
    },
    logout: async (v, b) => { b.disabled = true; leaving = true; await limit(Promise.all([sendQ(), ...Object.keys(D).map(push)]), 6000); if (pending() && v !== 'oui') return sheet(headS('Tout n’est pas encore envoyé') + '<p>Le réseau manque. Vos dernières données restent sur cet appareil et partiront à votre prochaine connexion ici.</p><button class="btn" data-a="logout" data-v="oui">Me déconnecter quand même</button><button class="btn w" data-a="logshut">Rester connecté</button>'); await limit(SB.auth.signOut({ scope: 'local' }).catch(() => { }), 4000); try { localStorage.removeItem('youki-auth'); } catch { } location.reload(); }, logshut: () => { leaving = false; shut(); render(true); },
    delex: v => { const e = findEx(v)?.e; sheet(headS('Supprimer cet exercice ?') + `<p>« ${T(e.name)} » disparaîtra du parcours.</p><button class="btn" data-a="delex2" data-v="${v}">Supprimer</button><button class="btn w" data-a="shut">Garder</button>`); }, delex2: v => { D.meta.custom = D.meta.custom.filter(e => e.id !== v); touch('meta'); shut(); render(true); }
  };
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b); else if (ev.target.id === 'sheet' && !$('#sheet form')) shut(); });
  document.addEventListener('submit', ev => {
    ev.preventDefault(); const v = i => $('#' + i).value.trim();
    if (ev.target.id === 'fdog') { const id = ev.target.dataset.id, b = v('d-birth'), o = { name: v('d-name'), breed: v('d-breed') || 'Race à préciser', sex: v('d-sex'), birth: /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : '', coat: v('d-coat') }; if (!o.name) return toast('Il lui faut un prénom.'); if (id) { Object.assign(D['dog-' + id], o); touch('dog-' + id); } else { const n = 'd' + Date.now(); D['dog-' + n] = newDog(o); D.meta.dogs.push(n); D.meta.active = n; touch('dog-' + n); touch('meta'); } shut(); render(!!id); }
    if (ev.target.id === 'fex') { const st = v('x-steps').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 10); if (!v('x-name') || !st.length) return toast('Ajoutez un nom et au moins une étape.'); D.meta.custom.push({ id: 'x' + Date.now(), name: v('x-name'), icon: 'pen', diff: 2, min: +v('x-min'), goal: v('x-goal') || 'S’amuser et apprendre ensemble.', steps: st, tips: v('x-tip') ? [v('x-tip')] : [] }); touch('meta'); shut(); render(true); toast('Exercice ajouté, tout en bas du parcours.'); }
  });
  document.addEventListener('input', ev => { if (ev.target.id === 'jnote') editJ(j => { j.t = ev.target.value; }); if (ev.target.id === 'tnote') { R.note = ev.target.value; saveR(); } });
  $('#train').addEventListener('cancel', ev => { ev.preventDefault(); A.quit(); });
  $('#party').addEventListener('cancel', ev => { ev.preventDefault(); A.party(); });
  addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'aventure'; if (started && TABS.some(t => t[0] === h) && h !== tab) { tab = h; if ($('#sheet').open) shut(); render(); } });
  const late = () => setTimeout(() => { if (stale) refresh(); }, 50); for (const d of $$('dialog')) d.addEventListener('close', late); document.addEventListener('focusout', late);
  addEventListener('pagehide', flush);
  let shown = key();
  const wake = async () => { if (!started) return; if (document.hidden) return flush(); let ch = false; if (col) try { ch = await pull(); } catch { } if (key() !== shown) { if (jd === shown) jd = key(); shown = key(); ch = true; } if (ch) refresh(); if (window.youkiMaj && !typing()) location.reload(); };
  document.addEventListener('visibilitychange', wake); setInterval(() => { if (key() !== shown) wake(); }, 60000);

  /* ---------- Démarrage ---------- */
  const authErr = e => { const m = String(e?.message || '').toLowerCase(); return m.includes('invalid login') ? 'E-mail ou mot de passe incorrect.' : m.includes('not confirmed') ? 'Confirmez d’abord votre adresse avec le mail reçu.' : m.includes('already') ? 'Cette adresse a déjà un compte : connectez-vous.' : m.includes('rate') || m.includes('seconds') ? 'Trop d’essais, attendez une minute.' : m.includes('session missing') ? 'Ce lien a expiré. Demandez-en un nouveau.' : m.includes('different from the old') ? 'Choisissez un mot de passe différent de l’ancien.' : m.includes('password') ? 'Choisissez un autre mot de passe, d’au moins 8 caractères.' : m.includes('fetch') || m.includes('load failed') ? 'Pas de connexion internet.' : 'Ça n’a pas marché. Réessayez dans un instant.'; };
  /* Écran de connexion : ne se termine que lorsqu’une session existe */
  const gate = () => new Promise(res => {
    const box = $('#load'); let mode = recover ? 'new' : 'in';
    const draw = (msg = '', good) => {
      const [h, b] = { in: ['Content de vous revoir', 'Me connecter'], up: ['Créer mon compte', 'Commencer l’aventure'], lost: ['Mot de passe oublié', 'Recevoir le lien'], new: ['Nouveau mot de passe', 'Enregistrer'] }[mode], em = $('#a-mail')?.value || '';
      box.innerHTML = `<div class="auth">${dogArt('blanc', 'happy', {})}<h1>Youki Academy</h1><form id="fauth" class="card stackv" novalidate>${mode === 'in' || mode === 'up' ? `<div class="seg" style="margin:0"><button type="button" data-m="in" aria-pressed="${mode === 'in'}">Connexion</button><button type="button" data-m="up" aria-pressed="${mode === 'up'}">Nouveau compte</button></div>` : ''}<h2>${h}</h2>${mode === 'new' ? '' : `<label>E-mail<input id="a-mail" type="email" autocomplete="username" autocapitalize="off" inputmode="email" value="${esc(em)}"></label>`}${mode === 'lost' ? '' : `<label>Mot de passe<input id="a-pass" type="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}"></label>`}<p id="a-msg" role="status" class="sm" style="color:${good ? '#43230f' : '#a3230f'}">${esc(msg)}</p><button class="btn full">${b}</button>${mode === 'in' ? '<button type="button" class="lk2" data-m="lost">Mot de passe oublié ?</button>' : mode === 'lost' ? '<button type="button" class="lk2" data-m="in">Retour</button>' : ''}</form></div>`;
    };
    draw(/error_code=otp_expired|error=access_denied/.test(HASH) ? 'Ce lien a expiré. Demandez-en un nouveau.' : ''); box.onclick = ev => { const m = ev.target.closest('[data-m]'); if (m) { mode = m.dataset.m; draw(); } };
    box.addEventListener('submit', async ev => {
      ev.preventDefault(); ev.stopPropagation(); const email = $('#a-mail')?.value.trim(), password = $('#a-pass')?.value || '', b = ev.target.querySelector('.btn'), say = t => { $('#a-msg').textContent = t; b.disabled = false; };
      if (mode !== 'new' && !/^\S+@\S+\.\S+$/.test(email)) return say('Écrivez votre adresse e-mail.'); if ((mode === 'up' || mode === 'new') && password.length < 8) return say('Mot de passe : au moins 8 caractères.'); if (mode === 'in' && !password) return say('Écrivez votre mot de passe.');
      b.disabled = true; $('#a-msg').textContent = 'Un instant…';
      try {
        if (mode === 'lost') { const { error } = await SB.auth.resetPasswordForEmail(email, { redirectTo: HERE }); if (error) throw error; mode = 'in'; return draw('Si un compte existe, un mail vient de partir.', true); }
        const { data, error } = mode === 'new' ? await SB.auth.updateUser({ password }) : mode === 'in' ? await SB.auth.signInWithPassword({ email, password }) : await SB.auth.signUp({ email, password, options: { emailRedirectTo: HERE } }); if (error) throw error;
        if (mode === 'new') { recover = false; return res(data.user); }
        if (data.session) return res(data.session.user);
        const old = data.user?.identities?.length === 0; mode = 'in'; draw(old ? 'Cette adresse a déjà un compte : connectez-vous.' : 'Compte créé ! Ouvrez le mail de confirmation, puis connectez-vous ici.', !old);
      } catch (e) { say(authErr(e)); }
    });
  });

  $('#load').insertAdjacentHTML('afterbegin', dogArt('blanc', 'happy', {}, 'hop'));
  (async () => {
    if (SB) {
      /* Compte déjà connu : on démarre tout de suite, même sans réseau */
      const known = /access_token=/.test(HASH) ? null : jget('youki-auth', null)?.user;
      const user = known || await SB.auth.getSession().then(r => r.data.session?.user).catch(() => null);
      me = user && !recover ? user : await gate(); $('#load').innerHTML = dogArt('blanc', 'happy', {}, 'hop') + '<h1>Youki Academy</h1><p>L’aventure se prépare…</p>';
      LS += '-' + me.id;
    }
    loadLocal(); const h = location.hash.slice(1); if (TABS.some(t => t[0] === h)) tab = h; else if (/access_token|error=/.test(HASH)) try { history.replaceState(null, '', HERE); } catch { }
    const c = connect().then(ch => { if (ch) refresh(); return true; }).catch(() => false);
    if (!D[('dog-' + D.meta.active)].u) await limit(c, 7000);
    started = true; render(); $('#load').remove(); resume();
  })();
}
