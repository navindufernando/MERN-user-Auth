import express from 'express';
import { login, logout, signup } from '../controllers/auth-controller.js';

const router = express.Router(); // this is a middleware to us to create routes.

router.get('/signup', signup);

router.get('/login', login);

router.get('/logout', logout);

export default router; // so we can use in our index file.