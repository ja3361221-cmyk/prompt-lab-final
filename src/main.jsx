import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Lock, Search, Sparkles, Copy, ShieldCheck, LogOut, Crown, Eye,
  UserPlus, Settings, Database, Layers3, WandSparkles, CheckCircle2,
  AlertTriangle, KeyRound, Star, Filter, ChevronDown, Zap
} from 'lucide-react'
import { supabase, hasSupabaseConfig } from './lib/supabaseClient'
import { seedPrompts } from './lib/seedPrompts'
import './styles.css'

function copyText(text) {
  navigator.clipboard?.writeText(text)
}

function toast(msg) {
  window.dispatchEvent(new CustomEvent('toast', { detail: msg }))
}

function normalizePrompt(p) {
  return {
    id: p.id || p.code,
    code: p.code || p.id,
    title: p.title || p.titulo,
    category: p.category || p.categoria,
    style: p.style || p.estilo,
    objective: p.objective || p.objetivo,
    impact_level: p.impact_level || p.nivel,
    composition: p.composition || p.composicao,
    format: p.format || p.formato,
    short_copy: p.short_copy || p.copy_curta,
    prompt_full: p.prompt_full || p.prompt || '',
    prompt_short: p.prompt_short || p.prompt_curto || '',
    negative_prompt: p.negative_prompt || p.negative || '',
    variant_dark: p.variant_dark || p.variacao_dark || '',
    variant_clean: p.variant_clean || p.variacao_clean || '',
    variant_surreal: p.variant_surreal || p.variacao_surreal || '',
    fix_1: p.fix_1 || p.correcao_1 || '',
    fix_2: p.fix_2 || p.correcao_2 || '',
    fix_3: p.fix_3 || p.correcao_3 || '',
    is_premium: p.is_premium ?? true,
    status: p.status || 'published'
  }
}

function App() {
  const [toastText, setToastText] = useState('')
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [view, setView] = useState('home')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handler = (e) => {
      setToastText(e.detail)
      setTimeout(() => setToastText(''), 1600)
    }
    window.addEventListener('toast', handler)
    return () => window.removeEventListener('toast', handler)
  }, [])

  useEffect(() => {
    async function init() {
      if (!hasSupabaseConfig) {
        setLoading(false)
        return
      }
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
      if (data.session) {
        await loadProfile(data.session.user.id)
      }
      setLoading(false)
    }
    init()

    if (hasSupabaseConfig) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
        setSession(newSession)
        if (newSession) await loadProfile(newSession.user.id)
        else setProfile(null)
      })
      return () => listener.subscription.unsubscribe()
    }
  }, [])

  async function loadProfile(userId) {
    if (!hasSupabaseConfig) return
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (!error) setProfile(data)
  }

  const isApproved = profile?.access_status === 'approved'
  const isAdmin = profile?.role === 'admin'

  if (loading) return <ScreenLoader />

  return (
    <>
      <SiteHeader
        session={session}
        profile={profile}
        setView={setView}
        isApproved={isApproved}
        isAdmin={isAdmin}
      />

      {!session && view !== 'home' ? (
        <AuthPage />
      ) : session && !isApproved ? (
        <PendingAccess profile={profile} />
      ) : view === 'lab' && session && isApproved ? (
        <PromptLab isAdmin={isAdmin} />
      ) : view === 'admin' && session && isAdmin ? (
        <AdminPanel />
      ) : (
        <Landing setView={setView} session={session} isApproved={isApproved} />
      )}

      <div className={toastText ? 'toast show' : 'toast'}>{toastText}</div>
    </>
  )
}

function ScreenLoader() {
  return (
    <div className="screen-loader">
      <div className="orb"></div>
      <strong>Carregando Prompt Lab...</strong>
    </div>
  )
}

function SiteHeader({ session, profile, setView, isApproved, isAdmin }) {
  async function logout() {
    if (hasSupabaseConfig) await supabase.auth.signOut()
    setView('home')
  }

  return (
    <header className="site-header">
      <button className="brand" onClick={() => setView('home')}>
        <span className="brand-mark">JC</span>
        <span>
          <strong>JONATAN CREATIVE</strong>
          <small>Prompt Lab PRO</small>
        </span>
      </button>

      <nav className="nav">
        <button onClick={() => setView('home')}>Home</button>
        {session && isApproved && <button onClick={() => setView('lab')}>Banco PRO</button>}
        {session && isAdmin && <button onClick={() => setView('admin')}>Admin</button>}
        {!session ? (
          <button className="nav-primary" onClick={() => setView('login')}>Entrar</button>
        ) : (
          <button className="nav-primary" onClick={logout}><LogOut size={16}/> Sair</button>
        )}
      </nav>
    </header>
  )
}

