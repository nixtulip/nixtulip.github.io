// Quando a ISO estiver no ar, cole o link entre as aspas. Vazio = o botão avisa "em breve".
const LINK_DA_ISO = 'https://sourceforge.net/projects/nixtulip/files/20261230/nixtulip-20261230-1720.iso/download';
const TAMANHO = 2.4, SHA256 = '429d4e48917265f340025777f399238b07138b6171ce142d8397f52a86a2f1c2';

const $ = q => document.querySelector(q), todos = q => document.querySelectorAll(q);
let lingua = -1;
const t = k => TEXTOS[k][lingua];
const guarda = { ler() { try { return localStorage.idioma; } catch { return null; } }, por(v) { try { localStorage.idioma = v; } catch {} } };

// ---- atalhos com desenho de tecla
const NOMES = { S: 'Super', H: 'Shift', C: 'Ctrl', A: 'Alt' };
const acao = c => ACOES[ATALHOS[c]][lingua].replace('{}', c.at(-1));
function cria(tag, classe, ...filhos) { const e = document.createElement(tag); if (classe) e.className = classe; e.append(...filhos); return e; }
function teclas(c) {
  const i = c.indexOf('+'), L = [...[...c.slice(0, i)].map(m => NOMES[m]), c.slice(i + 1)];
  return L.flatMap((k, n) => { const x = cria('kbd', k === 'Space' ? 'larga' : k.length > 1 ? 'media' : '', k); return n ? [cria('i', '', '+'), x] : [x]; });
}
function atalhos() {
  $('#teclas').replaceChildren(...GRUPOS.map(([g, L]) => cria('div', '', cria('h3', '', t(g)), cria('dl', '', ...L.map(c => cria('div', '', cria('dt', '', ...teclas(c)), cria('dd', '', acao(c))))))));
}

// ---- novidades: última versão do changelog.md
async function novidades() {
  const daqui = lingua, caixa = $('#novidades');
  let txt = '';
  for (const f of IDIOMAS[lingua][0] === 'pt-BR' ? ['changelog.md'] : ['changelog.en.md', 'changelog.md']) {
    try { const r = await fetch(f); if (r.ok) { txt = await r.text(); break; } } catch {}
  }
  if (daqui !== lingua) return;
  const partes = txt.split(/^## /m), linhas = (partes[1] ?? partes[0].replace(/^# .*$/m, '')).split('\n').map(l => l.trim()).filter(Boolean);
  caixa.replaceChildren();
  let ul;
  linhas.forEach((l, i) => {
    const item = /^[-*] /.test(l), e = document.createElement(item ? 'li' : 'p');
    l.replace(/^[-*] /, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').split('**').forEach((p, n) => { if (n % 2 || (partes[1] && !i)) { const b = document.createElement('b'); b.textContent = p; e.append(b); } else e.append(p); });
    if (item) { if (!ul) caixa.append(ul = document.createElement('ul')); ul.append(e); } else { ul = null; caixa.append(e); }
  });
}

// ---- idioma
function usa(i) {
  lingua = i; document.documentElement.lang = IDIOMAS[i][0];
  todos('[data-t]').forEach(e => { e.innerHTML = t(e.dataset.t); });
  $('#idioma').textContent = IDIOMAS[i][1]; $('#idioma').setAttribute('aria-label', t('idioma') + ': ' + IDIOMAS[i][1]);
  todos('[data-alt]').forEach(e => { e.alt = t(e.dataset.alt); });
  todos('.acao span').forEach(e => { e.textContent = LINK_DA_ISO ? `ISO, ${TAMANHO.toLocaleString(IDIOMAS[i][0])} GB` : t('embreve'); });
  if (document.body.dataset.titulo) document.title = t(document.body.dataset.titulo) + ': Nixtulip Linux';
  if (!$('#soma')) return;      // o resto só existe na página inicial
  $('#soma').textContent = LINK_DA_ISO ? 'SHA256 ' + SHA256 : '';
  atalhos(); novidades();
}
function pergunta() {
  const d = $('#escolha'), pref = (navigator.languages ?? [navigator.language]).map(l => IDIOMAS.findIndex(([c]) => c.slice(0, 2) === l.slice(0, 2).toLowerCase())).find(i => i >= 0) ?? 1;
  const inicio = lingua < 0 ? pref : lingua;
  const mostra = i => { $('#pergunta').textContent = TEXTOS.escolha[i]; };
  $('#linguas').replaceChildren(...IDIOMAS.map(([cod, nome], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.lang = cod; b.textContent = nome;
    b.onfocus = () => mostra(i); b.onmouseenter = () => b.focus();
    b.onclick = () => { guarda.por(cod); usa(i); d.close(); };
    return b;
  }));
  d.onkeydown = e => {
    const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!n) return;
    const L = [...$('#linguas').children]; e.preventDefault(); L[(L.indexOf(document.activeElement) + n + L.length) % L.length].focus();
  };
  mostra(inicio); d.showModal(); $('#linguas').children[inicio].focus();
}
const salvo = IDIOMAS.findIndex(([c]) => c === guarda.ler());
$('#escolha').addEventListener('close', () => { if (lingua < 0) usa(1); });
if (salvo >= 0) usa(salvo); else pergunta();
$('#idioma').onclick = pergunta;
if (LINK_DA_ISO) todos('.baixar').forEach(a => { a.href = LINK_DA_ISO; });

// ---- barra: marca a seção atual; as teclas 1 a 6 trocam de seção, como as áreas do i3
const secoes = [...todos('main section')];
function marca() {
  let atual = secoes.filter(s => s.getBoundingClientRect().top < innerHeight * .4).at(-1);
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) atual = secoes.at(-1);
  todos('nav a').forEach(a => a.classList.toggle('aqui', !a.classList.contains('marca') && a.hash === '#' + atual?.id));
}
addEventListener('scroll', marca, { passive: true }); marca();
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || $('#escolha').open || !/^[1-6]$/.test(e.key)) return;
  secoes[+e.key]?.scrollIntoView();
});
