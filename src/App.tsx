import { FormEvent, useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { addDoc, collection, doc, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore'
import { firebaseUserId, firestore, isFirebaseConfigured } from './firebase'

type Profile = {
  nick: string
  jogo: string
  bio: string
  horario: string
  convitesEnviados: string[]
}

type Tournament = {
  nome: string
  jogo: string
  formato: string
  vagas: string
  premio: string
  createdBy?: string
}

type Registration = {
  equipe: string
  campeonato: string
  capitao: string
  createdBy?: string
}

const defaultProfile: Profile = {
  nick: 'ShadowPlayer#2026',
  jogo: 'Free Fire (Mobile/Emulador)',
  bio: 'Jogando focado em evoluir e fechar line para campeonatos.',
  horario: 'Noite (19h às 23h)',
  convitesEnviados: [],
}

function readJson<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key)
  if (!saved) return fallback
  try {
    return JSON.parse(saved) as T
  } catch {
    return fallback
  }
}

function Logo() {
  return (
    <Link to="/" className="brand-logo">
      <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#182238" stroke="#23314d" strokeWidth="2" />
        <path d="M18 24h28a8 8 0 0 1 8 8v8a6 6 0 0 1-10.2 4.2L39 39.5H25l-4.8 4.7A6 6 0 0 1 10 40v-8a8 8 0 0 1 8-8z" fill="#8b5cf6" />
        <path d="M21 29v6M18 32h6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="43" cy="30" r="2.2" fill="#06b6d4" />
        <circle cx="47" cy="34" r="2.2" fill="#06b6d4" />
      </svg>
      <strong>GameMatch</strong>
    </Link>
  )
}

function Layout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const links = [
    ['/ ', 'Início'],
    ['/matchmaking', 'Procurar Duo'],
    ['/torneios', 'Torneios'],
    ['/perfil', 'Meu Perfil'],
    ['/suporte', 'Suporte'],
    ['/equipe', 'Sobre a Equipe'],
  ] as const

  return (
    <div className="app-shell">
      <header>
        <nav aria-label="Navegação Principal">
          <Logo />
          <input type="checkbox" id="menu-toggle" checked={menuOpen} onChange={(event) => setMenuOpen(event.target.checked)} />
          <label htmlFor="menu-toggle" className="menu-btn" aria-label="Abrir Menu">
            <span /><span /><span />
          </label>
          <ul>
            {links.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to.trim()} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? 'active-nav' : ''}>{label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>{children}</main>
      <Footer />
    </div>
  )
}

function Footer() {
  return (
    <footer>
      <p>&copy; 2026 GameMatch / Arena Amador. Todos os direitos reservados.</p>
      <nav aria-label="Links Rodapé">
        <ul>
          <li><Link to="/">Início</Link></li>
          <li><Link to="/matchmaking">Procurar Duo</Link></li>
          <li><Link to="/torneios">Torneios</Link></li>
          <li><Link to="/suporte">Suporte</Link></li>
          <li><Link to="/equipe">Sobre a Equipe</Link></li>
        </ul>
      </nav>
    </footer>
  )
}

function useToast() {
  const [toast, setToast] = useState<{ message: string; type: 'sucesso' | 'aviso' } | null>(null)
  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timeout)
  }, [toast])
  const notify = useCallback((message: string, type: 'sucesso' | 'aviso' = 'sucesso') => {
    setToast({ message, type })
  }, [])
  return { toast, notify }
}

function Toast({ toast }: { toast: { message: string; type: 'sucesso' | 'aviso' } | null }) {
  if (!toast) return null
  return <div className={`gm-toast ${toast.type}`}>{toast.message}</div>
}

