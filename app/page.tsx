'use client';
import { useEffect, useRef, useState } from 'react';
import {
  BookOpen, Search, Plus, House, FolderOpen, StickyNote, Link2, Trash2, Pencil, X,
  ArrowLeft, ArrowRight, Check, ExternalLink, LayoutGrid, Rows3, MapPin, Film, Utensils, Sparkles, LogOut,
} from 'lucide-react';
import {
  categories, initialStore, loadStore, KEY, newId, isValidUsername, isValidUrl, searchEntries,
  type Entry, type Store,
} from '../lib/model';

const steps = ['Os teus objetivos', 'As tuas fontes', 'Os teus interesses', 'Personaliza', 'Extensão', 'Experimenta', 'O teu espaço'];
const goals = ['Organizar os meus favoritos', 'Planear uma viagem', 'Guardar receitas', 'Encontrar ideias', 'Criar uma biblioteca pessoal', 'Organizar estudos'];
const sources = ['Instagram', 'TikTok', 'YouTube', 'Pinterest', 'Google Maps', 'X', 'Capturas de ecrã', 'Navegador', 'Notas', 'Mensagens'];
const interests = ['Receitas', 'Restaurantes', 'Viagens', 'Eventos', 'Filmes', 'Séries', 'Livros', 'Artigos', 'Tutoriais', 'Maquilhagem', 'Aplicações', 'Jogos', 'Música', 'Treinos', 'Compras'];
const avatars = ['🌿', '🐼', '🦊', '🎨', '📚', '🚀', '🎧', '🌻'];

/* nós da ilustração "orbital" (percentagens dentro do quadrado) */
const nodes = [
  { Icon: Link2, x: 14, y: 22 },
  { Icon: MapPin, x: 86, y: 20 },
  { Icon: Utensils, x: 8, y: 62 },
  { Icon: Film, x: 92, y: 60 },
  { Icon: BookOpen, x: 26, y: 90 },
  { Icon: StickyNote, x: 74, y: 90 },
];

function Orbit({ small = false }: { small?: boolean }) {
  return (
    <div className={'orbit ' + (small ? 'small' : '')} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ln" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff7a2f" stopOpacity="0" />
            <stop offset="1" stopColor="#ff7a2f" stopOpacity=".9" />
          </linearGradient>
        </defs>
        {nodes.map((n, i) => (
          <line key={i} x1={n.x} y1={n.y} x2="50" y2="52" stroke="url(#ln)" strokeWidth=".35" strokeDasharray="1.5 1.5" className="flow" />
        ))}
      </svg>
      {nodes.map(({ Icon, x, y }, i) => (
        <span key={i} className="node" style={{ left: x + '%', top: y + '%', animationDelay: i * 0.4 + 's' }}>
          <Icon size={small ? 15 : 18} />
        </span>
      ))}
      <span className="core">
        <Sparkles size={small ? 20 : 26} />
      </span>
    </div>
  );
}

function ToggleList({ items, selected, onChange }: { items: string[]; selected: string[]; onChange: (s: string[]) => void }) {
  return (
    <div className="choices">
      {items.map(item => (
        <button
          type="button"
          className={'choice ' + (selected.includes(item) ? 'selected' : '')}
          key={item}
          aria-pressed={selected.includes(item)}
          onClick={() => onChange(selected.includes(item) ? selected.filter(s => s !== item) : [...selected, item])}
        >
          {item}
          {selected.includes(item) && <Check size={14} />}
        </button>
      ))}
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 6 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite';
}
function ago(iso: string) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat('pt', { numeric: 'auto' });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, s] of units) if (Math.abs(diff) >= s) return rtf.format(Math.round(diff / s), u);
  return 'agora mesmo';
}
function host(u?: string) {
  try { return u ? new URL(u).hostname.replace(/^www\./, '') : ''; } catch { return ''; }
}
function hue(cat: string) {
  let h = 0;
  for (const c of cat) h = (h * 31 + c.charCodeAt(0)) % 60;
  return 10 + h; // tons quentes: laranja → âmbar
}

