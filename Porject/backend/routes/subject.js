const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
    try {
        const subjects = await Subject.find();
        res.json(subjects);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role === 'student') return res.status(403).json({ msg: 'Access denied' });
        const { code, name } = req.body;
        let subj = await Subject.findOne({ code });
        if (subj) return res.status(400).json({ msg: 'Subject already exists' });

        subj = new Subject({ code, name });
        await subj.save();
        res.json(subj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.delete('/:code', auth, async (req, res) => {
    try {
        if (req.user.role === 'student') return res.status(403).json({ msg: 'Access denied' });
        const { code } = req.params;
        const subj = await Subject.findOne({ code });
        if (!subj) return res.status(404).json({ msg: 'Subject not found' });

        await Subject.findOneAndDelete({ code });
        res.json({ msg: 'Subject removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
