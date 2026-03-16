import { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { User } from '../models/User'
import { AuthRequest } from '../middleware/authMiddleware'

const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d',
    })
}

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide all required fields' })
        }

        const userExists = await User.findOne({ email })
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists' })
        }

        const user = await User.create({
            name,
            email,
            password,
        })

        if (user) {
            res.status(201).json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                token: generateToken(user._id.toString()),
            })
        } else {
            res.status(400).json({ success: false, message: 'Invalid user data' })
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' })
    }
}

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' })
        }

        const isMatch = await user.comparePassword(password)
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' })
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            token: generateToken(user._id.toString()),
        })
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' })
    }
}

export const getMe = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            },
        })
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' })
    }
}

export const logout = async (req: Request, res: Response) => {
    // Since we use JWT stored in client side, logout is mainly handled by removing token on client.
    // We can return a success message here for completeness.
    res.json({ success: true, message: 'Logged out successfully' })
}

// Simulated Forgot & Reset Password
const resetTokens: Record<string, { userId: string, expires: number }> = {}

export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email } = req.body
        const user = await User.findOne({ email })

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        // Generate simulated token
        const resetToken = Math.random().toString(36).substring(2, 15)
        resetTokens[resetToken] = {
            userId: user._id.toString(),
            expires: Date.now() + 3600000, // 1 hour
        }

        // Simulate sending email
        console.log(`[Email Simulation] Reset token for ${email}: ${resetToken}`)
        console.log(`[Email Simulation] Link: /reset-password?token=${resetToken}`)

        res.json({ success: true, message: 'Reset password link sent to email' })
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' })
    }
}

export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { token, newPassword } = req.body

        const tokenData = resetTokens[token]
        if (!tokenData || tokenData.expires < Date.now()) {
            return res.status(400).json({ success: false, message: 'Invalid or expired token' })
        }

        const user = await User.findById(tokenData.userId)
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        user.password = newPassword
        await user.save()

        delete resetTokens[token]

        res.json({ success: true, message: 'Password reset successful' })
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' })
    }
}
