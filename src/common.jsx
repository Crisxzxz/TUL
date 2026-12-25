import React, { createContext, useContext, useEffect, useRef } from 'react'
import {
  Check,
  Lock,
  X,
  CheckCircle2,
  ChevronRight,
  Globe,
  Settings,
  Route,
  Trophy,
  LayoutDashboard,
  ListOrdered,
  Network,
  ChevronsUp,
  Bookmark,
} from 'lucide-react'
import { build, cap, empty, routes, states, percent } from './model'
import data from './snapshot.json'
export const ls = build(data.levels),
  byId = new Map(ls.map((l) => [l.id, l])),
  paths = routes(ls)
export const AppContext = createContext(null),
  useApp = () => useContext(AppContext)
export const pages = ['list', 'dashboard', 'skills', 'routes', 'achievements']
export const pageIcons = [ListOrdered, LayoutDashboard, Network, Route, Trophy]
export const pageLabels = [
  ['Level List', 'Lista'],
  ['Dashboard', 'Panel'],
  ['Skill Tree', 'Habilidades'],
  ['Routes', 'Rutas'],
  ['Achievements', 'Logros'],
]
export function Face({ d, size = 26 }) {
  return (
    <img
      className={'face ' + d}
      src={'./gd/' + d + '.png'}
      width={size}
      height={size}
      alt=""
      draggable={false}
    />
  )
}
export function Avatar() {
  return (
    <div className="avatar">
      <img src="./gd/star.png" width="30" height="29" alt="" draggable={false} />
    </div>
  )
}
export function logo() {
  return (
    <span className="logo">
      <ChevronsUp className="mark" strokeWidth={4} />
      <em>TUL</em>
    </span>
  )
}
export const statusText = (n, t) =>
  t(states[n], ['Sin empezar', 'En práctica', 'En progreso', 'Completado'][n])
export const skillText = (s, t) =>
  t(
    s,
    {
      Cube: 'Cubo',
      Ship: 'Nave',
      Ball: 'Bola',
      UFO: 'OVNI',
      Wave: 'Wave',
      Spider: 'Araña',
      Memory: 'Memoria',
      Endurance: 'Resistencia',
      Consistency: 'Constancia',
    }[s] || s,
  )
