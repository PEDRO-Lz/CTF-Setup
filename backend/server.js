import express from 'express'
import cors from 'cors'
import os from 'os'
import 'dotenv/config'
import fs from 'fs'
import https from 'https'
import { PrismaClient } from '@prisma/client'
import auth from './middlewares/auth.js'
import publicRoutes from './routes/public.js'
import privateRoutes from './routes/private.js'
import adminRoutes from './routes/admin.js'
import gobusterRT from './routes/gobusterRT.js'
import flags from './routes/flags.js'
import timerRoutes from './routes/timer.js'

const PORT = process.env.PORT
const FRONT = process.env.FRONT

let ifaces = os.networkInterfaces()
ifaces = Object.values(ifaces).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address)
const keys = {
  key: fs.readFileSync('keys/key.pem'),
  cert: fs.readFileSync('keys/cert.pem')
}

const prisma = new PrismaClient()
async function testConnection() {
  try {
    await prisma.user.findMany({ take: 1 })
    console.log('Conexão com o banco OK!')
  } catch (err) {
    console.log('Erro na conexão com o banco:', err.message)
  } finally {
    await prisma.$disconnect()
  }
}
testConnection()

const app = express()
app.set('case sensitive routing', true)
app.use(express.json())
app.use(cors(
  {
    origin: FRONT,	
    credentials: true
  }
))

app.get('/', (req, res) => {
    res.status(200).json({ message: 'on' })
})

app.use('/', timerRoutes)
app.use('/', flags)
app.use('/', gobusterRT)
app.use('/', publicRoutes)
app.use('/', auth, privateRoutes)
app.use('/admin087120', auth, adminRoutes)

// app.listen(PORT,'0.0.0.0', () => console.log(`http://localhost:${PORT}\nhttp://${ifaces[0]}:${PORT}`))

https.createServer(keys, app).listen(PORT, '0.0.0.0', () => console.log(`https://localhost:${PORT}\nhttps://${ifaces[0]}:${PORT}`))