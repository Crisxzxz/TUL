import { milestones } from './milestones'
import React, { useState } from 'react'
import {
  Play,
  Copy,
  Lock,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react'
import { Modal, useApp, Mini, Face, ls, Shot, Save, statusText, skillText } from './common'
import { empty, states, dateNow, duration, cap } from './model'
import notes from './notes.json'
const drills = {
  Cube: [
    'Place a checkpoint one jump before the obstacle. Compare a tap with a short hold to identify the safe landing.',
    'Coloca un punto de control un salto antes. Compara un toque con una pulsación corta para encontrar el aterrizaje seguro.',
  ],
  Wave: [
    'Practice the release before each turn. Repeat the entire corridor from the entry portal three times.',
    'Practica la suelta antes de cada giro. Repite tres veces el pasillo desde el portal de entrada.',
  ],
  Ship: [
    'Use short taps to keep a level line. Start before the portal so your entry height matches a real run.',
    'Usa toques breves para mantener la altura. Empieza antes del portal para reproducir la entrada real.',
  ],
  Ball: [
    'Identify the surface you need to touch before switching gravity. Rehearse the switch together with its landing.',
    'Identifica la superficie que debes tocar antes de invertir la gravedad. Ensaya el cambio junto con su aterrizaje.',
  ],
  UFO: [
    'Count taps between portals. Repeat the same count while adjusting the spacing of the final two taps.',
    'Cuenta los toques entre portales. Repite el número ajustando el intervalo entre los dos últimos.',
  ],
  Memory: [
    'Pick one visible landmark at every fork. Name the next input before you reach it, then link two forks per run.',
    'Elige una referencia visible en cada desvío. Anticipa el clic en voz alta y enlaza dos desvíos por intento.',
  ],
  Dual: [
    'Follow the upper icon for one run and the lower one for the next. Mark where one input steers both.',
    'Sigue el icono superior en un intento y el inferior en otro. Marca dónde un toque dirige a ambos.',
  ],
  Endurance: [
    'Start from the last quarter. After two clean runs, move the checkpoint back one section at a time.',
    'Empieza en el último cuarto. Tras dos pasadas limpias, retrocede el punto de control una sección cada vez.',
  ],
  Timings: [
    'Choose a fixed edge as a cue. Adjust only the first missed click until the following landing is reliable.',
    'Elige un borde fijo como señal. Ajusta solo el primer clic fallido hasta repetir el aterrizaje con seguridad.',
  ],
  Consistency: [
    'Clear the last section twice from the same entry, then join it to the previous one before restarting from zero.',
    'Supera dos veces la última sección desde la misma entrada y enlázala con la anterior antes de volver a cero.',
  ],
  Spider: [
    'Mark the landing surface for each teleport. Try two switches together before extending the sequence.',
    'Marca la superficie de aterrizaje de cada salto. Ensaya dos cambios juntos antes de ampliar la secuencia.',
  ],
  Robot: [
    'Test a short and a long hold from the same checkpoint. Keep the takeoff point fixed and vary only the release.',
    'Prueba una pulsación corta y otra larga desde el mismo punto. Fija el despegue y varía solo la suelta.',
  ],
  Swing: [
    'Practice the reversal before the apparent peak. Reset to the same height on every entry.',
    'Practica el cambio antes del punto más alto. Vuelve a la misma altura en cada entrada.',
  ],
}
export default function Detail({ l, close }) {
  const { profile, level, t, setRecord, locked, toast } = useApp()
  const r = profile.progress[l.id] || empty
  const prev = ls[l.rank - 2],
    next = ls[l.rank],
    a = locked(l)
  const [copy, setCopy] = useState(false)
  const alternatives = ls
    .filter((k) => k.id !== l.id)
    .sort((x, y) => Math.abs(x.ur - l.ur) - Math.abs(y.ur - l.ur))
    .slice(0, 3)
  const carry = l.skills.find((s) => prev?.skills.includes(s))
  const focus = l.skills.find((s) => s !== carry) || l.skills[0]
  const sname = (s) => skillText(s, t)
  const why = milestones[l.id]
    ? t(...milestones[l.id])
    : !prev
      ? t(
          'A starting point with a low community difficulty rating and a mix of flight and gravity control.',
          'Un punto de partida con baja dificultad comunitaria que combina vuelo y control de gravedad.',
        )
      : carry
        ? t(
            'Build on ' + carry + ' from ' + prev.name + ' while giving ' + focus + ' more attention.',
            'Refuerza ' +
              sname(carry) +
              ' de ' +
              prev.name +
              ' y dedica más atención a ' +
              sname(focus) +
              '.',
          )
        : t(
            'After ' +
              prev.name +
              ', switch the focus to ' +
              focus +
              ' at the next step on the difficulty scale.',
            'Después de ' +
              prev.name +
              ', cambia el foco a ' +
              sname(focus) +
              ' en el siguiente escalón de dificultad.',
          )
  const write = (p) => setRecord(l, p)
  async function copyId() {
    try {
      await navigator.clipboard.writeText(String(l.id))
      setCopy(true)
      toast(t('Level ID copied', 'ID copiado'))
    } catch {
      const field = document.createElement('textarea')
      field.value = l.id
      document.querySelector('dialog').append(field)
      field.select()
      const ok = document.execCommand('copy')
      field.remove()
      setCopy(ok)
      toast(
        ok ? t('ID copied', 'ID copiado') : t('Select the ID to copy', 'Selecciona el ID para copiarlo'),
      )
    }
  }
  const fields = [
    [t('Est. rating', 'Estimación'), l.ur.toFixed(2) + ' UR'],
    [
      'GDDL',
      l.rating ? 'T' + l.tier + ' · ' + l.value.toFixed(2) : 'T' + l.tier + t(' · Default', ' · Base'),
    ],
    [t('Duration', 'Duración'), duration(l)],
    [t('Step', 'Salto'), prev ? '+' + l.delta.toFixed(2) + ' UR' : '—'],
  ]
  if (l.are) fields.push(['AREDL', '#' + l.are])
  if (l.pc) fields.push([l.pc > 150 ? 'PC Legacy' : 'Pointercrate', '#' + l.pc])
  if (l.gddp) fields.push(['GDDP', cap(l.gddp)])
  return (
    <Modal title={l.name} close={close} wide>
      <div className="detailShot">
        <Shot l={l} priority />
        <Save l={l} />
        <div>
          <span className={'difficulty ' + l.difficulty}>
            <Face d={l.difficulty} />
            {cap(l.difficulty)} Demon {l.stage && ' · ' + l.stage}
          </span>
          <h2>
            #{l.rank} {l.name}
          </h2>
          <div>
            {t('by', 'por')} {l.author}
          </div>
        </div>
      </div>
      <div className="detailBody">
        <div className="line topActions">
          <button onClick={copyId} aria-label={t('Copy ID', 'Copiar ID')} className="btn">
            ID {l.id} {copy ? <Check size={16} /> : <Copy size={16} />}
          </button>
          <a
            className="btn primary"
            href={'https://www.youtube.com/watch?v=' + l.video}
            title={l.title}
            target="_blank"
            rel="noreferrer"
          >
            <Play size={16} fill="currentColor" />
            {t('Watch gameplay', 'Ver gameplay')}
          </a>
        </div>
        <div className="facts">
          {fields.map(([name, v]) => (
            <div key={name}>
              <small>{name}</small>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
        <div className="progressBox">
          <div className="line">
            <h3>{t('Your progress', 'Tu progreso')}</h3>
            {!a && (
              <button
                className={'link st' + r.status}
                onClick={() => write({ status: r.status === 3 ? 0 : 3 })}
              >
                <CheckCircle2 size={17} />
                {r.status === 3 ? t('Undo completion', 'Deshacer') : t('Mark completed', 'Completar')}
              </button>
            )}
          </div>
          {a ? (
            <p>
              <Lock size={14} />{' '}
              {t(
                'Sequential mode is on. Complete earlier levels to log progress.',
                'Modo secuencial activo. Completa los niveles anteriores para registrar progreso.',
              )}
            </p>
          ) : (
            <div className="form">
              <label>
                {t('Status', 'Estado')}
                <select value={r.status} onChange={(e) => write({ status: +e.target.value })}>
                  {states.map((s, i) => (
                    <option value={i} key={i}>
                      {statusText(i, t)}
                    </option>
                  ))}
                </select>
              </label>
              {[
                ['best', 100, t('Best percentage', 'Mejor porcentaje')],
                ['attempts', 999999999, t('Attempts', 'Intentos')],
              ].map(([k, max, label]) => (
                <label key={k}>
                  {label}
                  <input
                    type="number"
                    min={0}
                    max={max}
                    inputMode="numeric"
                    placeholder="0"
                    value={r[k] || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) =>
                      write({ [k]: Math.min(max, Math.max(0, Math.round(Number(e.target.value) || 0))) })
                    }
                  />
                </label>
              ))}
              <label>
                {t('Completion date', 'Fecha de logro')}
                <input
                  type="date"
                  value={r.date}
                  max={dateNow()}
                  disabled={r.status !== 3}
                  onChange={(e) => {
                    if (e.target.value && e.target.value <= dateNow()) write({ date: e.target.value })
                  }}
                />
              </label>
            </div>
          )}
        </div>
        <h3>{t('Training focus', 'Habilidades')}</h3>
        <div className="pills">
          {l.skills.map((s) => (
            <span key={s}>
              <b>{sname(s)}</b>{' '}
              {l.sources[s]
                .map((x) => (x === 'estimated' ? t('Estimate', 'Estimación') : x))
                .join(' / ')}
            </span>
          ))}
        </div>
        <p>
          {why}{' '}
          {prev &&
            t(
              'The estimated step from ' + prev.name + ' is +' + l.delta.toFixed(2) + ' UR.',
              'El salto estimado desde ' + prev.name + ' es +' + l.delta.toFixed(2) + ' UR.',
            )}
        </p>
        <h3>{t('Tricky sections', 'Puntos difíciles')}</h3>
        <p>{t(...notes[l.id])}.</p>
        <div className="tip">
          <strong>
            {t('Practice drill', 'Ejercicio de práctica')} · {sname(focus)}
          </strong>
          <p>{t(...drills[focus])}</p>
        </div>
        <p className="fine">
          {t(
            'Editorial practice notes. Your experience may vary by skill.',
            'Consejos editoriales. La dificultad depende de tus habilidades.',
          )}
        </p>
        <h3>{t('Similar difficulty', 'Dificultad similar')}</h3>
        {alternatives.map((x) => (
          <Mini key={x.id} l={x} />
        ))}
        <details>
          <summary>{t('Sources & credits', 'Fuentes y créditos')}</summary>
          <p>
            {l.rating
              ? t('GDDL ratings', 'Votos GDDL') + ' · ' + l.votes
              : t('GDDL default tier, no player ratings', 'Tier predeterminado de GDDL, sin votos')}{' '}
            {l.enjoyment != null &&
              ' · ' + t('Enjoyment', 'Disfrute') + ' ' + l.enjoyment.toFixed(2) + '/10'}
          </p>
          {l.pack && <p>GDDLP · {l.pack}</p>}
          {l.focus && <p>GDDP · {l.focus}</p>}
          <p>
            {t('Video', 'Vídeo')} · {l.channel} ({l.via})
          </p>
          {[
            ['GDDL · ' + l.id, 'https://gdladder.com/level/' + l.id],
            l.gddp && ['GDDP', 'https://gddp.pro/list'],
            l.are && ['AREDL', 'https://aredl.net/list/' + l.id],
            l.pc && [
              'Pointercrate · ' + t('rated', 'con valoración') + ' #' + l.rated,
              'https://pointercrate.com/demonlist/permalink/' + l.pcId + '/',
            ],
            [
              'Level Thumbnails · ' + l.credit,
              'https://levelthumbs.prevter.me/thumbnail/' + l.id + '/small',
            ],
          ]
            .filter(Boolean)
            .map(([name, href]) => (
              <a className="source" key={name} target="_blank" rel="noreferrer" href={href}>
                {name}
                <ExternalLink size={14} />
              </a>
            ))}
        </details>
        <div className="line arrows">
          <button disabled={!prev} className="btn" onClick={() => level(prev)}>
            <ChevronLeft size={18} />
            {t('Previous', 'Anterior')}
          </button>
          <button disabled={!next} className="btn" onClick={() => level(next)}>
            {t('Next', 'Siguiente')}
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </Modal>
  )
}