export default function Page() {
  const [data, setData] = useState<Store>(initialStore), [ready, setReady] = useState(false), [step, setStep] = useState(0),
    [view, setView] = useState('home'), [query, setQuery] = useState(''), [category, setCategory] = useState('Todos'),
    [modal, setModal] = useState<'note' | 'link' | 'collection' | null>(null), [editing, setEditing] = useState<string | null>(null),
    [title, setTitle] = useState(''), [content, setContent] = useState(''), [url, setUrl] = useState(''),
    [entryCategory, setEntryCategory] = useState('Outros'), [collectionId, setCollectionId] = useState(''),
    [error, setError] = useState(''), [layout, setLayout] = useState<'grid' | 'list'>('grid'), [quick, setQuick] = useState(''), [menu, setMenu] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = { ...loadStore() };
    if (new URLSearchParams(location.search).has('inicio')) { // /?inicio=1 recomeça o cadastro (mantém os conteúdos)
      s.onboardingDone = false;
      history.replaceState(null, '', location.pathname);
    }
    setData(s); setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(data)); }, [data, ready]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && modal) { e.preventDefault(); saveModal(); }
      const t = e.target as HTMLElement;
      if (e.key === '/' && !modal && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t?.tagName)) { e.preventDefault(); searchRef.current?.focus(); }
    };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  });

  const updateProfile = (patch: Partial<Store['profile']>) => setData(p => ({ ...p, profile: { ...p.profile, ...patch } }));
  function closeModal() { setModal(null); setError(''); setEditing(null); }
  function openModal(kind: 'note' | 'link' | 'collection', entry?: Entry) {
    setModal(kind); setEditing(entry?.id || null); setTitle(entry?.title || ''); setContent(entry?.content || '');
    setUrl(entry?.url || ''); setEntryCategory(entry?.category || 'Outros'); setCollectionId(entry?.collectionId || ''); setError('');
  }
  function saveModal() {
    if (!modal) return;
    if (!title.trim()) { setError('Introduz um título.'); return; }
    if (modal === 'link' && !isValidUrl(url)) { setError('Introduz um URL HTTP ou HTTPS válido.'); return; }
    if (modal === 'collection') {
      if (data.collections.some(c => c.name.toLowerCase() === title.trim().toLowerCase() && c.id !== editing)) { setError('Já existe uma coleção com esse nome.'); return; }
      setData(p => ({ ...p, collections: editing ? p.collections.map(c => c.id === editing ? { ...c, name: title.trim() } : c) : [...p.collections, { id: newId(), name: title.trim() }] }));
      closeModal(); return;
    }
    const now = new Date().toISOString();
    const entry: Entry = {
      id: editing || newId(), type: modal, title: title.trim(), content: content.trim(), url: modal === 'link' ? url.trim() : undefined,
      category: entryCategory, collectionId: collectionId || undefined,
      createdAt: data.entries.find(e => e.id === editing)?.createdAt || now, updatedAt: now,
    };
    setData(p => ({ ...p, entries: editing ? p.entries.map(e => e.id === editing ? entry : e) : [entry, ...p.entries] }));
    closeModal();
  }
  function removeEntry(id: string) { if (confirm('Eliminar este conteúdo?')) setData(p => ({ ...p, entries: p.entries.filter(e => e.id !== id) })); }
  function removeCollection(id: string) {
    if (confirm('Eliminar a coleção? Os conteúdos serão mantidos.')) {
      setData(p => ({ ...p, collections: p.collections.filter(c => c.id !== id), entries: p.entries.map(e => e.collectionId === id ? { ...e, collectionId: undefined } : e) }));
      setView('home');
    }
  }
  function nextStep() {
    if (step === 3) {
      if (!data.profile.name.trim()) { setError('Introduz o teu nome.'); return; }
      if (!isValidUsername(data.profile.username)) { setError('O username deve ter entre 3 e 30 letras, números ou underscores.'); return; }
    }
    setError('');
    if (step === 6) setData(p => ({ ...p, onboardingDone: true })); else setStep(s => s + 1);
  }
  function logout() {
    if (!confirm('Terminar sessão? Os teus conteúdos ficam guardados neste navegador.')) return;
    setMenu(false); setStep(0); setView('home'); setQuery(''); setCategory('Todos'); setError('');
    setData(p => ({ ...p, onboardingDone: false, profile: initialStore.profile }));
  }
  function quickSave(e: React.FormEvent) {
    e.preventDefault();
    const v = quick.trim();
    if (!v) return;
    if (isValidUrl(v)) { openModal('link'); setUrl(v); setTitle(host(v)); } else { openModal('note'); setTitle(v); }
    setQuick('');
  }
  const go = (v: string) => setView(v);

  if (!ready) return <main className="loading"><span className="pulse" />A abrir Findora…</main>;

  /* ───────────── ONBOARDING ───────────── */
  if (!data.onboardingDone) return (
    <div className="onboarding">
      <aside className="welcome">
        <div className="glow" />
        <div className="brand"><Sparkles size={18} /> Findora</div>
        <h1>As tuas descobertas merecem <em>um lugar.</em></h1>
        <p>Receitas, lugares, artigos e ideias. Guarda tudo e encontra quando precisares — sem confusão.</p>
        <Orbit />
        <div className="step-list">
          {steps.map((s, i) => <div key={s} className={'step ' + (i === step ? 'active' : i < step ? 'done' : '')}><span>{i < step ? '✓' : i + 1}</span>{s}</div>)}
        </div>
        <small>Aplicação independente • Sem afiliação à Albo</small>
      </aside>
      <main className="wizard">
        <div className="wizard-head">
          <button className="text-button" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}><ArrowLeft size={15} /> Voltar</button>
          <small>Etapa {step + 1} de 7</small>
        </div>
        <div className="progress"><div style={{ width: `${(step + 1) / 7 * 100}%` }} /></div>
        <div className="wizard-content" key={step}>
          {step === 0 && <><span className="eyebrow">OS TEUS OBJETIVOS</span><h2>O que tornaria o Findora mais útil para ti?</h2><p>Escolhe o que gostarias de fazer.</p><ToggleList items={goals} selected={data.profile.goals} onChange={g => updateProfile({ goals: g })} /></>}
          {step === 1 && <><span className="eyebrow">AS TUAS FONTES</span><h2>Onde costumas guardar conteúdos?</h2><p>Podes selecionar várias opções. Não ligamos a estas contas.</p><ToggleList items={sources} selected={data.profile.sources} onChange={s => updateProfile({ sources: s })} /></>}
          {step === 2 && <><span className="eyebrow">OS TEUS INTERESSES</span><h2>O que gostas de guardar?</h2><p>Escolhe os teus temas favoritos.</p><ToggleList items={interests} selected={data.profile.interests} onChange={s => updateProfile({ interests: s })} /></>}
          {step === 3 && <><span className="eyebrow">PERSONALIZAÇÃO</span><h2>Sente-te em casa.</h2><p>Cria um perfil fictício ou usa os teus próprios dados locais.</p>
            <label>Como te devemos chamar?<input value={data.profile.name} onChange={e => updateProfile({ name: e.target.value })} maxLength={120} placeholder="O teu nome" /></label>
            <label>Escolhe um username<input value={data.profile.username} onChange={e => updateProfile({ username: e.target.value.replace(/^@/, '') })} placeholder="username" /></label>
            <small>3–30 caracteres: letras, números e underscores.</small>
            <label>Escolhe um avatar (opcional)</label>
            <div className="choices">{avatars.map(a => <button key={a} className={'avatar ' + (data.profile.avatar === a ? 'selected' : '')} onClick={() => updateProfile({ avatar: a })}>{a}</button>)}</div></>}
          {step === 4 && <><span className="eyebrow">EXTENSÃO</span><h2>Leva o Findora para o teu navegador.</h2><p>Uma extensão de navegador poderá ser adicionada no futuro. Esta versão já permite guardar links manualmente.</p><div className="info-card"><BookOpen /><div><b>Guardar sem extensão</b><p>Cola um URL na tua biblioteca, sem instalar nada.</p></div></div></>}
          {step === 5 && <><span className="eyebrow">EXPERIMENTA</span><h2>As tuas primeiras descobertas.</h2><p>Exemplos de conteúdos que poderás guardar. Não são adicionados automaticamente.</p>
            {[['Guia de Quioto', 'https://en.wikivoyage.org/wiki/Kyoto'], ['Panquecas', 'https://www.bbcgoodfood.com/recipes'], ['O Hobbit', 'https://en.wikipedia.org/wiki/The_Hobbit']].map(([t, u]) =>
              <div className="sample" key={t}><span>🔖 {t}</span><a href={u} target="_blank" rel="noopener noreferrer">Abrir exemplo <ExternalLink size={13} /></a></div>)}</>}
          {step === 6 && <><span className="eyebrow">O TEU ESPAÇO</span><h2>Escolhe como começar.</h2><p>O Findora MVP é gratuito e guarda os teus dados neste navegador.</p><div className="plan"><h3>Findora Local</h3><strong>Grátis</strong><p>Links, notas, coleções, pesquisa e filtros.</p><span>✓ Sem pagamentos ou integrações externas</span></div></>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary next" onClick={nextStep}>{step === 4 || step === 5 ? 'Continuar sem extensão' : step === 6 ? 'Entrar na minha biblioteca' : 'Continuar'} <ArrowRight size={16} /></button>
        </div>
      </main>
    </div>
  );

  /* ───────────── APP ───────────── */
  const colId = view.startsWith('collection:') ? view.split(':')[1] : undefined;
  const visible = searchEntries(data.entries, query, category, colId).filter(e => view === 'notes' ? e.type === 'note' : true);
  const nLinks = data.entries.filter(e => e.type === 'link').length;
  const nNotes = data.entries.length - nLinks;
  const heading = view === 'notes' ? 'Notas' : view === 'collections' ? 'Coleções' : colId ? data.collections.find(c => c.id === colId)?.name || 'Coleção' : 'As tuas descobertas';
  const firstName = data.profile.name.trim().split(' ')[0];
  const nav = [
    { id: 'home', label: 'Início', Icon: House, active: view === 'home' },
    { id: 'notes', label: 'Notas', Icon: StickyNote, active: view === 'notes' },
    { id: 'collections', label: 'Coleções', Icon: FolderOpen, active: view === 'collections' || !!colId },
  ];

  return (
    <div className="app-shell">
      <div className="glow app-glow" />
      <aside className="sidebar">
        <div className="side-logo"><Sparkles size={20} /></div>
        {nav.map(({ id, label, Icon, active }) => <button key={id} title={label} aria-label={label} className={active ? 'active' : ''} onClick={() => go(id)}><Icon /></button>)}
        <button className="side-bottom" aria-label="Perfil" aria-haspopup="menu" aria-expanded={menu} title={data.profile.name + ' · @' + data.profile.username} onClick={() => setMenu(m => !m)}>{data.profile.avatar}</button>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <div className="search">
            <Search size={17} />
            <input ref={searchRef} aria-label="Pesquisar conteúdos" value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar os teus conteúdos..." />
            <kbd>/</kbd>
          </div>
          <div className="header-actions">
            <button className="secondary" onClick={() => openModal('note')}><StickyNote size={16} /> <span>Nova nota</span></button>
            <button className="primary" onClick={() => openModal('link')}><Plus size={17} /> <span>Guardar link</span></button>
          </div>
          <button className="profile-btn" aria-label="Perfil" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(m => !m)}>{data.profile.avatar}</button>
        </header>

        {view === 'home' && !query && category === 'Todos' && (
          <section className="hero">
            <span className="eyebrow">{greeting().toUpperCase()}</span>
            <h1>{firstName ? <>{firstName}, o que descobriste <em>hoje?</em></> : <>O que descobriste <em>hoje?</em></>}</h1>
            <form className="quick" onSubmit={quickSave}>
              <Link2 size={18} />
              <input aria-label="Guardar rapidamente" value={quick} onChange={e => setQuick(e.target.value)} placeholder="Cola um link ou escreve uma ideia…" />
              <button className="primary" type="submit">Guardar <ArrowRight size={15} /></button>
            </form>
            <div className="stats">
              <div><strong>{data.entries.length}</strong><span>conteúdos</span></div>
              <div><strong>{nLinks}</strong><span>links</span></div>
              <div><strong>{nNotes}</strong><span>notas</span></div>
              <div><strong>{data.collections.length}</strong><span>coleções</span></div>
            </div>
          </section>
        )}

        <nav className="filters" aria-label="Categorias">
          {categories.map(c => <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}
        </nav>

        <section className="content">
          <div className="content-heading">
            <div><span className="eyebrow">A TUA BIBLIOTECA</span><h2>{heading}</h2></div>
            <div className="heading-actions">
              {view === 'collections' && <button className="secondary" onClick={() => openModal('collection')}><Plus size={16} /> <span>Nova coleção</span></button>}
              {view !== 'collections' && (
                <div className="seg" role="group" aria-label="Modo de visualização">
                  <button aria-label="Grelha" className={layout === 'grid' ? 'on' : ''} onClick={() => setLayout('grid')}><LayoutGrid size={16} /></button>
                  <button aria-label="Lista" className={layout === 'list' ? 'on' : ''} onClick={() => setLayout('list')}><Rows3 size={16} /></button>
                </div>
              )}
            </div>
          </div>

          {view === 'collections' ? (
            <div className="cards">
              {data.collections.map(c => (
                <article className="entry-card" key={c.id}>
                  <div className="entry-icon"><FolderOpen size={20} /></div>
                  <h3>{c.name}</h3>
                  <p>{data.entries.filter(e => e.collectionId === c.id).length} conteúdos</p>
                  <div className="card-actions">
                    <button onClick={() => setView('collection:' + c.id)}>Abrir <ArrowRight size={14} /></button>
                    <span className="spacer" />
                    <button aria-label={'Editar ' + c.name} onClick={() => openModal('collection', { id: c.id, title: c.name } as Entry)}><Pencil size={15} /></button>
                    <button aria-label={'Eliminar ' + c.name} onClick={() => removeCollection(c.id)}><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
              {!data.collections.length && (
                <div className="empty"><Orbit small /><h3>Cria a tua primeira coleção</h3><p>Organiza os teus links e notas por assunto.</p><button className="primary" onClick={() => openModal('collection')}>Criar coleção</button></div>
              )}
            </div>
          ) : visible.length ? (
            <div className={'cards ' + layout}>
              {visible.map(e => (
                <article className="entry-card" key={e.id} style={{ ['--h' as string]: hue(e.category) }}>
                  <div className="card-top">
                    <div className="entry-icon">{e.type === 'note' ? <StickyNote size={18} /> : <Link2 size={18} />}</div>
                    <span className="tag"><i />{e.category}</span>
                  </div>
                  <h3>{e.title}</h3>
                  <p>{e.content || e.url || 'Sem descrição'}</p>
                  <div className="meta">{e.url ? host(e.url) : 'Nota'} · {ago(e.updatedAt)}</div>
                  <div className="card-actions">
                    {e.url && <a href={e.url} target="_blank" rel="noopener noreferrer">Abrir <ExternalLink size={14} /></a>}
                    <span className="spacer" />
                    <button onClick={() => openModal(e.type, e)} aria-label={'Editar ' + e.title}><Pencil size={15} /></button>
                    <button onClick={() => removeEntry(e.id)} aria-label={'Eliminar ' + e.title}><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <Orbit small />
              <h3>{query || category !== 'Todos' ? 'Nenhum resultado encontrado' : 'Há espaço para a tua próxima descoberta'}</h3>
              <p>{query || category !== 'Todos' ? 'Experimenta outra pesquisa ou categoria.' : 'Guarda um link ou cria uma nota para começar.'}</p>
              <div className="empty-actions"><button className="primary" onClick={() => openModal('link')}>Guardar link</button><button className="secondary" onClick={() => openModal('note')}>Criar nota</button></div>
            </div>
          )}
        </section>
        <footer>Findora é uma aplicação independente, não afiliada à Albo. Dados guardados neste navegador.</footer>
      </main>

      {menu && <>
        <div className="menu-backdrop" onClick={() => setMenu(false)} />
        <div className="profile-menu" role="menu">
          <div className="pm-head"><span>{data.profile.avatar}</span><div><b>{data.profile.name}</b><small>@{data.profile.username}</small></div></div>
          <button role="menuitem" onClick={logout}><LogOut size={16} /> Terminar sessão</button>
        </div>
      </>}

      <nav className="mobile-nav" aria-label="Navegação principal">
        {nav.map(({ id, label, Icon, active }) => <button key={id} aria-label={label} className={active ? 'active' : ''} onClick={() => go(id)}><Icon /><span>{label}</span></button>)}
      </nav>

      {modal && (
        <div className="overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget && confirm('Fechar o editor? Alterações não guardadas serão perdidas.')) closeModal(); }}>
          <section className="dialog" role="dialog" aria-modal="true" aria-label={modal === 'note' ? 'Editor de notas' : modal === 'link' ? 'Editor de links' : 'Editor de coleções'}>
            <div className="dialog-top">
              <span>{editing ? 'Editar' : modal === 'note' ? 'Nova nota' : modal === 'link' ? 'Novo link' : 'Nova coleção'}</span>
              <button className="icon-btn" aria-label="Fechar" onClick={() => { if (confirm('Fechar o editor? Alterações não guardadas serão perdidas.')) closeModal(); }}><X size={19} /></button>
            </div>
            <input autoFocus className="title-input" placeholder={modal === 'collection' ? 'Nome da coleção' : 'Título'} value={title} onChange={e => setTitle(e.target.value)} maxLength={180} />
            {modal === 'link' && <input className="field" placeholder="https://exemplo.com" value={url} onChange={e => setUrl(e.target.value)} />}
            {modal !== 'collection' && <>
              <textarea className="note-body" placeholder={modal === 'note' ? 'Começa a escrever...' : 'Descrição (opcional)'} value={content} onChange={e => setContent(e.target.value)} />
              <div className="dialog-fields">
                <label>Categoria<select value={entryCategory} onChange={e => setEntryCategory(e.target.value)}>{categories.filter(c => c !== 'Todos').map(c => <option key={c}>{c}</option>)}</select></label>
                <label>Coleção<select value={collectionId} onChange={e => setCollectionId(e.target.value)}><option value="">Sem coleção</option>{data.collections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              </div>
            </>}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="dialog-footer"><small>Ctrl/⌘ + Enter para guardar</small><button className="primary" onClick={saveModal}>Guardar <Check size={16} /></button></div>
          </section>
        </div>
      )}
    </div>
  );
}
