import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
  Home,
  Info,
  Settings,
  Grid2x2,
  ChevronRight,
  ChevronLeft,
  ArrowLeftRight,
  X,
  Volume2,
  VolumeX,
  Zap,
  Sparkles,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { api, Avatar } from './ui'
import {
  BET_LEVELS,
  SLOT_COLLECTIONS,
  VIDEO_SLOTS_240,
  SLOT_BY_ID,
  LOCK5X4_BASE_LINES,
  LOCK5X4_FREE_LINES,
  STAGGERED_LINES,
  evaluateSpin,
} from './videoslots-catalog.mjs'
import './videoslots-room.css'

const fmt = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString('pt-BR')

const LOADING_TIPS = [
  'CLIQUE NO BOTÃO TURBO PARA GIRAR MAIS RÁPIDO',
  'SEGURE O BOTÃO SPIN PARA ATIVAR O AUTO SPIN',
  'USE A ABA ROSA LATERAL PARA RECOLHER OU ABRIR OS MINI-SLOTS',
  'DESBLOQUEIE A 4ª LINHA NOS GIROS GRÁTIS DAS MÁQUINAS 5×4',
]

function makeInitialGrid(slot) {
  const syms = slot.symbols
  if (slot.id === 'american_sevens' && slot.layout === '3x1') {
    return [['seven', 'wild', 'wild']]
  }
  const grid = []
  for (let r = 0; r < slot.rows; r++) {
    const row = []
    for (let c = 0; c < slot.cols; c++) {
      if (slot.layout === 'staggered' && r === 3 && (c === 0 || c === 4)) {
        row.push(null)
      } else {
        row.push(syms[(r * slot.cols + c + slot.index) % syms.length].id)
      }
    }
    grid.push(row)
  }
  return grid
}

function makeMachine(slotId, betIdx = 4) {
  const slot = SLOT_BY_ID.get(slotId) || VIDEO_SLOTS_240[0]
  return {
    slotId: slot.id,
    betIdx,
    grid: makeInitialGrid(slot),
    spinning: false,
    win: 0,
    winCells: [],
    freeSpins: 0,
    auto: false,
    jackpotHit: false,
    status: 'BOA SORTE!',
  }
}

function playTone(enabled, type) {
  if (!enabled || typeof window === 'undefined') return
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = playTone._ctx || (playTone._ctx = new AudioCtx())
    if (ctx.state === 'suspended') ctx.resume()
    const now = ctx.currentTime
    const notes =
      type === 'bigwin'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'win'
          ? [523.25, 659.25, 783.99]
          : [280, 360]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type === 'spin' ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.065)
      gain.gain.setValueAtTime(0.06, now + i * 0.065)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.18)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.065)
      osc.stop(now + i * 0.065 + 0.2)
    })
  } catch {}
}

