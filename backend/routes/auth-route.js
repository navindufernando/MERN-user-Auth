import express from 'express';
import { login, logout, signup, verifyEmail } from '../controllers/auth-controller.js';

const router = express.Router(); // this is a middleware to us to create routes.

router.post('/signup', signup);

router.post('/login', login);

router.post('/logout', logout);

router.post('/verify-email', verifyEmail);

export default router; // so we can use in our index file.