function Home() {
  const navigate = useNavigate()
  const { toast, notify } = useToast()
  const [nick, setNick] = useState('')
  const [jogo, setJogo] = useState('ff')

  function join(event: FormEvent) {
    event.preventDefault()
    const profiles: Record<string, string> = {
      ff: 'Free Fire (Mobile/Emulador)',
      valorant: 'Valorant',
      lol: 'League of Legends',
      cs2: 'Counter-Strike 2',
    }
    const profile = readJson<Profile>('gamematch_perfil', defaultProfile)
    profile.nick = nick.includes('#') ? nick : `${nick}#2026`
    profile.jogo = profiles[jogo]
    localStorage.setItem('gamematch_perfil', JSON.stringify(profile))
    notify(`Tag ${profile.nick} criada! Redirecionando para o perfil...`)
    window.setTimeout(() => navigate('/perfil'), 1200)
  }

  return (
    <>
      <section className="hero-section">
        <h1>Chega de fila solo tóxica. Encontre seu duo real.</h1>
        <p>Cansado de cair com gente que kitou da partida ou não leva o jogo a sério? O GameMatch conecta você a jogadores amadores do seu nível exato para treinar, subir de elo e fechar a line sem estresse.</p>
        <div className="hero-buttons">
          <Link to="/matchmaking" className="btn-primary">Achar Jogadores Agora</Link>
          <Link to="/torneios" className="btn-secondary">Explorar Campeonatos</Link>
        </div>
      </section>
      <section className="info-section">
        <h2 className="section-title">Por que criamos o GameMatch?</h2>
        <div className="card-single"><p>A gente sabe como é difícil evoluir nos games competitivos jogando sozinho. A comunidade amadora pedia por um espaço onde o entrosamento, o respeito e a vontade de vencer falassem mais alto do que o ranqueamento aleatório.</p></div>
      </section>
      <section className="cards-section">
        <h2 className="section-title">Como fazer o seu time acontecer</h2>
        <div className="cards-grid">
          <article className="player-card"><h3>1. Monte seu perfil gamer</h3><p>Conta aí quais são seus jogos principais, seu elo atual e quais horários você tá online para jogar.</p></article>
          <article className="player-card"><h3>2. Conecte com a galera certa</h3><p>Use nossos filtros para achar duos ou completar a sua equipe com quem joga na mesma sintonia que você.</p></article>
          <article className="player-card"><h3>3. Entrem nos campeonatos</h3><p>Com o time fechado e entrosado, é só colar nos nossos torneios amadores e disputar premiações reais.</p></article>
        </div>
      </section>
      <section className="cards-section">
        <h2 className="section-title">Ligas e Campeonatos Ativos</h2>
        <p className="section-subtitle">Espaços estruturados para você testar o nível da sua equipe:</p>
        <div className="cards-grid">
          {[
            ['Counter-Strike 2 (CS2)', 'Confrontos semanais divididos por tiers técnicos.'],
            ['Valorant', 'Ideal para duplas e lineups completas testarem táticas.'],
            ['League of Legends / Wild Rift', 'Foco total em sinergia de mapa e objetivos.'],
            ['Free Fire (Mobile & Emulador)', 'Quedas intensas de 4v4 valendo premiação.'],
          ].map(([title, description]) => (
            <article className="player-card feature-card" key={title}>
              <h3>{title}</h3><p>{description}</p><br /><Link to="/torneios" className="btn-card">Ver chaves e detalhes →</Link>
            </article>
          ))}
        </div>
      </section>
      <section className="filter-box">
        <form onSubmit={join} className="filter-form">
          <fieldset>
            <legend>Bora fechar o lobby?</legend>
            <p style={{ marginBottom: 16 }}>Crie sua identificação na plataforma e comece a jogar com quem realmente veste a camisa da equipe.</p>
            <div className="filter-grid">
              <div className="field-group"><label htmlFor="nome">Seu Nick / GamerTag:</label><input id="nome" value={nick} onChange={(e) => setNick(e.target.value)} placeholder="Ex: ShadowHunter" required /></div>
              <div className="field-group"><label htmlFor="email">Melhor E-mail:</label><input type="email" id="email" placeholder="seu@email.com" required /></div>
              <div className="field-group"><label htmlFor="jogo">Jogo Principal:</label><select id="jogo" value={jogo} onChange={(e) => setJogo(e.target.value)}><option value="ff">Free Fire (Mobile/Emulador)</option><option value="valorant">Valorant</option><option value="lol">League of Legends</option><option value="cs2">Counter-Strike 2</option></select></div>
            </div>
            <button type="submit" className="btn-submit" style={{ marginTop: 12 }}>Entrar na Comunidade</button>
          </fieldset>
        </form>
      </section>
      <Toast toast={toast} />
    </>
  )
}

