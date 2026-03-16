import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { User, IUser } from '../models/User'

export interface AuthRequest extends Request {
    user?: IUser
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
    let token: string | undefined

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1]
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { id: string }

            const user = await User.findById(decoded.id).select('-password')
            if (!user) {
                return res.status(401).json({ success: false, message: 'User not found' })
            }

            req.user = user
            next()
        } catch (error) {
            return res.status(401).json({ success: false, message: 'Not authorized, token failed' })
        }
    } else {
        return res.status(401).json({ success: false, message: 'Not authorized, no token' })
    }
}
