import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET

const checkAdmin = (req, res, next) => {
    if (req.userRole !== 'ADMIN') {
        return res.status(403).json({ message: 'Acesso restrito a administradores' })
    }

    next()
}

export default checkAdmin