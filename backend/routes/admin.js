import express from 'express'
import { PrismaClient } from '@prisma/client'
import checkAdmin from '../middlewares/checkAdmin.js'
import auth from '../middlewares/auth.js'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()
const router = express.Router({ caseSensitive: true })

router.get('/usuarios', auth, checkAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany()
    res.status(200).json(users)
  } catch (err) {
    res.status(500).json({ message: 'Erro ao listar os usuários' })
  }
})

router.get('/ranking', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, score: true, role: true }
    })

    const flagTimes = await prisma.flagUser.groupBy({
      by: ['userId'],
      _max: { submittedAt: true }
    })

    const ranking = users.map(user => {
      const timeObj = flagTimes.find(f => f.userId === user.id)
      return {
        ...user,
        lastFlagTime: timeObj?._max?.submittedAt || null
      }
    })

    ranking.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      if (!a.lastFlagTime && !b.lastFlagTime) return 0
      if (!a.lastFlagTime) return 1
      if (!b.lastFlagTime) return -1
      return new Date(a.lastFlagTime) - new Date(b.lastFlagTime)
    })

    res.json({ ranking })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao buscar ranking' })
  }
})

router.put('/editar-usuario/:id', auth, checkAdmin, async (req, res) => {
  try {
    const { name, email, score, role, password } = req.body
    const data = {}

    if (name) data.name = name
    if (email) data.email = email
    if (score !== undefined) data.score = score
    if (role) data.role = role
    if (password) {
      const salt = await bcrypt.genSalt(10)
      data.password = await bcrypt.hash(password, salt)
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data
    })

    res.json(user)
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: "Erro ao editar usuário" })
  }
})

router.put('/promover/:id', auth, checkAdmin, async (req, res) => {
  const { id } = req.params
  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role: 'ADMIN' },
    })
    res.status(200).json(user)
  } catch (err) {
    res.status(500).json({ message: 'Erro ao promover usuário' })
  }
})

router.put('/demover/:id', auth, checkAdmin, async (req, res) => {
  const { id } = req.params
  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role: 'USER' },
    })
    res.status(200).json(user)
  } catch (err) {
    res.status(500).json({ message: 'Erro ao demover usuário' })
  }
})

router.delete('/deletar-usuario/:id', auth, checkAdmin, async (req, res) => {
  const { id } = req.params
  try {
    await prisma.user.delete({
      where: { id },
    })
    res.status(200).json({ message: 'Usuário excluído com sucesso' })
  } catch (err) {
    res.status(500).json({ message: 'Erro ao excluir usuário' })
  }
})

export default router
