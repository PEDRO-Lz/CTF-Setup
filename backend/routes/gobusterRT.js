import express from 'express'

const router = express.Router({ caseSensitive: true })

router.get('/taoCMS', (req, res) => {
  res.sendStatus(200)
})

router.get('/BookmarkUs', (req, res) => {
  res.sendStatus(200)
})

router.get('/teaserScreen', (req, res) => {
  res.sendStatus(200)
})

router.get('/templatePop', (req, res) => {
  res.sendStatus(200)
})

router.get('/viewGroup', (req, res) => {
  res.sendStatus(404)
})

router.get('/webMedia', (req, res) => {
  res.sendStatus(404)
})

router.get('/webSignup', (req, res) => {
  res.sendStatus(404)
})

router.get('/xml-ES', (req, res) => {
  res.sendStatus(400)
})

router.get('/xModules', (req, res) => {
  res.sendStatus(400)
})


export default router