function ReelsView({ slot, grid, spinning, winCells, freeSpinsActive = false }) {
  const symMap = useMemo(() => new Map(slot.symbols.map((s) => [s.id, s])), [slot])
  const winSet = useMemo(() => new Set(winCells || []), [winCells])

  // Arquétipo 1: Grade Escalonada 3-4-4-4-3 (colunas 0 e 4 com 3 células, colunas 1-3 com 4)
  if (slot.layout === 'staggered') {
    const heights = slot.colHeights || [3, 4, 4, 4, 3]
    return (
      <div className="vs-reels layout-staggered">
        {heights.map((h, c) => (
          <div key={c} className={`vs-stag-col${h === 3 ? ' is-outer' : ''}`}>
            {Array.from({ length: h }, (_, r) => {
              const symId = grid[r]?.[c]
              const sym = symMap.get(symId) || slot.symbols[0]
              const cellKey = `${r}-${c}`
              const isWin = !spinning && winSet.has(cellKey)
              const symIndex = slot.symbols.findIndex((s) => s.id === sym.id)
              const isPremium = sym.isWild || sym.isScatter || symIndex <= 2
              return (
                <div
                  key={cellKey}
                  className={`vs-cell${spinning ? ' is-spinning' : ''}${isWin ? ' is-win' : ''}${isPremium ? ' is-premium' : ' is-standard'}`}
                  style={{ '--sym-bg': sym.bg }}
                >
                  <span className="vs-sym-icon" style={{ color: sym.color }}>
                    {sym.icon}
                  </span>
                  {sym.badge && <span className="vs-sym-badge">{sym.badge}</span>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    )
  }

  // Arquétipo 2 (5x4-lock), Arquétipo 3 (3x1/3x3) e Padrão (5x3)
  return (
    <div className={`vs-reels layout-${slot.layout}`}>
      {slot.layout === '5x4-lock' && !freeSpinsActive && (
        <div className="vs-lock-chain-banner">
          <span className="vs-lock-chain-pill">🔒 4ª LINHA DESTRANCA NOS 7 GIROS GRÁTIS</span>
        </div>
      )}
      {grid.map((row, r) =>
        row.map((symId, c) => {
          const sym = symMap.get(symId) || slot.symbols[0]
          const cellKey = `${r}-${c}`
          const isWin = !spinning && winSet.has(cellKey)
          const isClassicWild = slot.layout === '3x1' && sym.isWild
          const isClassicSeven = slot.layout === '3x1' && sym.id === 'seven'
          const symIndex = slot.symbols.findIndex((s) => s.id === sym.id)
          const isPremium = sym.isWild || sym.isScatter || symIndex <= 2
          const isLocked = slot.layout === '5x4-lock' && r === 0 && !freeSpinsActive
          return (
            <div
              key={cellKey}
              className={`vs-cell${spinning ? ' is-spinning' : ''}${isWin ? ' is-win' : ''}${isPremium ? ' is-premium' : ' is-standard'}${isLocked ? ' is-locked-row' : ''}`}
              style={{ '--sym-bg': sym.bg }}
            >
              {isClassicWild ? (
                <div className="vs-sym-wild-shield">
                  <strong>WILD</strong>
                  <span>{sym.badge || `x${slot.wildMult}`}</span>
                </div>
              ) : (
                <>
                  <span
                    className={`vs-sym-icon${isClassicSeven ? ' is-seven' : ''}`}
                    style={{ color: isClassicSeven ? undefined : sym.color }}
                  >
                    {sym.icon}
                  </span>
                  {sym.badge && <span className="vs-sym-badge">{sym.badge}</span>}
                </>
              )}
            </div>
          )
        }),
      )}
    </div>
  )
}

function PaylineMatrix({ pattern, rows = 4, lockedTop = false }) {
  return (
    <div className="vs-pl-matrix">
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => {
          const isOn = pattern[c] === r
          const isLocked = lockedTop && r === 0
          return (
            <span
              key={`${r}-${c}`}
              className={`vs-pl-dot${isOn ? ' on' : isLocked ? ' locked' : ''}`}
            />
          )
        }),
      )}
    </div>
  )
}

export default function VideoSlotsRoom({ ctx, onClose, initialSlotId = '' }) {
  const hasExplicitSlot = Boolean(initialSlotId && SLOT_BY_ID.has(initialSlotId))
  const [viewMode, setViewMode] = useState(() => (hasExplicitSlot ? 'play' : 'lobby'))
  const [stageCol, setStageCol] = useState('featured')
  const [stageSearch, setStageSearch] = useState('')
  const [scrollPct, setScrollPct] = useState(0)
  const carouselRef = useRef(null)
  const [machines, setMachines] = useState(() => ({
    main: makeMachine(hasExplicitSlot ? initialSlotId : 'american_sevens', 4),
    mini1: makeMachine('power_of_zeus', 4),
    mini2: makeMachine('farm_village', 4),
  }))
  const [jackpotPool, setJackpotPool] = useState(198403664)
  const [balance, setBalance] = useState(() => ctx.user?.chips ?? 284340)
  const [soundOn, setSoundOn] = useState(true)
  const [turboOn, setTurboOn] = useState(false)
  const [dockOpen, setDockOpen] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])
  const toggleVsFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev
      try {
        if (next && !document.fullscreenElement) {
          document.documentElement.requestFullscreen?.()?.catch?.(() => {})
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen?.()?.catch?.(() => {})
        }
      } catch {}
      return next
    })
  }, [])
  const [showSettings, setShowSettings] = useState(false)
  const [lobbyTarget, setLobbyTarget] = useState(null)
  const [lobbyCol, setLobbyCol] = useState('all')
  const [lobbySearch, setLobbySearch] = useState('')
  const [paytableSlotId, setPaytableSlotId] = useState(null)
  const [paytablePage, setPaytablePage] = useState(0)
  const [splashSlot, setSplashSlot] = useState(null)
  const [bonusGame, setBonusGame] = useState(null) // { slotName, picksLeft, prizes, opened: [] }

  const machinesRef = useRef(machines)
  machinesRef.current = machines
  const holdTimer = useRef(null)

  useEffect(() => {
    if (typeof ctx.user?.chips === 'number') setBalance(ctx.user.chips)
  }, [ctx.user?.chips])

  useEffect(() => {
    let alive = true
    api('videoslots/state')
      .then((res) => {
        if (!alive) return
        if (typeof res.jackpotPool === 'number') setJackpotPool(res.jackpotPool)
        if (typeof res.balance === 'number') setBalance(res.balance)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setJackpotPool((v) => v + Math.floor(Math.random() * 19 + 4))
    }, 1800)
    return () => clearInterval(id)
  }, [])

  const openPaytable = (slotId) => {
    setPaytablePage(0)
    setPaytableSlotId(slotId)
  }

  const spinMachine = useCallback(
    async (key) => {
      const cur = machinesRef.current[key]
      if (!cur || cur.spinning) return
      const slot = SLOT_BY_ID.get(cur.slotId)
      if (!slot) return
      const bet = BET_LEVELS[cur.betIdx] || 7500
      const isFree = cur.freeSpins > 0

      playTone(soundOn, 'spin')
      setMachines((prev) => ({
        ...prev,
        [key]: {
          ...prev[key],
          spinning: true,
          win: 0,
          winCells: [],
          jackpotHit: false,
          freeSpins: isFree ? Math.max(0, prev[key].freeSpins - 1) : prev[key].freeSpins,
          status: isFree ? 'GIRO GRÁTIS!' : 'GIRANDO…',
        },
      }))

      const animMs = turboOn ? 220 : 520
      const started = Date.now()
      let data = null
      try {
        data = await api('videoslots/spin', { slotId: slot.id, bet, freeSpin: isFree })
      } catch (err) {
        if (err?.status === 409) {
          ctx.notify?.(err.message || 'Saldo de fichas insuficiente.')
          setMachines((prev) => ({
            ...prev,
            [key]: { ...prev[key], spinning: false, auto: false, status: 'SEM FICHAS' },
          }))
          return
        }
        const local = evaluateSpin(slot, bet, Math.random, { freeSpin: isFree })
        data = {
          grid: local.grid,
          win: local.win,
          winCells: local.winCells,
          freeSpinsWon: local.freeSpinsWon,
          bonusPick: local.bonusPick,
          jackpotHit: local.jackpotHit,
          jackpotPool: jackpotPool + 150,
          balance: Math.max(0, balance - (isFree ? 0 : bet) + local.win),
        }
      }

      const wait = Math.max(0, animMs - (Date.now() - started))
      setTimeout(() => {
        if (typeof data.jackpotPool === 'number') setJackpotPool(data.jackpotPool)
        if (typeof data.balance === 'number') setBalance(data.balance)
        if (data.win > 0) {
          playTone(soundOn, data.win >= bet * 8 || data.jackpotHit ? 'bigwin' : 'win')
        }
        if (key === 'main' && data.bonusPick) {
          const shuffled = [...data.bonusPick.prizes].sort(() => Math.random() - 0.5)
          setBonusGame({
            slotName: slot.name,
            picksLeft: data.bonusPick.picks || 3,
            prizes: shuffled,
            opened: [],
            total: 0,
            claimed: false,
          })
        }
        setMachines((prev) => {
          const m = prev[key]
          const nextFree = (m.freeSpins || 0) + (data.freeSpinsWon || 0)
          const status = data.jackpotHit
            ? `MEGA JACKPOT +${fmt(data.win)}!`
            : data.freeSpinsWon > 0
              ? `+${data.freeSpinsWon} GIROS GRÁTIS!`
              : data.win > 0
                ? `GANHOU +${fmt(data.win)}!`
                : nextFree > 0
                  ? `${nextFree} GIROS GRÁTIS`
                  : 'BOA SORTE!'
          return {
            ...prev,
            [key]: {
              ...m,
              spinning: false,
              grid: data.grid,
              win: data.win || 0,
              winCells: data.winCells || [],
              freeSpins: nextFree,
              jackpotHit: Boolean(data.jackpotHit),
              status,
            },
          }
        })
        if (ctx.user?.demo) ctx.refresh?.()
      }, wait)
    },
    [soundOn, turboOn, jackpotPool, balance, ctx],
  )

  useEffect(() => {
    const timers = []
    ;['main', 'mini1', 'mini2'].forEach((key) => {
      const m = machines[key]
      if (m.auto && !m.spinning && !bonusGame) {
        timers.push(setTimeout(() => spinMachine(key), turboOn ? 500 : 1020))
      }
    })
    return () => timers.forEach(clearTimeout)
  }, [machines, spinMachine, turboOn, bonusGame])

  const changeBet = (key, delta) => {
    setMachines((prev) => {
      const cur = prev[key]
      const nextIdx = Math.max(0, Math.min(BET_LEVELS.length - 1, cur.betIdx + delta))
      return { ...prev, [key]: { ...cur, betIdx: nextIdx } }
    })
  }

  const setMaxBet = (key) => {
    setMachines((prev) => ({
      ...prev,
      [key]: { ...prev[key], betIdx: BET_LEVELS.length - 1 },
    }))
  }

  const toggleAuto = (key) => {
    setMachines((prev) => ({
      ...prev,
      [key]: { ...prev[key], auto: !prev[key].auto },
    }))
  }

  const assignSlot = (targetKey, slotId) => {
    const nextSlot = SLOT_BY_ID.get(slotId)
    if (targetKey === 'main' && nextSlot) {
      setSplashSlot(nextSlot)
      setTimeout(() => setSplashSlot(null), 440)
      if (typeof history !== 'undefined') {
        history.replaceState({}, '', '#videoslots/' + slotId)
      }
    }
    setMachines((prev) => ({
      ...prev,
      [targetKey]: makeMachine(slotId, prev[targetKey].betIdx),
    }))
    setLobbyTarget(null)
  }

  const stepMainSlot = (delta) => {
    const curIdx = VIDEO_SLOTS_240.findIndex((s) => s.id === machines.main.slotId)
    const next = VIDEO_SLOTS_240[(curIdx + delta + VIDEO_SLOTS_240.length) % VIDEO_SLOTS_240.length]
    if (next) assignSlot('main', next.id)
  }

  const swapWithMain = (miniKey) => {
    const incoming = SLOT_BY_ID.get(machines[miniKey].slotId)
    if (incoming) {
      setSplashSlot(incoming)
      setTimeout(() => setSplashSlot(null), 380)
    }
    setMachines((prev) => {
      const mainM = prev.main
      const miniM = prev[miniKey]
      return {
        ...prev,
        main: { ...miniM, auto: false },
        [miniKey]: { ...mainM, auto: false },
      }
    })
  }

  const pickBonusChest = async (idx) => {
    if (!bonusGame || bonusGame.picksLeft <= 0 || bonusGame.opened.includes(idx)) return
    const prize = bonusGame.prizes[idx] || 5000
    playTone(soundOn, 'win')
    const nextOpened = [...bonusGame.opened, idx]
    const nextPicks = bonusGame.picksLeft - 1
    const nextTotal = bonusGame.total + prize
    setBonusGame({ ...bonusGame, opened: nextOpened, picksLeft: nextPicks, total: nextTotal })
    if (nextPicks === 0) {
      playTone(soundOn, 'bigwin')
      try {
        const res = await api('videoslots/bonus-claim', { amount: nextTotal })
        if (typeof res.balance === 'number') setBalance(res.balance)
        if (ctx.user?.demo) ctx.refresh?.()
      } catch {
        setBalance((b) => b + nextTotal)
      }
      setTimeout(() => setBonusGame(null), 1500)
    }
  }

  const mainSlot = SLOT_BY_ID.get(machines.main.slotId) || VIDEO_SLOTS_240[0]
  const mini1Slot = SLOT_BY_ID.get(machines.mini1.slotId) || VIDEO_SLOTS_240[20]
  const mini2Slot = SLOT_BY_ID.get(machines.mini2.slotId) || VIDEO_SLOTS_240[40]
  const paytableSlot = paytableSlotId ? SLOT_BY_ID.get(paytableSlotId) : null

  const stageSlots = useMemo(() => {
    const q = stageSearch.trim().toLowerCase()
    const base =
      stageCol === 'featured'
        ? [...VIDEO_SLOTS_240].filter((s) => s.featuredOrder <= 40).sort((a, b) => a.featuredOrder - b.featuredOrder)
        : stageCol === 'all'
          ? [...VIDEO_SLOTS_240].sort((a, b) => a.featuredOrder - b.featuredOrder || a.index - b.index)
          : VIDEO_SLOTS_240.filter((s) => s.collection === stageCol)
    if (!q) return base
    return VIDEO_SLOTS_240.filter(
      (s) => s.name.toLowerCase().includes(q) || s.collectionLabel.toLowerCase().includes(q),
    )
  }, [stageCol, stageSearch])

  const handleCarouselScroll = useCallback(() => {
    const el = carouselRef.current
    if (!el) return
    const max = Math.max(1, el.scrollWidth - el.clientWidth)
    setScrollPct(Math.min(100, Math.max(0, (el.scrollLeft / max) * 100)))
  }, [])

  const scrollCarouselBy = useCallback((dir) => {
    const el = carouselRef.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }, [])

  const handleTrackSeek = useCallback((e) => {
    const el = carouselRef.current
    if (!el) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const max = Math.max(0, el.scrollWidth - el.clientWidth)
    el.scrollTo({ left: ratio * max, behavior: 'smooth' })
  }, [])

  const launchFromStage = useCallback((slotId) => {
    const nextSlot = SLOT_BY_ID.get(slotId)
    if (!nextSlot) return
    setSplashSlot(nextSlot)
    setMachines((prev) => ({ ...prev, main: makeMachine(slotId, prev.main.betIdx) }))
    setViewMode('play')
    if (typeof window !== 'undefined') {
      try {
        window.history.replaceState(null, '', `#videoslots/${slotId}`)
      } catch {}
    }
    setTimeout(() => setSplashSlot(null), 440)
  }, [])

    const filteredSlots = useMemo(() => {
    const q = lobbySearch.trim().toLowerCase()
    return VIDEO_SLOTS_240.filter((s) => {
      if (lobbyCol !== 'all' && s.collection !== lobbyCol) return false
      if (q && !s.name.toLowerCase().includes(q) && !s.collectionLabel.toLowerCase().includes(q)) return false
      return true
    })
  }, [lobbyCol, lobbySearch])

  const equippedIds = new Set([machines.main.slotId, machines.mini1.slotId, machines.mini2.slotId])
  const userLevel = ctx.user?.level || 1
  const xpPct = Math.max(4, Math.min(100, Number(ctx.user?.progressPct ?? 5.9)))
  const jackpotTier = mainSlot.layout === '3x1' ? 'MEGA' : 'SUPER'

  const renderMiniCard = (key, slot) => {
    const m = machines[key]
    const bet = BET_LEVELS[m.betIdx] || 7500
    return (
      <section
        key={key}
        className={`vs-mini-card${m.win > 0 ? ' is-win' : ''}`}
        style={{ '--vs-bg-a': slot.bg[0], '--vs-bg-b': slot.bg[1] }}
      >
        <div className="vs-mini-head">
          <div className="vs-mini-title" title={slot.name}>
            <span>▸</span>
            <span>{slot.name}</span>
          </div>
          <div className="vs-mini-head-btns">
            <button
              type="button"
              className="vs-mini-icon-btn"
              title="Trazer para a tela principal"
              onClick={() => swapWithMain(key)}
            >
              <ArrowLeftRight size={11} />
            </button>
            <button
              type="button"
              className="vs-mini-icon-btn"
              title="Trocar máquina (240 jogos)"
              onClick={() => setLobbyTarget(key)}
            >
              <Grid2x2 size={11} />
            </button>
            <button
              type="button"
              className="vs-mini-icon-btn"
              title="Tabela de prêmios"
              onClick={() => openPaytable(slot.id)}
            >
              i
            </button>
          </div>
        </div>

        <div className="vs-mini-stage">
          <ReelsView
            slot={slot}
            grid={m.grid}
            spinning={m.spinning}
            winCells={m.winCells}
            freeSpinsActive={m.freeSpins > 0}
          />
          {!m.spinning && m.win > 0 && <div className="vs-mini-win-toast">+{fmt(m.win)} 🪙</div>}
        </div>

        <div className="vs-mini-bar">
          <div className="vs-mini-bet">
            <button
              type="button"
              className="vs-mini-step"
              aria-label="Diminuir aposta"
              disabled={m.betIdx <= 0 || m.spinning}
              onClick={() => changeBet(key, -1)}
            >
              −
            </button>
            <div className="vs-mini-bet-val">
              <small>APOSTA</small>
              <strong>{fmt(bet)}</strong>
            </div>
            <button
              type="button"
              className="vs-mini-step"
              aria-label="Aumentar aposta"
              disabled={m.betIdx >= BET_LEVELS.length - 1 || m.spinning}
              onClick={() => changeBet(key, 1)}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className={`vs-mini-auto${m.auto ? ' is-on' : ''}`}
            onClick={() => toggleAuto(key)}
          >
            {m.auto ? 'PARAR' : 'AUTO'}
          </button>

          <button
            type="button"
            className="vs-mini-spin"
            disabled={m.spinning}
            onClick={() => spinMachine(key)}
          >
            SPIN
          </button>
        </div>
      </section>
    )
  }

  if (viewMode === 'lobby') {
    return (
      <div className={`vs-viewport-shell${isFullscreen ? ' vs-fullscreen' : ''}`}>
        <div className="vs-stage-lobby" role="region" aria-label="Vitrine de 240 VideoSlots Jogaê">
          <div className="vs-stage-halo" aria-hidden="true" />
          <header className="vs-stage-top">
            <div className="vs-stage-top-left">
              <button
                type="button"
                className="vs-circle-btn vs-stage-home"
                title="Voltar ao portal Jogaê"
                aria-label="Voltar ao portal Jogaê"
                onClick={onClose}
              >
                <Home size={20} />
              </button>
              <div className="vs-profile-pill">
                <div className="vs-profile-ava">
                  <Avatar name={ctx.user?.name || 'Jogador'} size={34} />
                  <span className="vs-level-badge">{ctx.user?.level || 12}</span>
                </div>
                <div className="vs-profile-info">
                  <div className="vs-balance-row">
                    <span className="vs-coin-dot">🪙</span>
                    <strong>{fmt(balance)}</strong>
                  </div>
                  <div className="vs-xp-track">
                    <div className="vs-xp-fill" style={{ width: '59%' }} />
                    <span>5,9%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="vs-stage-filters">
              <button
                type="button"
                className={`vs-stage-chip${stageCol === 'featured' ? ' active' : ''}`}
                onClick={() => setStageCol('featured')}
              >
                ★ Destaques (40)
              </button>
              <button
                type="button"
                className={`vs-stage-chip${stageCol === 'all' ? ' active' : ''}`}
                onClick={() => setStageCol('all')}
              >
                Todos (240)
              </button>
              {SLOT_COLLECTIONS.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`vs-stage-chip${stageCol === c.id ? ' active' : ''}`}
                  onClick={() => setStageCol(c.id)}
                >
                  {c.icon} {c.label}
                </button>
              ))}
              <input
                type="search"
                className="vs-stage-search"
                placeholder="Buscar jogo…"
                value={stageSearch}
                onChange={(e) => setStageSearch(e.target.value)}
              />
            </div>

            <div className="vs-stage-top-right">
              <button
                type="button"
                className="vs-circle-btn"
                title={isFullscreen ? 'Sair da tela cheia' : 'Ampliar só a tela do jogo'}
                aria-label={isFullscreen ? 'Sair da tela cheia' : 'Ampliar tela cheia'}
                onClick={toggleVsFullscreen}
              >
                {isFullscreen ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
              </button>
              <button
                type="button"
                className="vs-circle-btn"
                title="Configurações de som"
                aria-label="Configurações de som"
                onClick={() => setSoundOn((v) => !v)}
              >
                {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
            </div>
          </header>

          <div className="vs-stage-carousel-wrap">
            <button
              type="button"
              className="vs-carousel-arrow left"
              aria-label="Jogos anteriores"
              onClick={() => scrollCarouselBy(-1)}
            >
              <ChevronLeft size={26} />
            </button>

            <div
              ref={carouselRef}
              className="vs-stage-carousel"
              onScroll={handleCarouselScroll}
            >
              {stageSlots.map((slot, idx) => (
                <button
                  key={slot.id}
                  type="button"
                  className={`vs-hero-poster${idx === 0 ? ' is-featured' : ''}`}
                  style={{ '--tile-a': slot.bg[0], '--tile-b': slot.bg[1], '--accent': slot.accent }}
                  onClick={() => launchFromStage(slot.id)}
                >
                  <img
                    src={slot.cover}
                    alt={slot.name}
                    loading={idx < 8 ? 'eager' : 'lazy'}
                    className="vs-hero-poster-img"
                  />
                  <div className="vs-hero-poster-vignette" />
                  {slot.ribbon && (
                    <span className={`vs-hero-ribbon${slot.ribbon === 'NOVO' ? ' is-new' : ''}`}>
                      {slot.ribbon}
                    </span>
                  )}
                  <span className="vs-hero-mode-tag">
                    {slot.layout === 'staggered'
                      ? '3-4-4-4-3'
                      : slot.layout === '5x4-lock'
                        ? '5×4 BÔNUS'
                        : slot.layout.toUpperCase()}
                  </span>
                  <div className="vs-hero-logo-wrap">
                    <span className="vs-hero-logo-title">{slot.name}</span>
                    <span className="vs-hero-logo-sub">
                      {slot.lines} LINHAS · WILD x{slot.wildMult}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="vs-carousel-arrow right"
              aria-label="Próximos jogos"
              onClick={() => scrollCarouselBy(1)}
            >
              <ChevronRight size={26} />
            </button>
          </div>

          <div className="vs-stage-scrollbar-wrap">
            <div
              className="vs-stage-scrollbar"
              role="slider"
              aria-label="Navegar pelos VideoSlots"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(scrollPct)}
              onClick={handleTrackSeek}
            >
              <div
                className="vs-stage-scroll-thumb"
                style={{ left: `${Math.min(88, scrollPct * 0.88)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

    return (
    <div className={`vs-viewport-shell${isFullscreen ? ' vs-fullscreen' : ''}`}>
      <div className={`vs-room${dockOpen ? '' : ' dock-collapsed'}`}>
        {/* ── Left Stage: Full-Bleed Main Slot + Top HUD + Bottom Deck ── */}
        <div
          className="vs-left-stage"
          style={{ '--vs-bg-a': mainSlot.bg[0], '--vs-bg-b': mainSlot.bg[1] }}
        >
          <header className="vs-hud">
            <div className="vs-hud-left">
              <button
                type="button"
                className="vs-circle-btn"
                title="Voltar ao Lobby Jogaê"
                aria-label="Voltar ao Lobby"
                onClick={onClose}
              >
                <Home size={19} />
              </button>

              <div
                className="vs-player-pill"
                role="button"
                tabIndex={0}
                title="Comprar fichas ou ver saldo"
                onClick={() => ctx.open?.('loja')}
                onKeyDown={(e) => e.key === 'Enter' && ctx.open?.('loja')}
              >
                <div className="vs-player-av-wrap">
                  <Avatar
                    id={ctx.user?.avatar}
                    config={ctx.user?.avatarConfig}
                    frame={ctx.user?.frame}
                  />
                  <span className="vs-lvl-badge">{userLevel}</span>
                </div>
                <div className="vs-player-stats">
                  <div className="vs-chips-row">
                    <span className="vs-coin-dot">$</span>
                    <span>{fmt(balance)}</span>
                  </div>
                  <div className="vs-xp-bar">
                    <div className="vs-xp-fill" style={{ width: `${xpPct}%` }} />
                    <span className="vs-xp-text">{xpPct.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="vs-tourney-btn"
                onClick={() => ctx.go?.('torneios')}
              >
                <span className="vs-tourney-777">777</span>
                <span className="vs-tourney-lbl">TORNEIOS</span>
              </button>
            </div>

            <div className="vs-hud-center">
              <div className="vs-jackpot-pill" title="Jackpot Recreativo Acumulado">
                <div className="vs-jackpot-tag">
                  <small>{jackpotTier}</small>
                  <strong>JACKPOT</strong>
                </div>
                <span className="vs-jackpot-val">{fmt(jackpotPool)}</span>
              </div>
            </div>

            <div className="vs-hud-right">
              <button
                type="button"
                className="vs-lobby-btn"
                onClick={() => setLobbyTarget('main')}
              >
                <Grid2x2 size={13} />
                <span>240 JOGOS</span>
              </button>

              <button
                type="button"
                className="vs-circle-btn"
                title="Tabela de prêmios e linhas"
                aria-label="Informações"
                onClick={() => openPaytable(mainSlot.id)}
              >
                <Info size={19} />
              </button>

              <button
                type="button"
                className={`vs-circle-btn${showSettings ? ' active' : ''}`}
                title="Configurações"
                aria-label="Configurações"
                onClick={() => setShowSettings((v) => !v)}
              >
                <Settings size={19} />
              </button>
            </div>
          </header>

          {showSettings && (
            <div className="vs-settings-pop" role="dialog" aria-label="Configurações VideoSlots">
              <div className="vs-setting-row">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />} Sons da máquina
                </span>
                <button
                  type="button"
                  className={`vs-toggle${soundOn ? ' on' : ''}`}
                  onClick={() => setSoundOn((v) => !v)}
                >
                  {soundOn ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="vs-setting-row">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Zap size={15} /> Giro Turbo
                </span>
                <button
                  type="button"
                  className={`vs-toggle${turboOn ? ' on' : ''}`}
                  onClick={() => setTurboOn((v) => !v)}
                >
                  {turboOn ? 'ON' : 'OFF'}
                </button>
              </div>
              <button
                type="button"
                className="vs-lobby-btn"
                style={{ width: '100%', justifyContent: 'center', padding: '7px 12px' }}
                onClick={() => {
                  setShowSettings(false)
                  setLobbyTarget('main')
                }}
              >
                <Sparkles size={14} /> Explorar 240 VideoSlots
              </button>
            </div>
          )}

          {/* Main Slot Cabinet */}
          <div className="vs-cabinet-wrap">
            <div
              className={`vs-cabinet-frame${machines.main.win > 0 ? ' is-win' : ''}`}
              style={{
                '--vs-frame-a': mainSlot.frame[0],
                '--vs-frame-b': mainSlot.frame[1],
              }}
            >
              <div className="vs-cornice">
                <button
                  type="button"
                  className="vs-cornice-nav"
                  title="Jogo anterior (240 VideoSlots)"
                  aria-label="Jogo anterior"
                  onClick={() => stepMainSlot(-1)}
                >
                  ‹
                </button>
                <div className="vs-cornice-center">
                  <div className="vs-cornice-title">
                    {mainSlot.collectionIcon} {mainSlot.name}
                  </div>
                  <div className="vs-cornice-sub">
                    JOGO #{String(mainSlot.index).padStart(3, '0')}/240 · {mainSlot.collectionLabel} ·{' '}
                    {mainSlot.layout === 'staggered'
                      ? 'GRADE 3-4-4-4-3'
                      : mainSlot.layout === '5x4-lock'
                        ? '5×4 CADEADO + BÔNUS'
                        : mainSlot.layout.toUpperCase()}{' '}
                    · {mainSlot.lines} LINHAS
                  </div>
                </div>
                <button
                  type="button"
                  className="vs-cornice-nav"
                  title="Próximo jogo (240 VideoSlots)"
                  aria-label="Próximo jogo"
                  onClick={() => stepMainSlot(1)}
                >
                  ›
                </button>
              </div>
              <div className="vs-cabinet-inner">
                <ReelsView
                  slot={mainSlot}
                  grid={machines.main.grid}
                  spinning={machines.main.spinning}
                  winCells={machines.main.winCells}
                  freeSpinsActive={machines.main.freeSpins > 0}
                />

                {!machines.main.spinning && machines.main.win > 0 && (
                  <div className="vs-win-banner">
                    <strong>
                      {machines.main.jackpotHit ? '🏆 MEGA JACKPOT!' : '✨ GRANDE PRÊMIO!'}
                    </strong>
                    <span>+{fmt(machines.main.win)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Aba rosa retrátil que expande/recolhe os 2 Mini-Slots */}
            <button
              type="button"
              className="vs-drawer-tab"
              title={dockOpen ? 'Recolher Mini-Slots (Tela Cheia)' : 'Abrir os 2 Mini-Slots'}
              aria-label={dockOpen ? 'Recolher Mini-Slots' : 'Abrir Mini-Slots'}
              onClick={() => setDockOpen((v) => !v)}
            >
              {dockOpen ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
          </div>

          {/* Bottom Control Deck */}
          <div className="vs-deck">
            <div className="vs-bet-box">
              <button
                type="button"
                className="vs-step-btn"
                aria-label="Diminuir aposta"
                disabled={machines.main.betIdx <= 0 || machines.main.spinning}
                onClick={() => changeBet('main', -1)}
              >
                −
              </button>
              <div className="vs-bet-readout">
                <small>APOSTA TOTAL</small>
                <strong>{fmt(BET_LEVELS[machines.main.betIdx] || 7500)}</strong>
              </div>
              <button
                type="button"
                className="vs-step-btn"
                aria-label="Aumentar aposta"
                disabled={machines.main.betIdx >= BET_LEVELS.length - 1 || machines.main.spinning}
                onClick={() => changeBet('main', 1)}
              >
                +
              </button>
            </div>

            <div className="vs-status-center">
              <div className="vs-status-lines">
                JOGANDO {mainSlot.lines} LINHAS
                {machines.main.freeSpins > 0 ? ` · ${machines.main.freeSpins} GIROS GRÁTIS` : ''}
              </div>
              <div className="vs-status-msg">{machines.main.status}</div>
            </div>

            <div className="vs-deck-actions">
              <button
                type="button"
                className={`vs-turbo-btn${turboOn ? ' on' : ''}`}
                title="Ativar ou desativar modo Turbo"
                onClick={() => setTurboOn((v) => !v)}
              >
                <span>TURBO</span>
                <span className="vs-turbo-led" />
              </button>

              <button
                type="button"
                className="vs-maxbet-btn"
                disabled={machines.main.spinning}
                onClick={() => setMaxBet('main')}
              >
                MAX
                <br />
                BET
              </button>

              <button
                type="button"
                className={`vs-spin-btn${machines.main.auto ? ' is-auto' : ''}`}
                disabled={machines.main.spinning && !machines.main.auto}
                onMouseDown={() => {
                  clearTimeout(holdTimer.current)
                  holdTimer.current = setTimeout(() => toggleAuto('main'), 580)
                }}
                onMouseUp={() => clearTimeout(holdTimer.current)}
                onMouseLeave={() => clearTimeout(holdTimer.current)}
                onClick={() => {
                  if (machines.main.auto) toggleAuto('main')
                  else spinMachine('main')
                }}
              >
                <strong>{machines.main.auto ? 'PARAR' : 'SPIN'}</strong>
                <small>{machines.main.auto ? 'AUTO SPIN ATIVO' : 'HOLD FOR AUTO SPIN'}</small>
              </button>
            </div>
          </div>
        </div>

        {/* ── Right 30% Dark Dock: 2 Independent Playable Mini-Slots ── */}
        {dockOpen && (
          <aside className="vs-right-dock" aria-label="Mini-Slots Simultâneos">
            <div className="vs-dock-top">
              <span className="vs-dock-label">MINI-SLOTS</span>
              <button
                type="button"
                className="vs-lobby-btn"
                onClick={() => setLobbyTarget('mini1')}
              >
                <Grid2x2 size={13} />
                <span>TROCAR</span>
              </button>
            </div>
            {renderMiniCard('mini1', mini1Slot)}
            {renderMiniCard('mini2', mini2Slot)}
          </aside>
        )}

        {/* ── Loading Splash Screen on Game Switch ── */}
        {splashSlot && (
          <div className="vs-splash" role="status">
            <div className="vs-splash-badge">
              {splashSlot.cover ? (
                <img src={splashSlot.cover} alt={splashSlot.name} className="vs-splash-cover" />
              ) : (
                <span className="vs-splash-ico">{splashSlot.collectionIcon}</span>
              )}
              <span className="vs-splash-name">{splashSlot.name}</span>
            </div>
            <div className="vs-splash-bar">
              <div className="vs-splash-fill" />
              <span>CARREGANDO</span>
            </div>
            <div className="vs-splash-tip">
              {LOADING_TIPS[splashSlot.index % LOADING_TIPS.length]}
            </div>
          </div>
        )}

        {/* ── Interactive Pick-3 Bonus Minigame Overlay ── */}
        {bonusGame && (
          <div className="vs-overlay" role="dialog" aria-label="Minigame 3 Escolhas Bônus">
            <div className="vs-info-card" style={{ textAlign: 'center' }}>
              <h2 style={{ margin: 0, color: '#fde047' }}>
                🎁 BÔNUS 3 ESCOLHAS · {bonusGame.slotName}
              </h2>
              <p style={{ margin: 0, fontSize: 13 }}>
                {bonusGame.picksLeft > 0
                  ? `Escolha ${bonusGame.picksLeft} presente(s) para revelar prêmios instantâneos em fichas!`
                  : `Parabéns! Você ganhou +${fmt(bonusGame.total)} fichas no Bônus!`}
              </p>
              <div className="vs-bonus-grid">
                {bonusGame.prizes.map((val, idx) => {
                  const isOpened = bonusGame.opened.includes(idx)
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`vs-bonus-box${isOpened ? ' opened' : ''}`}
                      disabled={isOpened || bonusGame.picksLeft <= 0}
                      onClick={() => pickBonusChest(idx)}
                    >
                      {isOpened ? `+${fmt(val)}` : '🎁'}
                    </button>
                  )
                })}
              </div>
              <div style={{ fontWeight: 900, color: '#4ade80', fontSize: 18 }}>
                Total Bônus: +{fmt(bonusGame.total)} 🪙
              </div>
            </div>
          </div>
        )}

        {/* ── 240 VideoSlots Lobby Overlay ── */}
        {lobbyTarget && (
          <div className="vs-overlay" role="dialog" aria-label="Catálogo de 240 VideoSlots">
            <div className="vs-overlay-head">
              <h2>🎰 Sala de 240 VideoSlots ({filteredSlots.length})</h2>
              <div className="vs-target-tabs">
                <button
                  type="button"
                  className={`vs-target-pill${lobbyTarget === 'main' ? ' active' : ''}`}
                  onClick={() => setLobbyTarget('main')}
                >
                  Tela Principal
                </button>
                <button
                  type="button"
                  className={`vs-target-pill${lobbyTarget === 'mini1' ? ' active' : ''}`}
                  onClick={() => setLobbyTarget('mini1')}
                >
                  Mini-Slot 1
                </button>
                <button
                  type="button"
                  className={`vs-target-pill${lobbyTarget === 'mini2' ? ' active' : ''}`}
                  onClick={() => setLobbyTarget('mini2')}
                >
                  Mini-Slot 2
                </button>
                <button
                  type="button"
                  className="vs-circle-btn"
                  style={{ width: 34, height: 34 }}
                  aria-label="Fechar catálogo"
                  onClick={() => setLobbyTarget(null)}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="vs-lobby-tools">
              <input
                type="search"
                className="vs-lobby-search"
                placeholder="Buscar entre os 240 VideoSlots (ex: Sevens, Zeus, Athena, Harvest, Carnaval…)"
                value={lobbySearch}
                onChange={(e) => setLobbySearch(e.target.value)}
              />
            </div>

            <div className="vs-col-pills">
              <button
                type="button"
                className={`vs-col-pill${lobbyCol === 'all' ? ' active' : ''}`}
                onClick={() => setLobbyCol('all')}
              >
                Todos (240)
              </button>
              {SLOT_COLLECTIONS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  className={`vs-col-pill${lobbyCol === col.id ? ' active' : ''}`}
                  onClick={() => setLobbyCol(col.id)}
                >
                  {col.icon} {col.label} (20)
                </button>
              ))}
            </div>

            <div className="vs-lobby-grid">
              {filteredSlots.map((slot) => {
                const isEquipped = equippedIds.has(slot.id)
                const modeLabel =
                  slot.layout === 'staggered'
                    ? '3-4-4-4-3'
                    : slot.layout === '5x4-lock'
                      ? '5×4 BÔNUS'
                      : slot.layout.toUpperCase()
                return (
                  <button
                    key={slot.id}
                    type="button"
                    className={`vs-slot-tile vs-slot-poster${isEquipped ? ' is-equipped' : ''}`}
                    style={{ '--tile-a': slot.bg[0], '--tile-b': slot.bg[1] }}
                    onClick={() => assignSlot(lobbyTarget, slot.id)}
                  >
                    {slot.cover && (
                      <img
                        src={slot.cover}
                        alt={slot.name}
                        loading="lazy"
                        className="vs-slot-poster-img"
                      />
                    )}
                    <div className="vs-slot-poster-shade" />
                    <div className="vs-slot-tile-top">
                      <span className="vs-slot-pill-mode">{modeLabel}</span>
                      {isEquipped && <span className="vs-slot-pill-live">EM USO</span>}
                    </div>
                    <div className="vs-slot-poster-foot">
                      <div className="vs-slot-tile-name">{slot.name}</div>
                      <div className="vs-slot-tile-meta">
                        {slot.lines}L · Wild x{slot.wildMult}
                      </div>
                    </div>
                    <span className="vs-slot-play-hover">▶ JOGAR</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Paginated 3-Page Paytable Modal (Features, Payouts, Visual Paylines) ── */}
        {paytableSlot && (
          <div
            className="vs-overlay"
            role="dialog"
            aria-label={`Tabela de prêmios ${paytableSlot.name}`}
            onClick={(e) => e.target === e.currentTarget && setPaytableSlotId(null)}
          >
            <div className="vs-info-card">
              <div className="vs-overlay-head">
                <h2>
                  {paytableSlot.collectionIcon} PAYTABLE · {paytableSlot.name}
                </h2>
                <button
                  type="button"
                  className="vs-circle-btn"
                  style={{ width: 34, height: 34 }}
                  aria-label="Fechar tabela"
                  onClick={() => setPaytableSlotId(null)}
                >
                  <X size={18} />
                </button>
              </div>

              {paytablePage === 0 && (
                <div className="vs-pt-pages">
                  <div className="vs-pt-feature-card">
                    <span style={{ fontSize: 36 }}>{paytableSlot.symbols[0]?.icon}</span>
                    <strong>WILD (x{paytableSlot.wildMult})</strong>
                    <p>
                      Substitui todos os símbolos comuns para completar linhas vencedoras e aplica
                      multiplicador extra.
                    </p>
                  </div>
                  <div className="vs-pt-feature-card">
                    <span style={{ fontSize: 36 }}>
                      {paytableSlot.symbols.find((s) => s.isScatter)?.icon || '⭐'}
                    </span>
                    <strong>FREE SPINS</strong>
                    <p>
                      {paytableSlot.layout === '5x4-lock'
                        ? '3 Scatters ativam 7 Giros Grátis e destrancam a 4ª linha superior (5×4)!'
                        : '3, 4 ou 5 Scatters em qualquer posição ativam 5, 10 ou 15 Giros Grátis.'}
                    </p>
                  </div>
                  <div className="vs-pt-feature-card">
                    <span style={{ fontSize: 36 }}>🎁</span>
                    <strong>BÔNUS & JACKPOT</strong>
                    <p>
                      {paytableSlot.layout === '5x4-lock'
                        ? '3 símbolos bônus nos rolos centrais ativam o minigame 3 Escolhas!'
                        : 'Combinações máximas de Wild concorrem ao Mega/Super Jackpot recreativo.'}
                    </p>
                  </div>
                </div>
              )}

              {paytablePage === 1 && (
                <div className="vs-paytable-grid">
                  {paytableSlot.symbols.map((sym) => (
                    <div key={sym.id} className="vs-pay-item">
                      <div className="vs-pay-item-ico">{sym.icon}</div>
                      <div className="vs-pay-item-info">
                        <strong>
                          {sym.label} {sym.badge ? `(${sym.badge})` : ''}
                        </strong>
                        <span>
                          5×: {sym.payout5} · 4×: {sym.payout4} · 3×: {sym.payout3}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {paytablePage === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 12, fontWeight: 900, color: '#fde047' }}>
                    {paytableSlot.layout === '5x4-lock'
                      ? 'LINHAS DO JOGO BASE (4ª LINHA TRANCADA) E GIROS GRÁTIS (5×4)'
                      : paytableSlot.layout === 'staggered'
                        ? 'LINHAS DA GRADE ESCALONADA 3-4-4-4-3'
                        : `LINHAS ATIVAS (${paytableSlot.lines} LINHAS)`}
                  </div>
                  <div className="vs-paylines-mini-grid">
                    {(paytableSlot.layout === '5x4-lock'
                      ? LOCK5X4_BASE_LINES
                      : paytableSlot.layout === 'staggered'
                        ? STAGGERED_LINES.slice(0, 9)
                        : LOCK5X4_FREE_LINES
                    ).map((pat, idx) => (
                      <div key={idx} className="vs-pl-card">
                        <PaylineMatrix
                          pattern={pat}
                          rows={4}
                          lockedTop={paytableSlot.layout === '5x4-lock'}
                        />
                        <span>Linha {idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="vs-pt-dots">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={`vs-pt-dot${paytablePage === i ? ' active' : ''}`}
                    aria-label={`Página ${i + 1}`}
                    onClick={() => setPaytablePage(i)}
                  />
                ))}
              </div>

              <div className="vs-pt-footer">
                <button
                  type="button"
                  className="vs-cornice-nav"
                  aria-label="Página anterior"
                  onClick={() => setPaytablePage((p) => (p + 2) % 3)}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="vs-pt-return"
                  onClick={() => setPaytableSlotId(null)}
                >
                  VOLTAR AO JOGO
                </button>
                <button
                  type="button"
                  className="vs-cornice-nav"
                  aria-label="Próxima página"
                  onClick={() => setPaytablePage((p) => (p + 1) % 3)}
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