export const url = (l) => './cache/' + l.id + '.webp'
export function Shot({ l, priority = false }) {
  return (
    <img
      className="shot"
      src={url(l)}
      alt={l.name}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={(e) => {
        if (!e.currentTarget.dataset.retried) {
          e.currentTarget.dataset.retried = '1'
          e.currentTarget.src = 'https://levelthumbs.prevter.me/thumbnail/' + l.id + '/small'
        }
      }}
    />
  )
}
export function Meter({ value, color }) {
  return (
    <div className="meter" style={{ '--fill': color }}>
      <i style={{ width: Math.min(100, value) + '%' }} />
    </div>
  )
}
export function Header() {
  const { t, page, go, stats, open, profile, change } = useApp()
  return (
    <header>
      <div className="wrap head">
        <button className="home" aria-label="The Ultimate List" onClick={() => go('list')}>
          {logo()}
        </button>
        <nav>
          {pages.map((id, i) => {
            const Icon = pageIcons[i]
            return (
              <button key={id} onClick={() => go(id)} aria-current={page === id ? 'page' : undefined}>
                <Icon size={18} />
                {t(...pageLabels[i])}
              </button>
            )
          })}
        </nav>
        <div className="tools">
          <button
            onClick={() => change({ lang: t('es', 'en') })}
            className="language"
            title={t('Cambiar a español', 'Switch to English')}
          >
            <Globe size={17} />
            {profile.lang.toUpperCase()}
          </button>
          <button
            className="icon"
            onClick={() => open('settings')}
            aria-label={t('Settings', 'Ajustes')}
          >
            <Settings size={20} />
          </button>
          <button className="player" onClick={() => go('dashboard')} title={stats.xp + ' XP'}>
            <Avatar />
            <div>
              <strong>
                {t('LVL', 'NVL')} {stats.level}
              </strong>
              <Meter value={(stats.xp % 500) / 5} />
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}
export function Hero() {
  const { t, stats, level } = useApp()
  const p = percent(stats.n, ls.length)
  return (
    <section className="hero">
      <div className="art" />
      <div className="wrap heroBody">
        <div className="overline">
          <img src="./gd/GJ_logo_001.png" width="1716" height="208" alt="Geometry Dash" />
          <span />
          {t('Progression', 'Progresión')}
        </div>
        <h1>
          THE ULTIMATE <em>LIST</em>
        </h1>
        <p>
          {t('From your first demon to the impossible.', 'Desde tu primer demon hasta lo imposible.')}
        </p>
        <div className="overall">
          <div className="line">
            <span>
              <Trophy size={16} />
              {t('Overall progress', 'Progreso total')}
            </span>
            <span>
              <b>{stats.n}</b> / {ls.length}
              <i />
              {p}%
            </span>
          </div>
          <Meter value={p} />
        </div>
        <button className="featured" onClick={() => level(byId.get(119550490))}>
          <span />
          Amethyst
          <ChevronRight size={14} />
        </button>
      </div>
    </section>
  )
}
export function Modal({ children, title, close, wide }) {
  const { notice } = useApp()
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      className={wide ? 'wide' : ''}
    >
      <article>
        {!wide && <h2>{title}</h2>}
        <button className="icon close" aria-label={tClose()} onClick={close}>
          <X />
        </button>
        {children}
      </article>
      {notice && (
        <div role="status" className={'toast ' + (notice.kind ? 'won' : '')}>
          {notice.kind ? '✦ ' : ''}
          {notice.msg}
        </div>
      )}
    </dialog>
  )
}
function tClose() {
  return document.documentElement.lang === 'es' ? 'Cerrar' : 'Close'
}
export function Save({ l }) {
  const { profile, setRecord, t, toast } = useApp(),
    saved = !!profile.progress[l.id]?.saved
  return (
    <button
      className={'icon save ' + (saved ? 'active' : '')}
      aria-label={t('Bookmark ', 'Guardar ') + l.name}
      aria-pressed={saved}
      onClick={() => {
        setRecord(l, { saved: !saved })
        toast(
          saved ? t('Removed from bookmarks', 'Eliminado de guardados') : t('Bookmarked', 'Guardado'),
        )
      }}
    >
      <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Complete({ l }) {
  const { profile, setRecord, t, locked, toast } = useApp()
  const record = profile.progress[l.id] || empty,
    done = record.status === 3
  const label = locked(l)
    ? t('Complete the previous levels first', 'Completa primero los anteriores')
    : done
      ? t('Undo completion', 'Deshacer completado')
      : t('Mark as completed', 'Marcar como completado')
  return (
    <button
      aria-label={label + ' · ' + l.name}
      title={label}
      aria-pressed={done}
      className={'icon complete st' + record.status}
      onClick={() => (locked(l) ? toast(label) : setRecord(l, { status: done ? 0 : 3 }))}
    >
      {locked(l) ? (
        <Lock size={16} />
      ) : done ? (
        <CheckCircle2 size={22} />
      ) : (
        <span>{record.status !== 0 && <i />}</span>
      )}
    </button>
  )
}
export function Mini({ l, note }) {
  const { level, profile, t } = useApp()
  if (!l) return null
  return (
    <button className="mini" onClick={() => level(l)}>
      <Shot l={l} />
      <span>
        <strong>
          #{l.rank} {l.name}
        </strong>
        <small className={l.difficulty}>
          {note || cap(l.difficulty) + ' Demon · ' + l.ur.toFixed(2) + ' UR'}
        </small>
      </span>
      {profile.progress[l.id]?.status === 3 ? (
        <Check color="#4adeaf" aria-label={t('Completed', 'Completado')} />
      ) : (
        <ChevronRight size={18} />
      )}
    </button>
  )
}
export function Title({ i, children, desc }) {
  const Icon = pageIcons[i]
  return (
    <div className="pageTitle">
      <h1>
        <Icon />
        {children}
      </h1>
      {desc && <p>{desc}</p>}
    </div>
  )
}