function Landing({ setView, session, isApproved }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-grid"></div>
        <div className="hero-content">
          <span className="pill"><Crown size={16}/> ACESSO AUTORIZADO • DIREÇÃO VISUAL</span>
          <h1>O laboratório premium de prompts da Jonatan Creative.</h1>
          <p>
            Uma plataforma fechada para prompts de alto impacto, banco de estilos, engenharia visual,
            filtros inteligentes e método de manipulação de prompt.
          </p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => setView(session && isApproved ? 'lab' : 'login')}>
              {session && isApproved ? 'Abrir Banco PRO' : 'Solicitar / Entrar'}
            </button>
            <a className="btn ghost" href="#estrutura">Ver estrutura</a>
          </div>
        </div>
      </section>

      <section className="stats">
        <div><strong>1200+</strong><span>prompts iniciais</span></div>
        <div><strong>12</strong><span>categorias premium</span></div>
        <div><strong>10</strong><span>estilos visuais</span></div>
        <div><strong>100%</strong><span>acesso controlado</span></div>
      </section>

      <section id="estrutura" className="agency-section">
        <div>
          <span className="eyebrow">AGÊNCIA + DIREÇÃO VISUAL</span>
          <h2>Não é biblioteca comum. É um sistema de criação.</h2>
          <p>
            Cada prompt foi estruturado para ter sujeito, cena, composição, câmera, luz, textura,
            paleta, acabamento, negative, variações e correções. A ideia é o usuário sentir que está
            usando um método de diretor visual.
          </p>
        </div>
        <div className="feature-grid">
          <Feature icon={<ShieldCheck/>} title="Acesso autorizado" text="Só entra quem você aprovar no painel administrativo."/>
          <Feature icon={<Database/>} title="Banco real" text="Supabase com tabela de prompts, usuários, favoritos e uso."/>
          <Feature icon={<WandSparkles/>} title="Prompt expert" text="Prompt completo, curto, negative, variações e correções."/>
          <Feature icon={<Layers3/>} title="Filtros premium" text="Categoria, estilo, nível, objetivo, composição e busca."/>
        </div>
      </section>

      <section className="dna-section">
        <span className="eyebrow">DNA JONATAN CREATIVE</span>
        <h2>Assinatura visual reconhecível.</h2>
        <div className="dna-list">
          {[
            'impacto visual imediato', 'luz cinematográfica', 'textura rica',
            'contraste premium', 'storytelling visual', 'espaço para tipografia',
            'acabamento de campanha', 'visual que para o scroll'
          ].map(item => <span key={item}>{item}</span>)}
        </div>
      </section>
    </main>
  )
}

function Feature({ icon, title, text }) {
  return (
    <article className="feature">
      <div>{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

function AuthPage() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (!hasSupabaseConfig) {
      alert('Configure o Supabase primeiro. Veja docs/LEIA_PRIMEIRO.md')
      return
    }
    setLoading(true)
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) alert('Login inválido ou sem cadastro.')
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      })
      if (error) alert(error.message)
      else alert('Cadastro solicitado. Aguarde aprovação do administrador.')
    }
    setLoading(false)
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Lock size={34}/>
        <h2>{mode === 'login' ? 'Entrar no Prompt Lab' : 'Solicitar acesso'}</h2>
        <p>{mode === 'login' ? 'Área privada para usuários autorizados.' : 'Seu cadastro ficará pendente até aprovação.'}</p>

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <>
              <label>Nome</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Seu nome" required/>
            </>
          )}
          <label>E-mail</label>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="email@exemplo.com" type="email" required/>
          <label>Senha</label>
          <input value={password} onChange={e => setPassword(e.target.value)} placeholder="mínimo 6 caracteres" type="password" required/>
          <button className="btn primary full" disabled={loading}>{loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Solicitar acesso'}</button>
        </form>

        <button className="switch" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'Não tenho acesso ainda' : 'Já tenho login'}
        </button>
      </section>
    </main>
  )
}

