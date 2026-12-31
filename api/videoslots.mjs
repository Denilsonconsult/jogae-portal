import { randomUUID } from 'node:crypto'
import { SLOT_BY_ID, BET_LEVELS, evaluateSpin } from '../src/videoslots-catalog.mjs'

// Sala de 240 VideoSlots recreativos (sem apostas em dinheiro real).
export function setupVideoSlots({ app, db, run, get, limit, check, store, progression }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS videoslots_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      jackpot INTEGER NOT NULL DEFAULT 198403664,
      total_spins INTEGER NOT NULL DEFAULT 0
    );
    INSERT OR IGNORE INTO videoslots_state (id, jackpot, total_spins) VALUES (1, 198403664, 0);
  `)

  const getPool = () => get('SELECT jackpot, total_spins FROM videoslots_state WHERE id=1') || { jackpot: 198403664, total_spins: 0 }

  app.get('/api/videoslots/state', (req, res) => {
    const pool = getPool()
    const summary = store.summary(req.uid)
    res.json({
      jackpotPool: pool.jackpot,
      totalSpins: pool.total_spins,
      balance: summary.chips,
      demo: summary.demo,
    })
  })

  app.post('/api/videoslots/spin', (req, res) => {
    limit('slots:' + req.uid, 180)
    const { slotId, bet, freeSpin = false } = req.body
    const slot = typeof slotId === 'string' ? SLOT_BY_ID.get(slotId) : null
    check(slot, 'Máquina de VideoSlot não encontrada.')
    const amount = Number(bet)
    check(BET_LEVELS.includes(amount), 'Valor de aposta inválido.')

    const result = evaluateSpin(slot, amount, Math.random, { freeSpin: Boolean(freeSpin) })
    const pool = getPool()
    let jackpotWin = 0
    let nextPool = pool.jackpot + Math.max(100, Math.round(amount * 0.08))
    if (result.jackpotHit) {
      jackpotWin = Math.min(pool.jackpot, amount * 500)
      nextPool = Math.max(100000000, pool.jackpot - jackpotWin)
    }
    const totalWin = result.win + jackpotWin

    let balance = store.summary(req.uid).chips
    if (store.enabled) {
      store.atomic(() => {
        const cur = store.summary(req.uid).chips
        if (!freeSpin) {
          check(cur >= amount, 'Saldo de fichas insuficiente para este giro.', 409)
          run(
            'INSERT INTO demo_ledger VALUES(?,?,?,?,?)',
            'slot-bet-' + randomUUID(),
            req.uid,
            -amount,
            `VideoSlots · ${slot.name}`,
            Date.now(),
          )
        }
        if (totalWin > 0) {
          run(
            'INSERT INTO demo_ledger VALUES(?,?,?,?,?)',
            'slot-win-' + randomUUID(),
            req.uid,
            totalWin,
            `Prêmio VideoSlots · ${slot.name}`,
            Date.now(),
          )
        }
        run('UPDATE videoslots_state SET jackpot=?, total_spins=total_spins+1 WHERE id=1', nextPool)
      })
      balance = store.summary(req.uid).chips
    } else {
      run('UPDATE videoslots_state SET jackpot=?, total_spins=total_spins+1 WHERE id=1', nextPool)
    }

    if (totalWin > 0 && progression?.awardXp) {
      try {
        progression.awardXp(req.uid, Math.min(40, Math.max(5, Math.round(totalWin / amount) * 3)), 'videoslots')
      } catch {}
    }

    res.json({
      slotId: slot.id,
      grid: result.grid,
      win: totalWin,
      jackpotWin,
      winLines: result.winLines,
      winCells: result.winCells,
      freeSpinsWon: result.freeSpinsWon,
      bonusPick: result.bonusPick || null,
      jackpotHit: result.jackpotHit,
      jackpotPool: nextPool,
      balance,
      demo: store.enabled,
    })
  })

  app.post('/api/videoslots/bonus-claim', (req, res) => {
    limit('slots-bonus:' + req.uid, 30)
    const amount = Math.min(2000000, Math.max(0, Math.round(Number(req.body?.amount) || 0)))
    check(amount > 0, 'Prêmio bônus inválido.')
    let balance = store.summary(req.uid).chips
    if (store.enabled) {
      store.atomic(() => {
        run(
          'INSERT INTO demo_ledger VALUES(?,?,?,?,?)',
          'slot-bonus-' + randomUUID(),
          req.uid,
          amount,
          'Minigame Bônus VideoSlots',
          Date.now(),
        )
      })
      balance = store.summary(req.uid).chips
    }
    res.json({ ok: true, amount, balance })
  })
}
