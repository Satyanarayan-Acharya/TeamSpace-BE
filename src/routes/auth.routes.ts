import express from 'express'
import { register, login, getMe, logout, forgotPassword, resetPassword } from '../controllers/auth.controller'
import { authMiddleware } from '../middleware/authMiddleware'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', authMiddleware, getMe)
router.post('/logout', logout)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)

export default router
