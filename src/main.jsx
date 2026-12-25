import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, Download, Upload, Activity, Link2, PartyPopper, Info, Lock, Globe } from 'lucide-react'
import { AppContext, Header, ls, useApp, Modal, byId } from './common'
import { defaults, validate, stats, storageKey, dateNow, empty, fmtDate } from './model'
import List, { defaultFilters } from './List'
import { Dashboard, Tree, Routes, Badges, badgeNames } from './Pages'
import Detail from './Detail'
import data from './snapshot.json'
import '@fontsource/exo-2/latin-900-italic.css'
import './style.css'
import './pages.css'

function Settings({ close }) {
  const { profile, t, change, toast, open } = useApp()
  const input = useRef(null)
  const [waiting, setWaiting] = useState(null)
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' }),
    )
    a.download = 'ultimate-list-' + dateNow() + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2500)
  }
  async function load(e) {
    const f = e.target.files[0]
    if (!f) return
    e.target.value = ''
    try {
      if (f.size > 2000000) throw Error()
      setWaiting(validate(JSON.parse(await f.text())))
    } catch {
      setWaiting(null)
      toast(
        t('Invalid backup. Your data is unchanged.', 'Archivo no válido. Tus datos siguen intactos.'),
      )
    }
  }
  return (
    <Modal title={t('Settings', 'Ajustes')} close={close}>
      <div className="setting">
        <Globe />
        <strong>{t('Language', 'Idioma')}</strong>
        <select value={profile.lang} onChange={(e) => change({ lang: e.target.value })}>
          <option value="en">English</option>
          <option value="es">Español</option>
        </select>
      </div>
      {[
        [
          'strict',
          Lock,
          t('Sequential mode', 'Modo secuencial'),
          t(
            'Unlock progress tracking one level at a time. All level details stay visible.',
            'Desbloquea los registros en orden. Todas las fichas siguen visibles.',
          ),
        ],
        [
          'lite',
          Activity,
          t('Performance mode', 'Modo rendimiento'),
          t('Reduce motion, shadows and glow.', 'Reduce las animaciones, las sombras y el brillo.'),
        ],
      ].map(([k, Icon, txt, help]) => (
        <label className="setting" key={k}>
          <Icon />
          <span>
            <strong>{txt}</strong>
            <small>{help}</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={profile[k]}
            onChange={() => change({ [k]: !profile[k] })}
          />
        </label>
      ))}
      <h3>{t('Local backup', 'Copia local')}</h3>
      <p>
        {t(
          'Saved automatically in this browser. Export before clearing site data or switching devices.',
          'Guardado automático en este navegador. Exporta antes de borrar datos o cambiar de dispositivo.',
        )}
      </p>
      <div className="actions">
        <button className="btn" onClick={download}>
          <Download size={16} />
          {t('Export JSON', 'Exportar JSON')}
        </button>
        <button className="btn" onClick={() => input.current.click()}>
          <Upload size={16} />
          {t('Import', 'Importar')}
        </button>
        <input hidden ref={input} type="file" accept="application/json,.json" onChange={load} />
      </div>
      {waiting && (
        <div className="confirm">
          <p>
            {t(
              'Replace progress, goals and settings with this backup? Completed levels',
              '¿Sustituir el progreso, los objetivos y los ajustes por la copia? Niveles completados',
            )}{' '}
            · {stats(ls, waiting.progress).n}
          </p>
          <div className="actions">
            <button className="btn" onClick={() => setWaiting(null)}>
              {t('Cancel', 'Cancelar')}
            </button>
            <button
              className="btn primary"
              onClick={() => {
                change(waiting)
                close()
                toast(t('Backup restored', 'Copia restaurada'))
              }}
            >
              {t('Restore backup', 'Restaurar copia')}
            </button>
          </div>
        </div>
      )}
      <button className="link" onClick={() => open('data')}>
        <Info size={16} />
        {t('Sources & recent changes', 'Fuentes y cambios recientes')}
      </button>
    </Modal>
  )
}
function Sources({ close }) {
  const { t } = useApp()
  return (
    <Modal title={t('About the list', 'Acerca de la lista')} close={close}>
      <h3>{t('Recent changes', 'Cambios recientes')}</h3>
      {data.changes.map((c, i) => (
        <p key={i}>
          <b>{fmtDate(c.date, t(false, true))}</b> · {t(c.en, c.es)}
        </p>
      ))}
      <h3>Ultimate Rating</h3>
      <p>
        {t(
          'UR is a route estimate on a 100-point scale. We start with GDDL votes and tiers, then adjust for precision, timings, mode mix, transitions, memory, length and consistency. For extremes, AREDL sets the order and active Pointercrate rated ranks refine the score. Small gaps may feel reversed for you.',
          'UR es una estimación sobre 100. Partimos de los votos y tiers de GDDL y ajustamos por precisión, timings, modos, transiciones, memoria, duración y constancia. En extremos, AREDL determina el orden y las posiciones rated activas de Pointercrate afinan la puntuación. Los saltos pequeños pueden sentirse distintos.',
        )}
      </p>
      <p>
        {t(
          'A default tier replaces the mean when no player votes exist. Practice notes, training routes and level comparisons are editorial. Skill coverage counts completions, not measured ability.',
          'El tier por defecto sustituye la media en ausencia de votos. Consejos, rutas y comparaciones son editoriales. La cobertura de habilidades cuenta niveles completados, sin medir la destreza real.',
        )}
      </p>
      <h3>{t('Data & credits', 'Datos y créditos')}</h3>
      {Object.entries({
        'GD Demon Ladder': 'https://gdladder.com/',
        'GDDL · API': 'https://registry.scalar.com/@gddemonladder/apis/gddl-api',
        'GDDP · TrusTa & team': 'https://gddp.pro/list',
        AREDL: 'https://aredl.net/list',
        Pointercrate: 'https://pointercrate.com/demonlist/',
        'Level Thumbnails · Amethyst / lStatera': 'https://levelthumbs.prevter.me/terms',
        'Geometry Dash · RobTop Games': 'https://www.robtopgames.com/',
        'GDBrowser · GD Colon': 'https://gdbrowser.com/',
        'Game-icons.net · CC BY 3.0': 'https://game-icons.net/',
        Lucide: 'https://lucide.dev/',
        [t('Attribution and licenses', 'Créditos y licencias')]: './NOTICE.txt',
      }).map(([n, u]) => (
        <a className="source" href={u} key={n} target="_blank" rel="noreferrer">
          <Link2 size={14} />
          {n}
        </a>
      ))}
      <p>
        {t(
          'Independent, non-commercial fan project. Geometry Dash belongs to RobTop Games AB.',
          'Proyecto independiente de fans sin fines comerciales. Geometry Dash pertenece a RobTop Games AB.',
        )}
      </p>
    </Modal>
  )
}
const getProfile = () => {
  try {
    return validate(JSON.parse(localStorage.getItem(storageKey)))
  } catch {
    return defaults
  }
}
function App() {
  const [profile, set] = useState(getProfile)
  const [page, setPage] = useState('list'),
    [modal, open] = useState(null),
    [f, setFilters] = useState(defaultFilters),
    [notice, notify] = useState(null),
    [storageIssue, setIssue] = useState(false)
  const timer = useRef(),
    t = (en, es) => (profile.lang === 'es' ? es : en)
  const summary = stats(ls, profile.progress)
  function go(id) {
    open(null)
    setPage(id)
    if (id === 'list') setFilters(defaultFilters)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function change(patch) {
    const next = { ...profile, ...patch }
    set(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setIssue(false)
    } catch {
      setIssue(true)
    }
  }
  function toast(msg, kind = false) {
    clearTimeout(timer.current)
    notify({ msg, kind })
    timer.current = setTimeout(() => notify(null), kind ? 3600 : 2300)
  }
  const locked = (l) =>
    profile.strict && summary.next && l.rank > summary.next.rank && profile.progress[l.id]?.status !== 3
  function setRecord(l, patch) {
    if (locked(l) && !('saved' in patch)) return
    const old = profile.progress[l.id] || empty
    const r = { ...old, ...patch }
    if (patch.status === 3 || patch.best === 100) {
      r.status = 3
      r.best = 100
      r.date = r.date || dateNow()
    } else if (patch.status !== undefined && patch.status !== 3) {
      r.date = ''
      if (r.best === 100 || r.status === 0) r.best = 0
    } else if (
      patch.best !== undefined &&
      r.best < 100 &&
      (r.status === 3 || (r.best > 0 && r.status === 0))
    ) {
      r.status = r.best > 0 ? 2 : 0
      r.date = ''
    } else if (patch.attempts > 0 && r.status === 0) r.status = 1
    const progress = { ...profile.progress, [l.id]: r }
    change({ progress })
    if (old.status !== 3 && r.status === 3) {
      const after = stats(ls, progress),
        won = badgeNames.filter((_, i) => after.badges[i].won && !summary.badges[i].won)
      toast(
        (won.length ? won.join(' · ') : l.name + ' ' + t('completed', 'completado')) +
          '  +' +
          (after.xp - summary.xp) +
          ' XP',
        true,
      )
    }
  }
  useEffect(() => {
    document.documentElement.lang = profile.lang
    document.documentElement.classList.toggle('lite', profile.lite)
  }, [profile.lang, profile.lite])
  useEffect(() => {
    const sync = (e) => {
      if (e.key === storageKey && e.newValue)
        try {
          set(validate(JSON.parse(e.newValue)))
        } catch {}
    }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [])
  const value = {
    notice,
    profile,
    t,
    change,
    page,
    go,
    open,
    modal,
    stats: summary,
    level: (l) => open(l.id),
    setRecord,
    locked,
    toast,
    browse: (opts) => {
      go('list')
      setFilters({ ...defaultFilters, ...opts })
    },
  }
  const close = () => open(null)
  const Page = { dashboard: Dashboard, skills: Tree, routes: Routes, achievements: Badges }[page]
  return (
    <AppContext.Provider value={value}>
      <div className={'app tone-' + (summary.completed.at(-1)?.difficulty || 'base')}>
        <Header />
        {storageIssue && (
          <div role="alert">
            {t(
              'Storage unavailable. Export progress before leaving.',
              'Guardado no disponible. Exporta antes de salir.',
            )}
          </div>
        )}
        <div className="enter" key={page}>
          {Page ? (
            <main className="wrap section">
              <Page />
            </main>
          ) : (
            <List f={f} setFilters={setFilters} />
          )}
        </div>
        <footer className="wrap line">
          <button onClick={() => open('data')}>
            <Info size={15} />
            {t('Sources & updates', 'Fuentes y cambios')}
          </button>
          <span>
            {t('Data updated', 'Datos actualizados')} · {fmtDate(data.date, t(false, true))}
          </span>
        </footer>
        {modal === 'settings' && <Settings close={close} />}
        {modal === 'data' && <Sources close={close} />}
        {byId.has(modal) && <Detail key={modal} l={byId.get(modal)} close={close} />}
        {notice && !modal && <Toast notice={notice} />}
      </div>
    </AppContext.Provider>
  )
}
export function Toast({ notice }) {
  return (
    <div role="status" className={'toast ' + (notice.kind ? 'won' : '')}>
      {notice.kind ? <PartyPopper /> : <Check size={18} />} {notice.msg}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
