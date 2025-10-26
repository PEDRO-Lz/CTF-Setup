import rateLimit from 'express-rate-limit'

export const bruteForceLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minuto
    max: 200000, // 200000 requisições por minuto
    message: { message: 'Muitas tentativas, tente novamente em 1 minuto.' },
    handler: (req, res, next) => {
        res.status(429).json({ message: 'Muitas tentativas, bruteForceLimiter tente novamente em 1 minuto.' })
    }
})

export const publicLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minuto
    max: 50, // 50 requisições por minuto
    message: { message: 'Muitas tentativas, tente novamente em 1 minuto.' },
    handler: (req, res, next) => {
        res.status(429).json({ message: 'Muitas tentativas, publicLimiter tente novamente em 1 minuto.' })
    }
})

export const authLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minuto
    max: 50, // 50 requisições por minuto
    message: { message: 'Muitas tentativas, authLimiter tente novamente em 1 minuto.' },
    handler: (req, res, next) => {
        res.status(429).json({ message: 'Muitas tentativas, tente novamente em 1 minuto.' })
    }
})

export const flagLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minuto
    max: 50, // 50 requisições por minuto
    message: { message: 'Muitas tentativas, flagLimiter tente novamente em 1 minuto.' },
    handler: (req, res, next) => {
        res.status(429).json({ message: 'Muitas tentativas, tente novamente em 1 minuto.' })
    }
})
