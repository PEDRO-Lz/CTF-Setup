import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { authLimiter, publicLimiter } from '../middlewares/ratelimiter.js'
import { PrismaClient } from '@prisma/client'
import 'dotenv/config'

const prisma = new PrismaClient()
const router = express.Router({ caseSensitive: true })

const JWT_SECRET = process.env.JWT_SECRET

router.post('/cadastro', publicLimiter, async (req, res) => {

    try {
        const user = req.body

        if (!user.name) {
            return res.status(404).json({ message: 'Digite um nick' })
        }
        if (!user.password) {
            return res.status(404).json({ message: 'Digite uma senha' })
        }
        const existingUser = await prisma.user.findUnique({
            where: { name: user.name }
        })
        if (existingUser) {
            return res.status(409).json({ message: 'Nome de usuário já existe' })
        }

        if ((user.name).length > 25) {
            return res.status(400).json({ message: 'Nome deve ter até 25 caracteres' })
        }

        const salt = await bcrypt.genSalt(10)
        const hashPassorwd = await bcrypt.hash(user.password, salt)
        const userDB = await prisma.user.create({
            data: {
                name: user.name,
                password: hashPassorwd,
                score: 0,
            },
        })

        res.status(201).json({ message: "Usuário Cadastrado!" })
    }
    catch (err) {
        console.log(err)
        res.status(500).json({ message: "Erro no Servidor" })
    }
})

router.post('/login', authLimiter, async (req, res) => {
    try {
        const userInfo = req.body
        const user = await prisma.user.findUnique({
            where: { name: userInfo.name },
        })
        if (!user) {
            return res.status(404).json({ message: 'Usuário não encontrado' })
        }
        const isMatch = await bcrypt.compare(userInfo.password, user.password)
        if (!isMatch) {
            return res.status(400).json({ message: 'Senha invalida' })
        }
        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '120m' })

        res.status(200).json(token)
    }
    catch (err) {
        console.log(err)
        res.status(500).json({ message: "Erro no Servidor" })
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

router.get('/console-flag', publicLimiter, async (req, res) => {
    const referer = req.get('referer')
    const secret = req.get('x-ctf-secret')

    if (secret !== 's3cr3t_console') {
        return res.status(403).json({ message: 'Acesso negado' })
    }
    try {
        const flag = await prisma.flag.findUnique({
            where: { name: "flag5" }
        })

        if (!flag) {
            return res.status(404).json({ message: "Flag não encontrada" })
        }

        res.json({ flag: flag.value })
    } catch (error) {
        console.error('Erro ao buscar flag:', error)
        res.status(500).json({ message: 'Erro interno do servidor' })
    }
})

export default router