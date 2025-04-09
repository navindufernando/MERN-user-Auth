import express from 'express';

const router = express.Router(); // this is a middleware to us to create routes.

router.get('/signup', (req, res) => {
    res.send('Signup page');
});

export default router; // so we can use in our index file.