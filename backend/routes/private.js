import express from 'express'
import { PrismaClient } from '@prisma/client'
import { authLimiter, flagLimiter } from '../middlewares/ratelimiter.js'

const router = express.Router({ caseSensitive: true })
const prisma = new PrismaClient()

router.get('/protegido', async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, }
        })
        res.status(200).json({ message: 'Usuários listados com sucesso', users })
    } catch (err) {
        console.error("Erro ao listar usuários:", err)
        res.status(500).json({ message: 'Falha no servidor' })
    }
})

router.get('/flags', authLimiter, async (req, res) => {
    try {
        const flags = await prisma.flag.findMany({
            select: { id: true, name: true, dica: true, pergunta: true }
        })
        res.status(200).json(flags)
    } catch (err) {
        console.error("Erro ao buscar flags:", err)
        res.status(500).json({ message: 'Erro ao buscar flags' })
    }
})

router.get('/cookie-flag', async (req, res) => {
    try {

        const flag = await prisma.flag.findUnique({
            where: { name: "flag7" }
        })

        res.cookie('flag', `${flag.value}`, {
            sameSite: 'None',
            domain: '.ctfsarc25.ctism',

        })
        res.set('Cache-Control', 'no-store')
        res.status(200).json({ flag: flag.value, message: 'Talvez você deva olhar os cookies...' })
    } catch (error) { console.log(error) }
})

router.get('/minhas-flags', authLimiter, async (req, res) => {
    try {
        const userId = req.userId

        const total = (await prisma.flag.findMany({
            select: { id: true }
        })).length

        const flagUsers = await prisma.flagUser.findMany({
            where: { userId },
            select: { flagId: true }
        })
        const flagIds = flagUsers.map(fu => fu.flagId)

        const flags = await prisma.flag.findMany({
            where: { id: { in: flagIds } },
            select: { id: true, name: true, value: true }
        })
        const enviadas = flagIds.length

        res.json({ flags, total, enviadas })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Erro ao buscar flags enviadas' })
    }
})

router.post('/submit-flag', flagLimiter, async (req, res) => {
    try {
        const { flag, flagName } = req.body
        const userId = req.userId

        if (!flagName || typeof flagName !== "string") {
            return res.status(400).json({ message: "Nome da flag não enviado ou inválido!" })
        }

        const flagData = await prisma.flag.findFirst({ where: { name: flagName } })
        if (!flagData) {
            return res.status(400).json({ message: "Flag inválida!" })
        }

        const flagDecoded = decodeURIComponent(flag)

        if (flag !== flagData.value && flagDecoded !== flagData.value) {
            return res.status(400).json({ message: "Flag incorreta!" })
        }

        const alreadySubmitted = await prisma.flagUser.findFirst({
            where: { userId, flagId: flagData.id }
        })
        if (alreadySubmitted) {
            return res.status(400).json({ message: "Você já enviou essa flag!" })
        }

        await prisma.flagUser.create({
            data: { userId, flagId: flagData.id, submittedAt: new Date() }
        })

        await prisma.user.update({
            where: { id: userId },
            data: { score: { increment: flagData.points } }
        })

        return res.status(200).json({ message: "Flag registrada com sucesso!", points: flagData.points })
    } catch (err) {
        console.error("Erro no servidor ao processar flag:", err)
        return res.status(500).json({ message: "Erro no servidor" })
    }
})

export default router