function Matchmaking() {
  const { toast, notify } = useToast()
  const [jogo, setJogo] = useState('todos')
  const [funcao, setFuncao] = useState('qualquer')
  const [enviados, setEnviados] = useState<string[]>([])

  const players = [
    { name: 'VortexGamer', game: 'Free Fire', status: 'Online', elo: 'Mestre', role: 'Sniper', quote: 'Procurando duo focado em call no Discord para subir ranqueada agora à noite. Sem rage, foco em evolução.' },
    { name: 'Alpha Squad', game: 'Wild Rift', status: 'Recrutando (+2)', elo: 'Diamante', role: 'Mid & Suporte', quote: 'Nossa line tá fechando treino diário pras próximas copas amadoras. Quem tiver disposição para focar, cola com a gente.' },
    { name: 'ShadowHunter', game: 'Valorant', status: 'Online', elo: 'Platina II', role: 'Controlador', quote: 'Quero achar um trio gente boa para jogar uns mapas competitivos sem estresse e treinar táticas novas.' },
  ]

  const visible = players.filter((player) => {
    const matchGame = jogo === 'todos' ||
      (jogo === 'ff' && player.game === 'Free Fire') ||
      (jogo === 'valorant' && player.game === 'Valorant') ||
      (jogo === 'lol' && player.game === 'Wild Rift') ||
      (jogo === 'cs2' && false)
    const matchRole = funcao === 'qualquer' ||
      (funcao === 'sniper' && player.role.includes('Sniper')) ||
      (funcao === 'suporte' && player.role.includes('Suporte')) ||
      (funcao === 'duelista' && player.role.includes('Duelista'))
    return matchGame && matchRole
  })

  function sendInvite(name: string) {
    setEnviados((current) => current.includes(name) ? current : [...current, name])
    notify(`Convite de duo enviado para ${name}!`)
  }

  return (
    <>
      <div className="page-header"><h1>Salas e Jogadores Online</h1><p>Filtre por jogo ou função para encontrar aquela pessoa que faltava para fechar a sua call hoje à noite.</p></div>
      <section className="filter-box">
        <form className="filter-form" onSubmit={(event) => { event.preventDefault(); notify(`${visible.length} lobby(s) encontrado(s) com esses filtros!`) }}>
          <fieldset>
            <legend>Filtrar Lobbys</legend>
            <div className="filter-grid">
              <div className="field-group"><label htmlFor="jogo-filtro">Escolha o Game:</label><select id="jogo-filtro" value={jogo} onChange={(e) => setJogo(e.target.value)}><option value="todos">Todos os jogos</option><option value="ff">Free Fire (Mobile/Emulador)</option><option value="valorant">Valorant</option><option value="lol">League of Legends / Wild Rift</option><option value="cs2">Counter-Strike 2</option></select></div>
              <div className="field-group"><label htmlFor="funcao-filtro">Sua Função Favorita:</label><select id="funcao-filtro" value={funcao} onChange={(e) => setFuncao(e.target.value)}><option value="qualquer">Qualquer uma</option><option value="duelista">Duelista / Rush</option><option value="suporte">Suporte / Iniciar</option><option value="sniper">Sniper / AWP</option></select></div>
            </div>
            <button type="submit" className="btn-submit">Filtrar Jogadores</button>
          </fieldset>
        </form>
      </section>
      <section className="cards-section">
        <h2 className="section-title">Anúncios Ativos na Comunidade</h2>
        <div className="cards-grid">
          {visible.map((player) => (
            <article className="player-card feature-card" key={player.name}>
              <div className="card-header"><div className="user-meta"><h3>{player.name}</h3><span className="game-tag">{player.game}</span></div><span className={`status-online ${player.status.startsWith('Recrutando') ? 'recruit' : ''}`}>{player.status}</span></div>
              <div className="card-details"><p><strong>Elo:</strong> <span className="badge-elo">{player.elo}</span></p><p><strong>Função:</strong> {player.role}</p></div>
              <p className="card-quote">"{player.quote}"</p>
              <div className="card-footer"><button className="btn-card" onClick={() => sendInvite(player.name)}>{enviados.includes(player.name) ? '✓ Convite Enviado!' : 'Chamar para o Lobby →'}</button></div>
            </article>
          ))}
        </div>
      </section>
      <Toast toast={toast} />
    </>
  )
}

