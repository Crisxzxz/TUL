import React, { useState } from 'react'
import {
  Trophy,
  Flame,
  Target,
  Activity,
  Check,
  Lock,
  ArrowRight,
  Trash2,
  Plus,
  ChartNoAxesCombined,
  ChevronRight,
  TabletSmartphone,
  Brain,
  Timer,
  Ship,
  AudioWaveform,
  Scale,
  Box,
  Orbit,
  ArrowUpDown,
  Milestone,
  Infinity as Endless,
  MousePointerClick,
  HeartPulse,
  Waypoints,
  Bot,
  SquaresIntersect,
  ArrowBigUpDash,
  ArrowUpRight,
} from 'lucide-react'
import { GiCrownedSkull, GiLaurelCrown, GiWaveSurfer, GiCrownCoin } from 'react-icons/gi'
import { Title, Mini, Face, Avatar, ls, paths, Shot, Meter, useApp, skillText } from './common'
import { cap, percent, skills, difficulties, fmtDate } from './model'
export const badgeNames = [
  'First Blood',
  'Beyond Easy',
  'Getting Serious',
  'Insanity',
  'Breaking Limits',
  'Wave Master',
  'Top 150 Challenger',
  'Top 10 Slayer',
  'The Ultimate Player',
]
const specialtyBadges = [GiWaveSurfer, GiLaurelCrown, GiCrownCoin, GiCrownedSkull]
function XP() {
  const { t, stats: s } = useApp()
  return (
    <div className="xp line">
      <Avatar />
      <div>
        <div className="line">
          <strong>
            {t('Level', 'Nivel')} {s.level}
          </strong>
          <small>{s.xp.toLocaleString()} XP</small>
        </div>
        <Meter value={(s.xp % 500) / 5} />
        <small>
          {500 - (s.xp % 500)} XP {t('to level', 'para el nivel')} {s.level + 1}
        </small>
      </div>
    </div>
  )
}
export function Badges() {
  const { t, stats: s } = useApp()
  const text = [
    t('Complete your first Demon', 'Completa tu primer Demon'),
    ...difficulties
      .slice(1)
      .map((d) => t('Complete your first ', 'Completa tu primer ') + cap(d) + ' Demon'),
    t('Complete ten Wave levels', 'Completa diez niveles de Wave'),
    t('Beat an AREDL Top 150', 'Supera un Top 150 de AREDL'),
    t('Beat an AREDL Top 10', 'Supera un Top 10 de AREDL'),
    t('Complete the entire list', 'Completa la lista entera'),
  ]
  return (
    <>
      <Title
        i={4}
        desc={t(
          'Earn 50 XP plus 10 per GDDL tier for each clear, and 100 XP per badge.',
          'Gana 50 XP más 10 por tier de GDDL en cada nivel y 100 XP por logro.',
        )}
      >
        {t('Achievements', 'Logros')} · {s.badges.filter((b) => b.won).length}/9
      </Title>
      <XP />
      <div className="tiles">
        {s.badges.map(({ value, target, won }, i) => {
          const Icon = specialtyBadges[i - difficulties.length]
          return (
            <section
              className={'panel badge ' + (won ? 'unlocked' : '')}
              key={i}
              style={{
                '--glint': [
                  '#f2995b',
                  '#5fc2fa',
                  '#46da95',
                  '#ffd678',
                  '#f473a9',
                  '#69dcff',
                  '#b294fe',
                  '#ff5f62',
                  '#f9d572',
                ][i],
              }}
            >
              <div className="medal">
                {Icon ? <Icon size={54} /> : <Face d={difficulties[i]} size={54} />}
              </div>
              <div>
                <h3>{badgeNames[i]}</h3>
                <p>{text[i]}</p>
                <small>
                  {won ? <Check size={14} /> : <Lock size={12} />}{' '}
                  {won ? t('Unlocked', 'Desbloqueado') : Math.min(target, value) + ' / ' + target} · 100
                  XP
                </small>
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
function Chart({ history }) {
  const { t, profile } = useApp()
  let best = 0
  const series = history.map((l) => ({ l, score: (best = Math.max(l.ur, best)) })).slice(-30)
  return (
    <section className="panel chart">
      <h3>
        <ChartNoAxesCombined />
        {t('Improvement', 'Mejora')}
      </h3>
      <p>
        {t(
          'Highest UR after each of your last 30 clears.',
          'Mejor UR tras cada uno de los últimos 30 niveles superados.',
        )}
      </p>
      {!series.length ? (
        <div className="empty">
          {t('Complete a demon to start your chart.', 'Completa un demon para empezar la gráfica.')}
        </div>
      ) : (
        <>
          <div className="bars">
            {series.map(({ l, score }) => (
              <div
                key={l.id}
                className="bar"
                style={{ height: Math.max(4, (score / best) * 100) + '%' }}
                title={l.name + ' · ' + profile.progress[l.id].date + ' · ' + score.toFixed(2) + ' UR'}
              >
                <small>{score.toFixed(2)}</small>
              </div>
            ))}
          </div>
          <div className="line">
            <small>{series[0].l.name}</small>
            <small>
              {series.at(-1).l.name} · {best.toFixed(2)}
            </small>
          </div>
        </>
      )}
    </section>
  )
}
function Goals() {
  const {
    t,
    profile: { goals },
    change,
  } = useApp()
  const [text, edit] = useState('')
  return (
    <section className="panel goals">
      <h3>
        <Target />
        {t('Personal goals', 'Objetivos personales')}
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (text.trim()) {
            change({ goals: [...goals, { text: text.trim(), done: false }] })
            edit('')
          }
        }}
      >
        <input
          maxLength={150}
          value={text}
          onChange={(e) => edit(e.target.value)}
          placeholder={t('Add a goal…', 'Añade un objetivo…')}
          aria-label={t('New goal', 'Nuevo objetivo')}
        />
        <button
          aria-label={t('Add goal', 'Añadir objetivo')}
          disabled={!text.trim() || goals.length >= 500}
          className="btn primary"
        >
          <Plus size={18} />
        </button>
      </form>
      {goals.map((g, i) => (
        <div key={i} className="line goal">
          <label className={g.done ? 'strike' : ''}>
            <input
              type="checkbox"
              checked={g.done}
              onChange={() =>
                change({ goals: goals.map((v, j) => (i === j ? { ...v, done: !v.done } : v)) })
              }
            />
            {g.text}
          </label>
          <button
            className="icon"
            aria-label={t('Remove goal', 'Eliminar objetivo')}
            onClick={() => change({ goals: goals.filter((_, j) => i !== j) })}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </section>
  )
}
export function Dashboard() {
  const { t, profile, open, stats: s } = useApp()
  const p = percent(s.n, ls.length)
  const history = [...s.completed].sort((a, b) =>
    profile.progress[a.id].date.localeCompare(profile.progress[b.id].date),
  )
  return (
    <>
      <Title i={1} desc={t('Your progress across the main list.', 'Tu progreso en la lista principal.')}>
        {t('Dashboard', 'Panel')}
      </Title>
      <div className="dash">
        <div className="stack">
          <section className="panel">
            <div className="line">
              <h3>
                <Trophy />
                {t('Completed', 'Completados')}
              </h3>
              <strong className="big">{p}%</strong>
            </div>
            <p>
              {s.n} / {ls.length} {t('demons completed', 'demons completados')}
            </p>
            <Meter value={p} />
            {difficulties.map((d, i) => {
              const total = ls.filter((l) => l.difficulty === d).length
              return (
                <div className={'breakdown ' + d} key={d}>
                  <Face d={d} />
                  {cap(d)} Demon
                  <Meter value={percent(s.counts[i], total)} color="var(--color)" />
                  <b>
                    {s.counts[i]} / {total}
                  </b>
                </div>
              )
            })}
          </section>
          <section className="panel">
            <h3>
              <Flame />
              {t('Hardest Demon', 'Demon más difícil')}
            </h3>
            {s.n ? (
              <Mini l={s.completed.at(-1)} />
            ) : (
              <p>{t('No completed demons yet.', 'Aún no has completado ningún demon.')}</p>
            )}
            <h3>
              <ArrowRight />
              {t('Up next', 'Siguiente nivel')}
            </h3>
            {s.next ? (
              <Mini l={s.next} />
            ) : (
              <p>{t('You cleared the list!', '¡Completaste la lista!')}</p>
            )}
          </section>
          <section className="panel">
            <h3>
              <Activity />
              {t('Completion history', 'Historial de completados')}
            </h3>
            <div className="history">
              {[...history].reverse().map((l) => (
                <Mini
                  key={l.id}
                  l={l}
                  note={
                    fmtDate(profile.progress[l.id].date, profile.lang === 'es') +
                    ' · ' +
                    profile.progress[l.id].attempts +
                    ' ' +
                    t('attempts', 'intentos')
                  }
                />
              ))}
              {!s.n && (
                <p>{t('Your clears will appear here.', 'Tus niveles completados aparecerán aquí.')}</p>
              )}
            </div>
          </section>
        </div>
        <div className="stack">
          <XP />
          <section className="panel line">
            <h3>
              <MousePointerClick />
              {t('Total attempts', 'Intentos totales')}
            </h3>
            <strong className="big">{s.attempts.toLocaleString()}</strong>
          </section>
          <Chart history={history} />
          <Goals />
          <button className="btn" onClick={() => open('settings')}>
            {t('Backup & settings', 'Copia y ajustes')}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  )
}
const skillIcons = [
  Box,
  Ship,
  Orbit,
  ArrowBigUpDash,
  AudioWaveform,
  Bot,
  Waypoints,
  ArrowUpDown,
  Brain,
  Timer,
  SquaresIntersect,
  HeartPulse,
  Endless,
]
export function Tree() {
  const { t, stats, profile, browse } = useApp()
  const groups = skills.map((name, i) => {
    const list = ls.filter((l) => l.skills.includes(name)),
      done = list.filter((l) => profile.progress[l.id]?.status === 3).length
    return { name, i, list, done, p: percent(done, list.length) }
  })
  const weakest = groups
    .filter((g) => g.done < g.list.length)
    .sort(
      (a, b) =>
        a.p - b.p ||
        a.list.find((l) => profile.progress[l.id]?.status !== 3).rank -
          b.list.find((l) => profile.progress[l.id]?.status !== 3).rank,
    )[0]
  const [pick, set] = useState(null)
  const current = groups[pick] || weakest || groups[0]
  const remaining = current.list.filter((l) => profile.progress[l.id]?.status !== 3)
  return (
    <>
      <Title
        i={2}
        desc={t(
          'Coverage shows how many levels you’ve cleared for each skill. A low percentage means less practice recorded, not a skill score.',
          'La cobertura cuenta cuántos niveles de cada habilidad completaste. Un porcentaje bajo indica menos práctica registrada.',
        )}
      >
        {t('Skill Tree', 'Árbol de habilidades')}
      </Title>
      <div className="dash tree">
        <div className="panel">
          <div className="rootNode">
            <Milestone size={19} />
            {t('Level', 'Nivel')} {stats.level}
          </div>
          {[
            [0, 1, 2, 3],
            [4, 5, 6, 7],
            [8, 9, 10],
            [11, 12],
          ].map((row, j) => (
            <div className="branch" key={j}>
              {row.map((i) => {
                const g = groups[i],
                  Icon = skillIcons[i]
                return (
                  <button
                    key={i}
                    className={'skill ' + (g.done ? 'trained' : '')}
                    aria-pressed={i === current.i}
                    onClick={() => set(i)}
                  >
                    <Icon size={24} />
                    <strong>{skillText(g.name, t)}</strong>
                    <small>
                      {g.done}/{g.list.length}
                    </small>
                    <Meter value={g.p} />
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="stack">
          <div className="panel">
            <small>
              {weakest === current
                ? t('Least covered · recommended', 'Menor cobertura · sugerida')
                : t('Practice plan', 'Plan de práctica')}
            </small>
            <div className="line">
              <h2>{skillText(current.name, t)}</h2>
              <strong className="big">{current.p}%</strong>
            </div>
            <p>
              {t(
                'Try these next in order. Open a level for the source of each skill.',
                'Prueba estos niveles en orden. Abre una ficha para ver la fuente de cada habilidad.',
              )}
            </p>
            {remaining.slice(0, 4).map((l) => (
              <Mini
                key={l.id}
                l={l}
                note={l.sources[current.name]
                  .map((s) => (s === 'estimated' ? t('Estimate', 'Estimación') : s))
                  .join(' · ')}
              />
            ))}
            {!remaining.length && <p>{t('All clear!', '¡Todo completado!')}</p>}
            <button className="link" onClick={() => browse({ skill: current.name })}>
              {t('All matching levels', 'Todos los niveles')} <ArrowRight size={15} />
            </button>
          </div>
          {weakest && (
            <div className="panel">
              <h3>{t('Less practiced', 'Menos practicadas')}</h3>
              {[...groups]
                .filter((g) => g.done < g.list.length)
                .sort((a, b) => a.p - b.p)
                .slice(0, 3)
                .map((g) => (
                  <button key={g.i} className="line source" onClick={() => set(g.i)}>
                    {skillText(g.name, t)}{' '}
                    <span>
                      {g.p}% <ArrowUpRight size={15} />
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
const routeNames = [
  ['Wave Mastery', 'Dominar Wave'],
  ['Ship Mastery', 'Dominar Nave'],
  ['Timing Mastery', 'Dominar timings'],
  ['Memory Mastery', 'Dominar memoria'],
  ['First Extreme Demon', 'Primer Extreme Demon'],
  ['Mobile Progression', 'Progresión móvil'],
  ['Balanced Progression', 'Progresión equilibrada'],
]
const routeNotes = [
  ['Control the length of each diagonal.', 'Controla la longitud de cada diagonal.'],
  ['Stabilize your height in changing gravity.', 'Mantén la altura al cambiar de gravedad.'],
  ['Refine jumps and orb inputs.', 'Afina los saltos y la activación de orbes.'],
  ['Find repeatable visual cues for hidden paths.', 'Identifica referencias para rutas ocultas.'],
  ['A tier-by-tier approach to Acu.', 'Avanza por tiers hasta Acu.'],
  [
    'Shorter picks without dominant high CPS or dual tags, then Acu. A practice suggestion, not a device benchmark.',
    'Niveles más cortos sin etiquetas principales de clics rápidos o duales, hasta Acu. Selección orientativa.',
  ],
  [
    'One pick per tier, favoring variety and enjoyment.',
    'Uno por tier, dando prioridad a la variedad y al disfrute.',
  ],
]
export function Routes() {
  const { t, profile } = useApp(),
    [selected, set] = useState(null)
  const icons = [AudioWaveform, Ship, Timer, Brain, Target, TabletSmartphone, Scale]
  const list = paths[selected]
  function choose(i) {
    set(i)
    window.scrollTo(0, 0)
  }
  if (list)
    return (
      <>
        <button className="link" onClick={() => choose(null)}>
          ← {t('All routes', 'Todas las rutas')}
        </button>
        <Title i={3} desc={t(...routeNotes[selected])}>
          {t(...routeNames[selected])}
        </Title>
        <div className="routeList">
          {list.map((l, i) => (
            <div key={l.id}>
              <b>{i + 1}</b>
              <Mini l={l} />
            </div>
          ))}
        </div>
      </>
    )
  return (
    <>
      <Title
        i={3}
        desc={t(
          'Train a specific skill or follow a shorter route. Clears count toward the same main list.',
          'Entrena una habilidad o sigue una ruta corta. Los niveles completados cuentan para la lista principal.',
        )}
      >
        {t('Training routes', 'Rutas de entrenamiento')}
      </Title>
      <div className="tiles">
        {paths.map((path, i) => {
          const Icon = icons[i],
            done = path.filter((l) => profile.progress[l.id]?.status === 3).length
          const cover = [58, 85, 19, 181, 115, 6, 14][i]
          return (
            <button key={i} className="panel routeTile" onClick={() => choose(i)}>
              <div className="rtImg">
                <Shot l={ls[cover]} />
                <Icon size={36} />
              </div>
              <div className="rtBody">
                <h3>
                  {t(...routeNames[i])}
                  <ChevronRight />
                </h3>
                <p>{t(...routeNotes[i])}</p>
                <small>
                  {done} / {path.length} {t('completed', 'completados')}
                </small>
                <Meter value={percent(done, path.length)} />
              </div>
            </button>
          )
        })}
      </div>
    </>
  )
}
