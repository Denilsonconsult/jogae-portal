import { memo, useId, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { slotMachines } from './arcade-data.mjs'

const games = slotMachines.map((m, index) => ({ ...m, index })).sort((a, b) => a.cover - b.cover)
const palettes = {
  candy: ['#fa217f', '#510436', '#ffddec'],
  storm: ['#416dff', '#0a1353', '#b1faff'],
  jungle: ['#00af72', '#003735', '#c3ff74'],
  lagoon: ['#12cdfe', '#061e5d', '#bffffe'],
  harvest: ['#ff8124', '#5d1404', '#fff281'],
  magic: ['#c32af5', '#300554', '#ffcdff'],
  gold: ['#f69b13', '#44162c', '#fff6a9'],
  scarlet: ['#fa173e', '#41051e', '#ffdb88'],
  ice: ['#0f86f9', '#061b52', '#b0ffff'],
  neon: ['#f525dd', '#240267', '#88ffff'],
}
const themes = [
  'candy',
  'storm',
  'jungle',
  'lagoon',
  'harvest',
  'magic',
  'jungle',
  'scarlet',
  'lagoon',
  'magic',
  'ice',
  'jungle',
  'candy',
  'scarlet',
  'candy',
  'gold',
  'scarlet',
  'harvest',
  'jungle',
  'candy',
  'scarlet',
  'gold',
  'harvest',
  'magic',
  'neon',
  'harvest',
  'magic',
  'neon',
  'ice',
  'gold',
  'harvest',
  'storm',
  'scarlet',
  'magic',
  'neon',
  'gold',
  'scarlet',
  'ice',
  'magic',
  'jungle',
]
const covers = (id) => '/art/slots/' + id + '.webp'
export function slotStyle(cover) {
  const [accent, dark, light] = palettes[themes[cover]]
  return {
    '--v-accent': accent,
    '--v-dark': dark,
    '--v-light': light,
    '--v-cover': 'url(' + covers(cover) + ')',
  }
}

// As capas usam letreiros vetoriais para manter os acentos e as bordas nítidas em qualquer escala.
const Lettering = memo(function Lettering({ game }) {
  const id = useId()
  const parts = game.name.toUpperCase().split(' ')
  const split = parts.length === 3 && parts[0].length < parts[2].length ? 2 : 1
  const title = [parts.slice(0, split).join(' '), parts.slice(split).join(' ')]
  const serif = [1, 3, 6, 10, 12, 15, 18, 23, 26, 29, 31, 38].includes(game.cover)
  const tilt = [0, 5, 7, 8, 13, 16, 19, 20, 22, 24, 27, 32, 34, 37].includes(game.cover)
  return (
    <svg
      viewBox="0 0 200 124"
      className="vs-cover-name"
      aria-hidden="true"
      style={{ fontFamily: serif ? 'Georgia, serif' : 'var(--display)' }}
    >
      <defs>
        <linearGradient id={id + 'gold'} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".18" stopColor="#fffeb7" />
          <stop offset=".44" stopColor="#ffe451" />
          <stop offset=".53" stopColor="#ff9d0b" />
          <stop offset=".84" stopColor="#ffda28" />
          <stop offset="1" stopColor="#fff6a0" />
        </linearGradient>
        <linearGradient id={id + 'color'} x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".42" stopColor="var(--v-light)" />
          <stop offset=".5" stopColor="var(--v-accent)" />
          <stop offset="1" stopColor="var(--v-light)" />
        </linearGradient>
      </defs>
      <g transform={tilt ? 'translate(0 6) skewY(-4)' : undefined}>
        {title.map((word, i) => {
          const length = Math.min(177, word.length * (i ? 36 : 31))
          const text = (
            <text
              id={id + i}
              x="100"
              y={i ? 100 : 52}
              textAnchor="middle"
              textLength={length}
              lengthAdjust="spacingAndGlyphs"
              fontWeight="1000"
              fontSize={i ? 58 : 50}
              letterSpacing={serif ? -1 : -2}
            >
              {word}
            </text>
          )
          const gold = game.cover % 3 === 1 || i === game.cover % 2
          return (
            <g key={i} strokeLinejoin="round" paintOrder="stroke">
              <defs>{text}</defs>
              <use href={'#' + id + i} stroke="#15001f" strokeWidth="16" y="4" />
              <use href={'#' + id + i} stroke="#ffc455" strokeWidth="12" y="2" />
              <use href={'#' + id + i} stroke="var(--v-dark)" strokeWidth="10" />
              <use
                href={'#' + id + i}
                fill={'url(#' + id + (gold ? 'gold' : 'color') + ')'}
                stroke={gold ? '#fff5af' : 'white'}
                strokeWidth="1.7"
              />
            </g>
          )
        })}
      </g>
    </svg>
  )
})

export function SlotGallery({ children, initialCover, onChoose }) {
  const track = useRef(null)
  const drag = useRef(null)
  const [position, setPosition] = useState(0)
  const [selected, setSelected] = useState(initialCover)
  const [layout, setLayout] = useState({ rows: 1, columns: 5, pitch: 0 })
  const { rows, columns, pitch } = layout
  const last = Math.ceil(games.length / rows) - columns
  const start = position * rows
  const end = Math.min(games.length, start + rows * columns)
  const show = (column, smooth = true) => {
    const dest = Math.max(0, Math.min(last, column))
    track.current.scrollTo({
      left: dest * pitch,
      behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
    })
    if (!smooth) setPosition(dest)
    setSelected(dest * rows)
  }
  useLayoutEffect(() => {
    const el = track.current
    let anchor = initialCover
    let step = 0
    const measure = () => {
      if (!el.clientWidth) return
      const style = getComputedStyle(el)
      const rows = Number(style.getPropertyValue('--rows'))
      const columns = Number(style.getPropertyValue('--columns'))
      // A moldura e o zoom da capa em foco não entram no cálculo do deslocamento.
      const last = Math.ceil(games.length / rows) - columns
      const pitch = (el.scrollWidth - el.clientWidth) / last
      step = pitch / rows
      const dest = Math.min(Math.floor(anchor / (columns * rows)) * columns, last)
      el.scrollLeft = dest * pitch
      setLayout({ rows, columns, pitch })
      setPosition(dest)
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    const wheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    const remember = () => {
      if (step) anchor = Math.max(0, Math.round(el.scrollLeft / step))
    }
    el.addEventListener('scroll', remember)
    return () => {
      resize.disconnect()
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('scroll', remember)
    }
  }, [initialCover])
  function moveFocus(e, i) {
    const next = {
      ArrowRight: i + rows,
      ArrowLeft: i - rows,
      ArrowUp: i - 1,
      ArrowDown: i + 1,
      Home: 0,
      End: games.length - 1,
      PageDown: i + rows * columns,
      PageUp: i - rows * columns,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const target = Math.max(0, Math.min(next, games.length - 1))
    const col = Math.floor(target / rows)
    if (target < start || target >= end) show(col < position ? col : col - columns + 1, false)
    track.current.children[target].focus({ preventScroll: true })
    setSelected(target)
  }
  return (
    <div className="vs-gallery">
      <div className="vs-showroom">
        <div className="vs-rig" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="vs-hud">{children}</div>
        <div className="vs-sign" aria-label="Video Slots">
          <span>Video</span> Slots
        </div>
        <div className="vs-gallery-row">
          <button
            className="vs-page"
            aria-label="Jogos anteriores"
            disabled={!position}
            onClick={() => show(position - columns)}
          >
            <ChevronLeft />
          </button>
          <div
            className="vs-rail"
            ref={track}
            role="region"
            aria-label="Jogos de Video Slots"
            onScroll={(e) => {
              if (!pitch) return
              const col = Math.min(last, Math.max(0, Math.round(e.currentTarget.scrollLeft / pitch)))
              setPosition(col)
              setSelected((old) => (old < col * rows || old >= (col + columns) * rows ? col * rows : old))
            }}
            onPointerDown={(e) => {
              drag.current = null
              if (e.pointerType === 'mouse' && e.button === 0)
                drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft }
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || !(e.buttons & 1)) return
              const dx = d.x - e.clientX
              if (Math.abs(dx) < 5 && !d.moved) return
              d.moved = true
              e.currentTarget.setPointerCapture(e.pointerId)
              e.currentTarget.scrollLeft = d.left + dx
            }}
            onPointerUp={() => {
              drag.current = null
            }}
            onPointerCancel={() => {
              drag.current = null
            }}
          >
            {games.map((game, i) => (
              <button
                className={'vs-card' + (i === selected ? ' vs-chosen' : '')}
                type="button"
                key={game.index}
                data-cover={game.cover}
                aria-label={game.name}
                title={game.name}
                style={slotStyle(game.cover)}
                tabIndex={i === selected ? 0 : -1}
                onKeyDown={(e) => moveFocus(e, i)}
                onFocus={() => setSelected(i)}
                onClick={() => onChoose(game.index)}
              >
                <img alt="" src={covers(game.cover)} loading={i < 5 ? 'eager' : 'lazy'} draggable={false} />
                <Lettering game={game} />
              </button>
            ))}
          </div>
          <button
            className="vs-page"
            aria-label="Próximos jogos"
            disabled={position === last}
            onClick={() => show(position + columns)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="vs-gallery-footer">
          <input
            type="range"
            min="0"
            max={last}
            step="1"
            value={position}
            onChange={(e) => show(Number(e.target.value), false)}
            aria-label="Percorrer jogos"
            aria-valuetext={`Jogos ${start + 1} a ${end} de ${games.length}`}
          />
          <span>
            {start + 1}–{end} <b>/ {games.length}</b>
          </span>
        </div>
      </div>
    </div>
  )
}