function Tournaments() {
  const { toast, notify } = useToast()
  const [created, setCreated] = useState<Tournament[]>(() => readJson<Tournament[]>('gamematch_torneios_criados', []))
  const [registrations, setRegistrations] = useState<Registration[]>(() => readJson<Registration[]>('gamematch_torneios', []))
  const [favorites, setFavorites] = useState<string[]>(() => readJson<string[]>('gamematch_favoritos', []))
  const [newTournament, setNewTournament] = useState<Tournament>({ nome: '', jogo: 'Free Fire (Mobile/Emulador)', formato: '', vagas: '', premio: '' })
  const [registration, setRegistration] = useState<Registration>({ equipe: '', campeonato: 'Copa Amadora Free Fire', capitao: '' })
  const openTournaments: Tournament[] = [
    { nome: 'Copa Amadora Free Fire', jogo: 'Emulador / Mobile', formato: 'Squad 4v4', vagas: '32 Times', premio: 'R$ 1.500,00' },
    { nome: 'Liga Wild Rift - Open', jogo: 'Mobile', formato: '5v5', vagas: '16 Times', premio: 'Gift Cards + Troféu' },
  ]
  const allTournaments = [...openTournaments, ...created]

  useEffect(() => {
    if (!firestore || !isFirebaseConfigured) return

    const createdQuery = query(collection(firestore, 'torneios'), orderBy('nome'))
    const registrationsQuery = query(collection(firestore, 'inscricoes'), orderBy('equipe'))
    let active = true
    let unsubscribeCreated = () => {}
    let unsubscribeRegistrations = () => {}

    firebaseUserId
      .then((userId) => {
        if (!userId) throw new Error('Firebase não está configurado.')
        if (!active) return

        unsubscribeCreated = onSnapshot(
          createdQuery,
          (snapshot) => {
            const values = snapshot.docs.map((document) => document.data() as Tournament)
            setCreated(values)
            localStorage.setItem('gamematch_torneios_criados', JSON.stringify(values))
          },
          (error) => notify(`Erro ao ler torneios no Firebase: ${error.message}`, 'aviso'),
        )
        unsubscribeRegistrations = onSnapshot(
          registrationsQuery,
          (snapshot) => {
            const values = snapshot.docs.map((document) => document.data() as Registration)
            setRegistrations(values)
            localStorage.setItem('gamematch_torneios', JSON.stringify(values))
          },
          (error) => notify(`Erro ao ler inscrições no Firebase: ${error.message}`, 'aviso'),
        )
      })
      .catch((error: unknown) => {
        if (!active) return
        const message = error instanceof Error ? error.message : 'erro desconhecido'
        notify(`Falha na autenticação do Firebase: ${message}`, 'aviso')
      })

    return () => {
      active = false
      unsubscribeCreated()
      unsubscribeRegistrations()
    }
  }, [notify])

  async function createTournament(event: FormEvent) {
    event.preventDefault()
    if (firestore && isFirebaseConfigured) {
      try {
        const userId = await firebaseUserId
        if (!userId) throw new Error('Firebase não está configurado.')
        await addDoc(collection(firestore, 'torneios'), { ...newTournament, createdBy: userId })
        notify(`Torneio "${newTournament.nome}" publicado na Arena com sucesso!`)
        setNewTournament({ nome: '', jogo: 'Free Fire (Mobile/Emulador)', formato: '', vagas: '', premio: '' })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'erro desconhecido'
        notify(`Não foi possível publicar no Firebase: ${message}`, 'aviso')
      }
      return
    }

    const next = [...created, newTournament]
    setCreated(next)
    localStorage.setItem('gamematch_torneios_criados', JSON.stringify(next))
    notify(`Torneio "${newTournament.nome}" publicado localmente! Configure o Firebase para sincronizar.`)
    setNewTournament({ nome: '', jogo: 'Free Fire (Mobile/Emulador)', formato: '', vagas: '', premio: '' })
  }

  async function registerTeam(event: FormEvent) {
    event.preventDefault()
    if (firestore && isFirebaseConfigured) {
      try {
        const userId = await firebaseUserId
        if (!userId) throw new Error('Firebase não está configurado.')
        await addDoc(collection(firestore, 'inscricoes'), { ...registration, createdBy: userId })
        notify(`Equipe "${registration.equipe}" inscrita com sucesso em ${registration.campeonato}!`)
        setRegistration({ equipe: '', campeonato: allTournaments[0]?.nome ?? '', capitao: '' })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'erro desconhecido'
        notify(`Não foi possível salvar a inscrição no Firebase: ${message}`, 'aviso')
      }
      return
    }

    const next = [...registrations, registration]
    setRegistrations(next)
    localStorage.setItem('gamematch_torneios', JSON.stringify(next))
    notify(`Equipe "${registration.equipe}" inscrita localmente. Configure o Firebase para sincronizar.`)
    setRegistration({ equipe: '', campeonato: allTournaments[0]?.nome ?? '', capitao: '' })
  }

  function toggleFavorite(nome: string) {
    const next = favorites.includes(nome)
      ? favorites.filter((item) => item !== nome)
      : [...favorites, nome]
    setFavorites(next)
    localStorage.setItem('gamematch_favoritos', JSON.stringify(next))
    notify(next.includes(nome) ? `Torneio "${nome}" salvo nos favoritos!` : `Torneio "${nome}" removido dos favoritos.`)
  }

  function vacancy(tournament: Tournament) {
    const limitMatch = tournament.vagas.match(/(\d+)/)
    const limit = limitMatch ? Number(limitMatch[1]) : 16
    const used = registrations.filter((item) => item.campeonato === tournament.nome).length
    return `${used} / ${limit}`
  }

  return (
    <>
      <div className="page-header"><h1>Arena de Campeonatos</h1><p>Mostre do que sua equipe é capaz. Inscreva seu time nos torneios amadores da semana ou crie o seu próprio campeonato.</p></div>
      <section className="cards-section">
        <h2 className="section-title">Campeonatos Abertos</h2>
        <div className="cards-grid" id="grid-campeonatos">
          {allTournaments.map((tournament) => (
            <article className="player-card feature-card" key={tournament.nome} style={{ borderLeft: '4px solid #8b5cf6' }}>
              <div className="card-header">
                <h3>{tournament.nome}</h3>
                <button
                  type="button"
                  className="btn-favorite"
                  aria-label={`${favorites.includes(tournament.nome) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}: ${tournament.nome}`}
                  aria-pressed={favorites.includes(tournament.nome)}
                  onClick={() => toggleFavorite(tournament.nome)}
                >
                  {favorites.includes(tournament.nome) ? '★' : '☆'}
                </button>
              </div>
              <div><span className="game-tag">{tournament.jogo}</span></div>
              <div className="card-details"><p><strong>Formato:</strong> {tournament.formato}</p><p><strong>Vagas:</strong> {vacancy(tournament)} Times</p></div>
              <p style={{ color: 'var(--cor-secundario)', fontWeight: 700 }}>Premiação: {tournament.premio}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="cards-section" style={{ marginTop: 32 }}>
        <h2 className="section-title">Times Inscritos nos Campeonatos</h2>
        <div className="cards-grid">
          {registrations.map((item, index) => (
            <article className="player-card" key={`${item.equipe}-${index}`} style={{ borderLeft: '4px solid #10b981' }}>
              <div className="card-header"><h3>{item.equipe}</h3><span className="status-online">Inscrito</span></div>
              <p><strong>Campeonato:</strong> {item.campeonato}</p><p><strong>Capitão:</strong> {item.capitao}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="filter-box" style={{ marginTop: 32 }}>
        <form className="filter-form" onSubmit={createTournament}>
          <fieldset>
            <legend>Criar Novo Torneio (Organizador)</legend>
            <div className="filter-grid">
              <div className="field-group"><label htmlFor="nome-novo-torneio">Nome do Campeonato:</label><input id="nome-novo-torneio" value={newTournament.nome} onChange={(e) => setNewTournament({ ...newTournament, nome: e.target.value })} placeholder="Ex: Copa Valorant Comunidade" required /></div>
              <div className="field-group"><label htmlFor="jogo-novo-torneio">Jogo / Plataforma:</label><select id="jogo-novo-torneio" value={newTournament.jogo} onChange={(e) => setNewTournament({ ...newTournament, jogo: e.target.value })}><option>Free Fire (Mobile/Emulador)</option><option>Valorant (PC)</option><option>CS2 (PC)</option><option>League of Legends / Wild Rift</option></select></div>
            </div>
            <div className="filter-grid" style={{ marginTop: 14 }}>
              <div className="field-group"><label htmlFor="formato-novo-torneio">Formato:</label><input id="formato-novo-torneio" value={newTournament.formato} onChange={(e) => setNewTournament({ ...newTournament, formato: e.target.value })} placeholder="Ex: 5v5 Mata-Mata" required /></div>
              <div className="field-group"><label htmlFor="vagas-novo-torneio">Limite de Equipes:</label><input id="vagas-novo-torneio" value={newTournament.vagas} onChange={(e) => setNewTournament({ ...newTournament, vagas: e.target.value })} placeholder="Ex: 16 Times" required /></div>
              <div className="field-group"><label htmlFor="premio-novo-torneio">Premiação:</label><input id="premio-novo-torneio" value={newTournament.premio} onChange={(e) => setNewTournament({ ...newTournament, premio: e.target.value })} placeholder="Ex: R$ 500,00 + Troféu" required /></div>
            </div>
            <button type="submit" className="btn-submit" style={{ marginTop: 14 }}>Publicar Torneio na Arena</button>
          </fieldset>
        </form>
      </section>
      <section className="filter-box" style={{ marginTop: 32 }}>
        <form className="filter-form" onSubmit={registerTeam}>
          <fieldset>
            <legend>Inscrever Meu Time</legend>
            <div className="field-group"><label htmlFor="time">Nome da Equipe:</label><input id="time" value={registration.equipe} onChange={(e) => setRegistration({ ...registration, equipe: e.target.value })} placeholder="Ex: Alpha E-Sports" required /></div>
            <div className="field-group"><label htmlFor="campeonato-escolhido">Escolha o Campeonato:</label><select id="campeonato-escolhido" value={registration.campeonato} onChange={(e) => setRegistration({ ...registration, campeonato: e.target.value })}>{allTournaments.map((item) => <option key={item.nome} value={item.nome}>{item.nome}</option>)}</select></div>
            <div className="field-group"><label htmlFor="capitao">Seu Nick (Capitão / Responsável):</label><input id="capitao" value={registration.capitao} onChange={(e) => setRegistration({ ...registration, capitao: e.target.value })} placeholder="Ex: Captain#1234" required /></div>
            <button type="submit" className="btn-submit">Garantir Vaga da Equipe</button>
          </fieldset>
        </form>
      </section>
      <Toast toast={toast} />
    </>
  )
}

function Profile() {
  const { toast, notify } = useToast()
  const [profile, setProfile] = useState<Profile>(() => readJson<Profile>('gamematch_perfil', defaultProfile))

  async function save(event: FormEvent) {
    event.preventDefault()
    localStorage.setItem('gamematch_perfil', JSON.stringify(profile))

    if (!firestore || !isFirebaseConfigured) {
      notify('Perfil salvo somente neste navegador. Configure o Firebase para sincronizar.', 'aviso')
      return
    }

    try {
      const userId = await firebaseUserId
      if (!userId) throw new Error('Firebase não está configurado.')
      await setDoc(doc(firestore, 'perfis', userId), profile)
      notify('Perfil salvo no Firebase e neste navegador!')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'erro desconhecido'
      notify(`Perfil salvo somente neste navegador. Erro do Firebase: ${message}`, 'aviso')
    }
  }

  return (
    <>
      <div className="page-header"><h1>Painel do Jogador</h1><p>Aqui você acompanha o seu histórico na plataforma, reputação e preferências de jogo.</p></div>
      <section className="info-section">
        <div className="player-card feature-card">
          <div className="card-header"><div className="user-meta"><h3>{profile.nick}</h3><span className="game-tag">{profile.jogo}</span></div><span className="status-online">Online</span></div>
          <div className="card-details" style={{ marginTop: 10, flexDirection: 'column', gap: 6 }}><p><strong>Reputação na Comunidade:</strong> ⭐ 4.9 / 5.0 (Parceiro Confiável)</p><p><strong>Horário Ativo:</strong> {profile.horario}</p><p style={{ fontStyle: 'italic', color: '#f8fafc' }}>"{profile.bio}"</p></div>
          <div className="card-footer" style={{ marginTop: 12 }}><Link to="/matchmaking" className="btn-card">Procurar salas abertas agora →</Link></div>
        </div>
      </section>
      <section className="cards-section">
        <h2 className="section-title">Seus Dados Competitivos</h2>
        <div className="cards-grid">
          <article className="player-card"><div className="card-header"><h3>Free Fire</h3><span className="badge-elo">Mestre</span></div><p><strong>Pontuação:</strong> 3.250 Pts</p><p><strong>Aproveitamento:</strong> 64% nas últimas partidas</p></article>
          <article className="player-card"><div className="card-header"><h3>Valorant</h3><span className="badge-elo">Ouro III</span></div><p><strong>Função:</strong> Iniciador / Controlador</p><p><strong>Agentes mais jogados:</strong> Sova / Fade</p></article>
          <article className="player-card"><div className="card-header"><h3>Histórico de Torneios</h3><span className="game-tag">4 Disputados</span></div><p><strong>Conquistas:</strong> 1x Vice-campeão, 2x Semifinalista</p><p><strong>Fair Play:</strong> 100% de presença e pontualidade</p></article>
        </div>
      </section>
      <section className="filter-box">
        <form className="filter-form" onSubmit={save}>
          <fieldset>
            <legend>Editar Informações</legend>
            <div className="field-group"><label htmlFor="bio">Seu Recado / Bio:</label><input id="bio" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /></div>
            <div className="field-group"><label htmlFor="horario">Horários que costuma jogar:</label><select id="horario" value={profile.horario} onChange={(e) => setProfile({ ...profile, horario: e.target.value })}><option>Noite (19h às 23h)</option><option>Tarde (13h às 18h)</option><option>Apenas finais de semana</option></select></div>
            <button type="submit" className="btn-submit">Salvar Alterações</button>
          </fieldset>
        </form>
      </section>
      <Toast toast={toast} />
    </>
  )
}

function Support() {
  const { toast, notify } = useToast()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const nome = String(data.get('nome') || '')
    event.currentTarget.reset()
    notify(`Chamado #${Math.floor(100000 + Math.random() * 900000)} aberto! Responderemos em breve, ${nome}.`)
  }
  return (
    <>
      <div className="page-header"><h1>Central de Suporte & Ajuda</h1><p>Tire todas as suas dúvidas sobre o funcionamento do GameMatch, regras de torneios e conduta da comunidade.</p></div>
      <section className="cards-section">
        <h2 className="section-title">Perguntas Frequentes (FAQ)</h2>
        <div className="cards-grid">
          <article className="player-card"><h3>Como funciona o sistema de Matchmaking?</h3><p>Nossa plataforma conecta jogadores com base no jogo escolhido, elo/rank atual, função preferida no time e horários disponíveis.</p></article>
          <article className="player-card"><h3>Como inscrever meu time nos Torneios?</h3><p>Acesse a aba "Torneios", escolha o campeonato desejado com inscrições abertas e preencha o formulário informando o nome da equipe.</p></article>
          <article className="player-card"><h3>O GameMatch é gratuito?</h3><p>Sim! O acesso básico, a busca por parceiros de equipe e a participação na maioria dos torneios amadores são 100% gratuitos.</p></article>
          <article className="player-card"><h3>Regras de Convivência e Fair Play</h3><p>Não toleramos comportamentos tóxicos, discriminação ou uso de trapaças. Jogadores denunciados podem ser suspensos.</p></article>
        </div>
      </section>
      <section className="filter-box">
        <form className="filter-form" onSubmit={submit}>
          <fieldset>
            <legend>Fale Conosco / Enviar Dúvida</legend>
            <div className="field-group"><label htmlFor="nome-suporte">Seu Nome / Nick:</label><input id="nome-suporte" name="nome" placeholder="Ex: GamerHunter" required /></div>
            <div className="field-group"><label htmlFor="email-suporte">Seu E-mail de Contato:</label><input type="email" id="email-suporte" name="email" placeholder="seuemail@contato.com" required /></div>
            <div className="field-group"><label htmlFor="assunto">Assunto do Contato:</label><select id="assunto" name="assunto"><option>Dúvida Geral sobre o Site</option><option>Problemas com Inscrição de Torneio</option><option>Denunciar Jogador / Toxicidade</option><option>Sugestão de Melhoria</option></select></div>
            <div className="field-group"><label htmlFor="mensagem">Detalhes da sua Solicitação:</label><input id="mensagem" name="mensagem" placeholder="Descreva sua dúvida ou problema..." required /></div>
            <button type="submit" className="btn-submit">Enviar Mensagem ao Suporte</button>
          </fieldset>
        </form>
      </section>
      <Toast toast={toast} />
    </>
  )
}

function Team() {
  const members = [
    ['Isaque de Moura', 'Dev', 'Desenvolvedor & Mestre das Risadas', 'https://www.instagram.com/isaquemour4_/'],
    ['Pedro Henrique', 'Estrutura', 'Estrutura & Criador de Piadas Ruins', 'https://www.instagram.com/pedrohmeirelles__/'],
    ['Enzo Eler', 'Design', 'Design & A própria piada da equipe', 'https://www.instagram.com/nz_eler/'],
  ]
  return (
    <>
      <div className="page-header"><h1>Quem faz o GameMatch acontecer</h1><p>Conheça a galera por trás do projeto e quais são os superpoderes (e memes) de cada um.</p></div>
      <section className="cards-section">
        <h2 className="section-title">Equipe de Desenvolvimento</h2>
        <div className="cards-grid">
          {members.map(([name, role, description, url]) => (
            <article className="player-card" key={name}>
              <div className="card-header"><h3>{name}</h3><span className="game-tag">{role}</span></div>
              <p style={{ marginTop: 8 }}><strong>Papel:</strong> {description}</p>
              <div className="card-footer" style={{ marginTop: 12 }}><a href={url} target="_blank" rel="noreferrer" className="btn-card">Instagram Oficial →</a></div>
            </article>
          ))}
        </div>
      </section>
      <section className="cards-section" style={{ marginTop: 36 }}>
        <div className="player-card foto-grupo-card" style={{ alignItems: 'center' }}>
          <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 12 }}>Bastidores da Equipe</h2>
          <div className="foto-container"><img src={`${import.meta.env.BASE_URL}grupo.jpg`} alt="Foto da equipe GameMatch" /></div>
        </div>
      </section>
    </>
  )
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/matchmaking" element={<Matchmaking />} />
        <Route path="/torneios" element={<Tournaments />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="/suporte" element={<Support />} />
        <Route path="/equipe" element={<Team />} />
      </Routes>
    </Layout>
  )
}
