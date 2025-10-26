import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const SENHA_ADMIN_FLAG = process.env.SENHA_ADMIN_FLAG

const router = express.Router({ caseSensitive: true })

router.get('/robots.txt', (req, res) => {
  res.sendFile(path.join(__dirname, '../robots.txt'));
})

router.get('/S3CR3T_90238asaw126', (req, res) => {
  res.sendFile(path.join(__dirname, '../flags/flag.txt'));
})

router.get('/mypassword_2183asopa902', (req, res) => {
  res.sendFile(path.join(__dirname, '../flags/senha.txt'));
})

router.get('/tmpFolder', (req, res) => {
  const flag = 'flag_redes553jfe{ctism_sarc}'
  const padding = 'X'.repeat(333333 - flag.length)
  
  res.status(333).send(flag + padding)
})
  
const senha = SENHA_ADMIN_FLAG
router.get('/admin', (req, res) => {
  const reqsenha = String(req.query.senha || '')
  if (senha === reqsenha) {
    return res.json({ message: 'SUCESSO', flag: 'flag_redes342old{ctism_sarc}' });
  }
  return res.json({ message: 'ERRADO' })
})

export default router