function PendingAccess({ profile }) {
  return (
    <main className="pending">
      <section className="auth-card">
        <AlertTriangle size={38}/>
        <h2>Acesso pendente</h2>
        <p>Seu cadastro foi criado, mas ainda precisa de aprovação do administrador.</p>
        <div className="pending-box">
          <strong>Status:</strong> {profile?.access_status || 'pending'}
        </div>
        <p>Depois da aprovação, você conseguirá acessar o Banco PRO.</p>
      </section>
    </main>
  )
}

function PromptLab({ isAdmin }) {
  const [prompts, setPrompts] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('')
  const [style, setStyle] = useState('')
  const [level, setLevel] = useState('')
  const [selected, setSelected] = useState(null)
  const [limit, setLimit] = useState(48)

  useEffect(() => {
    loadPrompts()
  }, [])

  async function loadPrompts() {
    setLoading(true)
    if (hasSupabaseConfig) {
      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('status', 'published')
        .order('code', { ascending: true })
      if (!error && data?.length) {
        setPrompts(data.map(normalizePrompt))
        setLoading(false)
        return
      }
    }
    setPrompts(seedPrompts.map(normalizePrompt))
    setLoading(false)
  }

  const categories = useMemo(() => [...new Set(prompts.map(p => p.category).filter(Boolean))].sort(), [prompts])
  const styles = useMemo(() => [...new Set(prompts.map(p => p.style).filter(Boolean))].sort(), [prompts])
  const levels = useMemo(() => [...new Set(prompts.map(p => p.impact_level).filter(Boolean))].sort(), [prompts])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    return prompts.filter(p => {
      const hay = `${p.code} ${p.title} ${p.category} ${p.style} ${p.objective} ${p.impact_level} ${p.prompt_full}`.toLowerCase()
      return (!q || hay.includes(q))
        && (!cat || p.category === cat)
        && (!style || p.style === style)
        && (!level || p.impact_level === level)
    })
  }, [prompts, query, cat, style, level])

  return (
    <main className="lab">
      <section className="lab-hero">
        <div>
          <span className="eyebrow">BANCO PROTEGIDO</span>
          <h1>Prompt Lab PRO</h1>
          <p>Escolha, copie, manipule e transforme prompts em direção visual premium.</p>
        </div>
        <div className="lab-badge">
          <Crown/>
          <strong>{prompts.length}</strong>
          <span>prompts carregados</span>
        </div>
      </section>

      <section className="filter-panel">
        <div className="searchbox">
          <Search size={18}/>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar: colecionável, carro, anime, oceano, dark tech..."/>
        </div>
        <select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="">Todas categorias</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={style} onChange={e => setStyle(e.target.value)}>
          <option value="">Todos estilos</option>
          {styles.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={level} onChange={e => setLevel(e.target.value)}>
          <option value="">Todos níveis</option>
          {levels.map(l => <option key={l}>{l}</option>)}
        </select>
      </section>

      <div className="result-line">
        <span>{filtered.length} prompts encontrados</span>
        <button onClick={() => { setQuery(''); setCat(''); setStyle(''); setLevel('') }}><Filter size={16}/> Limpar</button>
      </div>

      {loading ? <ScreenLoader/> : (
        <section className="prompt-grid">
          {filtered.slice(0, limit).map(p => (
            <PromptCard key={p.code || p.id} prompt={p} onOpen={() => setSelected(p)} />
          ))}
        </section>
      )}

      {limit < filtered.length && <button className="btn ghost center" onClick={() => setLimit(limit + 48)}>Carregar mais</button>}

      {selected && <PromptModal prompt={selected} onClose={() => setSelected(null)} />}
    </main>
  )
}

function PromptCard({ prompt, onOpen }) {
  function copy(kind, text) {
    copyText(text)
    toast(`${kind} copiado`)
  }

  return (
    <article className="prompt-card">
      <div className="prompt-head">
        <span>{prompt.code}</span>
        <b>{prompt.impact_level}</b>
      </div>
      <h3>{prompt.title}</h3>
      <div className="prompt-tags">
        <span>{prompt.category}</span>
        <span>{prompt.style}</span>
        <span>{prompt.composition}</span>
      </div>
      <p className="short-copy">{prompt.short_copy}</p>
      <div className="prompt-preview">{prompt.prompt_full}</div>
      <div className="prompt-actions">
        <button onClick={() => copy('Prompt completo', prompt.prompt_full)}><Copy size={15}/> Completo</button>
        <button onClick={() => copy('Prompt curto', prompt.prompt_short)}><Zap size={15}/> Curto</button>
        <button onClick={onOpen}><Eye size={15}/> Abrir</button>
      </div>
    </article>
  )
}

