import React, { useEffect, useMemo, useState, useLayoutEffect, useRef } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import {
  Layers,
  SlidersHorizontal,
  LayoutGrid,
  Rows3,
  Route,
  Search,
  ArrowUpWideNarrow,
  ChevronDown,
  Clock3,
  Zap,
  X,
  Bookmark,
  ArrowUp,
  Mountain,
} from 'lucide-react'
import { useApp, ls, Face, Hero, Modal, Shot, Save, Complete, skillText, statusText } from './common'
import { cap, duration, skills, states, categories, difficulties, views, empty } from './model'
export const defaultFilters = {
  q: '',
  diff: 'all',
  skill: '',
  status: '',
  stage: '',
  book: false,
  min: 1,
  max: 39,
  sort: 0,
}
export function Filters({ f, apply, close }) {
  const { t } = useApp()
  const [temp, set] = useState(f)
  const prop = (k) => ({ value: temp[k], onChange: (e) => set({ ...temp, [k]: e.target.value }) })
  return (
    <Modal title={t('Filters', 'Filtros')} close={close}>
      <div className="form">
        <label>
          {t('Skill', 'Habilidad')}
          <select {...prop('skill')}>
            <option value="">{t('All skills', 'Todas')}</option>
            {skills.map((s) => (
              <option key={s} value={s}>
                {skillText(s, t)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Progress', 'Progreso')}
          <select {...prop('status')}>
            <option value="">{t('Any status', 'Todos los estados')}</option>
            {states.map((s, i) => (
              <option key={s} value={i}>
                {statusText(i, t)}
              </option>
            ))}
          </select>
        </label>
        <label className="span">
          {t('Extreme Demon category', 'Categoría de Extreme Demon')}
          <select {...prop('stage')}>
            <option value="">{t('Any category', 'Todas las categorías')}</option>
            {categories.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {['min', 'max'].map((k, i) => (
          <label key={k}>
            {i ? t('Maximum tier', 'Tier máximo') : t('Minimum tier', 'Tier mínimo')}
            <select {...prop(k)}>
              {Array.from({ length: 39 }, (_, j) => (
                <option key={j} value={j + 1}>
                  GDDL {j + 1}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="span check">
          <input
            type="checkbox"
            checked={temp.book}
            onChange={() => set({ ...temp, book: !temp.book })}
          />
          <Bookmark size={17} />
          {t('Bookmarked only', 'Solo guardados')}
        </label>
      </div>
      <div className="actions">
        <button className="btn" onClick={() => set(defaultFilters)}>
          {t('Reset', 'Restablecer')}
        </button>
        <button
          className="btn primary"
          disabled={Number(temp.min) > Number(temp.max)}
          onClick={() => apply({ ...temp, diff: temp.stage ? 'extreme' : temp.diff })}
        >
          {t('Apply filters', 'Aplicar filtros')}
        </button>
      </div>
    </Modal>
  )
}
function Card({ l, view }) {
  const { level, t, profile } = useApp(),
    r = profile.progress[l.id] || empty
  const done = r.status === 3
  return (
    <div className={'card ' + (done ? 'finished' : '')} data-id={l.id}>
      <button className="hit" aria-label={'#' + l.rank + ' ' + l.name} onClick={() => level(l)} />
      <div className="image">
        <Shot l={l} />
        <span className="time">
          <Clock3 size={13} />
          {duration(l)}
        </span>
        {r.best > 0 && <div className="levelMeter" style={{ width: r.best + '%' }} />}
      </div>
      <span className="rank">
        <i>#</i>
        {l.rank}
      </span>
      <Save l={l} />
      <div className="meta">
        <div className="info">
          <h3 title={l.name}>{l.name}</h3>
          <small>
            {t('by', 'por')} <b>{l.author}</b>
          </small>
        </div>
        <Complete l={l} />
      </div>
      <div className="cardFoot">
        <span className={'difficulty ' + l.difficulty}>
          <Face d={l.difficulty} size={25} />
          {l.stage || cap(l.difficulty) + ' Demon'}
        </span>
        <span className="ur" title={t('Estimated Ultimate Rating', 'Ultimate Rating estimado')}>
          <Zap size={15} fill="currentColor" />
          {l.ur.toFixed(2)} <small>UR</small>
        </span>
      </div>
      {view !== 'cards' && <span className="tier">T{l.tier}</span>}
      {view === 'list' && (
        <span className={'rowStatus st' + r.status}>
          {statusText(r.status, t)}
          {r.best > 0 ? ' · ' + r.best + '%' : ''}
        </span>
      )}
      {view === 'cards' && r.status > 0 && (
        <span className={'tag st' + r.status}>
          {done ? t('Completed', 'Completado') : statusText(r.status, t) + ' ' + r.best + '%'}
        </span>
      )}
    </div>
  )
}
function Virtual({ levels, view }) {
  const { t, profile } = useApp()
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, offset: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const r = ref.current.getBoundingClientRect()
      setSize({ width: r.width, offset: r.top + scrollY })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(ref.current)
    ro.observe(document.body)
    measure()
    return () => ro.disconnect()
  }, [view, levels.length])
  const w = size.width,
    grid = view === 'cards',
    path = view === 'path'
  const cols = !grid ? 1 : w >= 1060 ? 4 : w >= 765 ? 3 : w >= 510 ? 2 : 1
  const gap = w < 720 ? 14 : 20
  const cardHeight = grid
    ? Math.round(Math.min(220, ((w - gap * (cols - 1)) / cols) * 0.505)) + 116
    : path
      ? 90
      : w >= 720
        ? 84
        : 86
  const stride = cardHeight + (grid ? gap : path ? 26 : 10)
  const virtual = useWindowVirtualizer({
    count: Math.ceil(levels.length / cols),
    estimateSize: () => stride,
    scrollMargin: size.offset,
    overscan: 3,
  })
  useLayoutEffect(() => virtual.measure(), [stride, cols])
  const stops = path
    ? levels
        .filter(
          (l, index) =>
            !index ||
            index === levels.length - 1 ||
            l.difficulty !== levels[index - 1].difficulty ||
            (l.stage === 'Top 150' && levels[index - 1].stage !== 'Top 150'),
        )
        .slice(0, 7)
    : []
  return (
    <>
      {path && levels.length > 1 && (
        <div className="climb">
          {stops.map((l, index) => (
            <button
              key={l.id}
              className={l.difficulty}
              style={{ height: 46 + index * 12 + 'px' }}
              onClick={() =>
                virtual.scrollToIndex(levels.indexOf(l), {
                  align: 'start',
                  behavior: profile.lite ? 'auto' : 'smooth',
                })
              }
              title={l.name}
            >
              <Face d={l.difficulty} size={22} />#{l.rank}
            </button>
          ))}
        </div>
      )}
      <div
        className={'virtual ' + view}
        ref={ref}
        style={{ height: virtual.getTotalSize(), '--cols': cols, '--gap': gap + 'px' }}
      >
        {virtual.getVirtualItems().map((row) => (
          <div
            key={row.key}
            className={'vrow p' + (row.index % 6)}
            style={{ transform: 'translateY(' + (row.start - size.offset) + 'px)', height: cardHeight }}
          >
            {path && (
              <span className="node">
                <Mountain size={16} />
              </span>
            )}
            {levels.slice(row.index * cols, (row.index + 1) * cols).map((l) => (
              <Card key={l.id} view={view} l={l} />
            ))}
          </div>
        ))}
        {!levels.length && (
          <div className="empty">
            {t('No levels match these filters.', 'No hay niveles que coincidan.')}
          </div>
        )}
      </div>
    </>
  )
}
export default function List({ f, setFilters }) {
  const { t, profile, change } = useApp()
  const [show, setShow] = useState(false),
    [up, setUp] = useState(false)
  const search = useRef(null),
    top = useRef(null)
  const update = (patch) => {
    setFilters({ ...f, ...patch })
    if (top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView()
  }
  const filterCount =
    Number(f.book) +
    Number(!!f.skill) +
    Number(!!f.stage) +
    Number(f.status !== '') +
    Number(f.min != 1 || f.max != 39)
  useEffect(() => {
    function onKey(e) {
      if (e.key === '/' && !document.querySelector('dialog') && e.target.tagName !== 'INPUT') {
        e.preventDefault()
        search.current.focus()
      }
    }
    function onScroll() {
      setUp(scrollY > 750)
    }
    addEventListener('keydown', onKey)
    addEventListener('scroll', onScroll)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('scroll', onScroll)
    }
  }, [])
  const levels = useMemo(() => {
    const list = ls.filter((l) => {
      const q = f.q.trim().toLowerCase()
      return (
        (!q ||
          l.name.toLowerCase().includes(q) ||
          l.author.toLowerCase().includes(q) ||
          ('' + l.id).includes(q) ||
          '#' + l.rank === q) &&
        (f.diff === 'all' || f.diff === l.difficulty) &&
        (!f.skill || l.skills.includes(f.skill)) &&
        (!f.stage || l.stage === f.stage) &&
        (f.status === '' || (profile.progress[l.id]?.status || 0) === +f.status) &&
        (!f.book || profile.progress[l.id]?.saved) &&
        l.tier >= f.min &&
        l.tier <= f.max
      )
    })
    if (+f.sort === 1) list.reverse()
    if (+f.sort === 2) list.sort((a, b) => a.name.localeCompare(b.name))
    if (+f.sort === 3) list.sort((a, b) => (a.seconds || Infinity) - (b.seconds || Infinity))
    if (+f.sort === 4)
      list.sort((a, b) => (profile.progress[b.id]?.best || 0) - (profile.progress[a.id]?.best || 0))
    return list
  }, [f, profile.progress])
  return (
    <>
      <Hero />
      <main className="wrap browser" ref={top}>
        <div className="categories">
          {['all', ...difficulties].map((d) => (
            <button
              key={d}
              className={d}
              aria-pressed={d === f.diff}
              onClick={() => update({ diff: d, stage: '' })}
            >
              {d === 'all' ? <Layers size={19} /> : <Face d={d} size={30} />}
              {d === 'all' ? t('All Levels', 'Todos') : cap(d) + ' Demon'}
              <small>{d === 'all' ? ls.length : ls.filter((l) => l.difficulty === d).length}</small>
            </button>
          ))}
        </div>
        <div className="toolbar">
          <div className="search">
            <Search size={19} />
            <input
              type="search"
              ref={search}
              value={f.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder={t('Search levels, creators, or ID...', 'Busca niveles, creadores o ID...')}
              aria-label={t('Search levels', 'Buscar niveles')}
            />
            {!f.q && <kbd>/</kbd>}
          </div>
          <button
            className={'btn filters ' + (filterCount ? 'active' : '')}
            onClick={() => setShow(true)}
          >
            <SlidersHorizontal size={17} />
            {t('Filters', 'Filtros')}
            {filterCount > 0 && ' · ' + filterCount}
          </button>
          <div className="filler" />
          <label className="sort">
            <ArrowUpWideNarrow size={18} />
            <select
              aria-label={t('Sort', 'Orden')}
              value={f.sort}
              onChange={(e) => update({ sort: +e.target.value })}
            >
              {[
                t('Easiest first', 'Más fáciles'),
                t('Hardest first', 'Más difíciles'),
                t('Name A–Z', 'Nombre A–Z'),
                t('Shortest first', 'Más cortos'),
                t('Best progress', 'Mayor progreso'),
              ].map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
          <div className="views">
            {[LayoutGrid, Rows3, Route].map((Icon, i) => {
              const name = [
                t('Card view', 'Tarjetas'),
                t('Compact view', 'Lista compacta'),
                t('Path view', 'Camino'),
              ][i]
              return (
                <button
                  key={i}
                  className="icon"
                  aria-label={name}
                  title={name}
                  aria-pressed={profile.view === views[i]}
                  onClick={() => change({ view: views[i] })}
                >
                  <Icon size={18} />
                </button>
              )
            })}
          </div>
        </div>
        {(f.q || filterCount > 0 || f.diff !== 'all') && (
          <div className="results">
            <span>
              {levels.length} {t('levels', 'niveles')} {f.skill && ' · ' + skillText(f.skill, t)}
              {f.stage && ' · ' + f.stage}
              {f.book && t(' · Bookmarked', ' · Guardados')}
              {f.status !== '' && ' · ' + statusText(+f.status, t)}
            </span>
            <button onClick={() => update(defaultFilters)}>
              <X size={15} />
              {t('Clear filters', 'Quitar filtros')}
            </button>
          </div>
        )}
        {profile.view === 'path' && levels.length > 0 && (
          <div className="line pathGuide">
            <strong>
              <Mountain size={16} /> {t('Ascent', 'Ascenso')}
            </strong>
            <span>
              #{levels[0].rank} → #{levels.at(-1).rank}
            </span>
          </div>
        )}
        <Virtual levels={levels} view={profile.view} />
        {up && (
          <button
            className="btn up"
            aria-label={t('Back to top', 'Volver arriba')}
            onClick={() => window.scrollTo({ top: 0, behavior: profile.lite ? 'instant' : 'smooth' })}
          >
            <ArrowUp size={20} />
          </button>
        )}
        {show && (
          <Filters
            f={f}
            apply={(newF) => {
              update(newF)
              setShow(false)
            }}
            close={() => setShow(false)}
          />
        )}
      </main>
    </>
  )
}
