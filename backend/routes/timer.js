import express from 'express'
import auth from '../middlewares/auth.js'
import checkAdmin from '../middlewares/checkAdmin.js'

const router = express.Router({ caseSensitive: true })

let timerState = {
  running: false,
  endAt: null,
}

router.get('/timer', (req, res) => {
  const now = Date.now()
  const remainingMs = timerState.running && timerState.endAt
    ? Math.max(0, timerState.endAt - now)
    : 0

  if (timerState.running && remainingMs === 0) {
    timerState.running = false
    timerState.endAt = null
  }

  res.status(200).json({
    now,
    running: timerState.running,
    endAt: timerState.endAt,
    remainingMs
  })
})

router.post('/admin087120/timer/start', auth, checkAdmin, (req, res) => {
  const { durationMs, endAt } = req.body || {}
  const now = Date.now()

  let target = null
  if (typeof endAt === 'number') target = endAt
  else if (typeof durationMs === 'number') target = now + Math.max(0, durationMs)

  if (!target || target <= now) {
    return res.status(400).json({ message: 'Parâmetros inválidos para iniciar o cronômetro' })
  }

  timerState.running = true
  timerState.endAt = target

  res.status(200).json({ running: true, endAt: target })
})

router.post('/admin087120/timer/stop', auth, checkAdmin, (req, res) => {
  timerState.running = false
  timerState.endAt = null
  res.status(200).json({ running: false, endAt: null })
})

export default router