function PromptModal({ prompt, onClose }) {
  function c(label, text) {
    copyText(text)
    toast(`${label} copiado`)
  }
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <span className="eyebrow">{prompt.code} • {prompt.category}</span>
        <h2>{prompt.title}</h2>
        <p>{prompt.short_copy}</p>

        <div className="modal-grid">
          <Info label="Estilo" value={prompt.style}/>
          <Info label="Objetivo" value={prompt.objective}/>
          <Info label="Nível" value={prompt.impact_level}/>
          <Info label="Formato" value={prompt.format}/>
        </div>

        <PromptBlock title="Prompt completo" text={prompt.prompt_full} onCopy={() => c('Prompt completo', prompt.prompt_full)} />
        <PromptBlock title="Prompt curto" text={prompt.prompt_short} onCopy={() => c('Prompt curto', prompt.prompt_short)} />
        <PromptBlock title="Negative prompt" text={prompt.negative_prompt} onCopy={() => c('Negative', prompt.negative_prompt)} />

        <div className="variation-grid">
          <PromptBlock title="Variação Dark" text={prompt.variant_dark} onCopy={() => c('Variação dark', prompt.variant_dark)} />
          <PromptBlock title="Variação Clean" text={prompt.variant_clean} onCopy={() => c('Variação clean', prompt.variant_clean)} />
          <PromptBlock title="Variação Surreal" text={prompt.variant_surreal} onCopy={() => c('Variação surreal', prompt.variant_surreal)} />
        </div>

        <div className="fixbox">
          <h3>Correções de manipulador</h3>
          <p>{prompt.fix_1}</p>
          <p>{prompt.fix_2}</p>
          <p>{prompt.fix_3}</p>
        </div>
      </section>
    </div>
  )
}

function Info({ label, value }) {
  return <div className="info"><span>{label}</span><strong>{value}</strong></div>
}

function PromptBlock({ title, text, onCopy }) {
  return (
    <div className="prompt-block">
      <div>
        <h3>{title}</h3>
        <button onClick={onCopy}><Copy size={14}/> Copiar</button>
      </div>
      <p>{text}</p>
    </div>
  )
}

function AdminPanel() {
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({ prompts: 0, users: 0, pending: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAdmin() }, [])

  async function loadAdmin() {
    if (!hasSupabaseConfig) return
    setLoading(true)
    const [{ data: profiles }, { count: promptCount }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('prompts').select('*', { count: 'exact', head: true })
    ])
    setUsers(profiles || [])
    setStats({
      prompts: promptCount || 0,
      users: profiles?.length || 0,
      pending: profiles?.filter(u => u.access_status === 'pending').length || 0
    })
    setLoading(false)
  }

  async function updateUser(id, payload) {
    const { error } = await supabase.from('profiles').update(payload).eq('id', id)
    if (error) alert(error.message)
    else {
      toast('Usuário atualizado')
      loadAdmin()
    }
  }

  return (
    <main className="admin">
      <section className="lab-hero">
        <div>
          <span className="eyebrow">ADMIN</span>
          <h1>Painel de controle</h1>
          <p>Aprove usuários, controle acesso e prepare a importação do banco.</p>
        </div>
      </section>

      <section className="admin-stats">
        <div><strong>{stats.prompts}</strong><span>prompts no banco</span></div>
        <div><strong>{stats.users}</strong><span>usuários</span></div>
        <div><strong>{stats.pending}</strong><span>pendentes</span></div>
      </section>

      <section className="admin-card">
        <h2>Usuários</h2>
        <p>Quem estiver como pending não acessa o Banco PRO.</p>
        {loading ? <p>Carregando...</p> : users.map(u => (
          <article className="user-row" key={u.id}>
            <div>
              <strong>{u.full_name || u.email || u.id}</strong>
              <span>{u.email}</span>
            </div>
            <b className={u.access_status}>{u.access_status}</b>
            <div className="user-actions">
              <button onClick={() => updateUser(u.id, { access_status: 'approved' })}>Aprovar</button>
              <button onClick={() => updateUser(u.id, { access_status: 'blocked' })}>Bloquear</button>
              <button onClick={() => updateUser(u.id, { role: 'admin', access_status: 'approved' })}>Admin</button>
            </div>
          </article>
        ))}
      </section>

      <section className="admin-card">
        <h2>Importar prompts</h2>
        <p>Use o arquivo <strong>seed/prompts_seed_1200.csv</strong> e importe na tabela <strong>prompts</strong> do Supabase.</p>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
