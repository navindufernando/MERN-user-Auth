import jwt from 'jsonwebtoken';

export const generateJWTToken = (res, userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });

    res.cookie('token', token, {
        httpOnly: true, // cookies can not be acces by client side scripts
        secure: process.env.NODE_ENV === 'production', // cookies are only sent over HTTPS
        sameSite: 'strict', // cookies are only sent in first-party contexts(same-site)
        maxAge: 7 * 24 * 60 * 60 * 1000, // cookies are valid for 7 days
    })

    return token;
} 