const express = require('express');
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/student/:id', auth, async (req, res) => {
    try {
        if (req.user.role === 'student' && req.user.id !== req.params.id) {
            return res.status(403).json({ msg: 'Access denied' });
        }

        const subject = req.query.subject || 'General';
        const stats = await calculateStats(req.params.id, subject);
        res.json(stats);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

router.get('/all', auth, async (req, res) => {
    if (req.user.role === 'student') return res.status(403).json({ msg: 'Access denied' });
    try {
        const users = await require('../models/User').find({ role: 'student' });
        let allStats = [];
        const subject = req.query.subject || 'General';
        for (let user of users) {
            let stats = await calculateStats(user._id, subject);
            allStats.push({ user: { _id: user._id, name: user.name, email: user.email }, stats });
        }
        res.json(allStats);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

async function calculateStats(studentId, subject = 'General') {
    const filter = { student: studentId };
    if (subject !== 'All') filter.subject = subject;
    const attendance = await Attendance.find(filter);
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'present').length;
    const absentClasses = totalClasses - presentClasses;
    
    let percentage = 0;
    if (totalClasses > 0) {
        percentage = ((presentClasses / totalClasses) * 100).toFixed(2);
    }

    // Calculator for 75% / Predictor
    const target = 0.75;
    let requiredClassesToAttend = 0;
    let affordToMiss = 0;
    let msg = "";

    if (totalClasses === 0) {
        msg = "No classes recorded yet.";
    } else if (presentClasses / totalClasses >= target) {
        // Can afford to miss
        // Let y be classes to miss. (present / (total + y)) >= 0.75
        // present >= 0.75 * total + 0.75 * y
        // y <= (present - 0.75 * total) / 0.75
        affordToMiss = Math.floor((presentClasses - target * totalClasses) / target);
        msg = affordToMiss > 0 ? `You can afford to miss your next ${affordToMiss} classes.` : `You are exactly at target, don't miss any!`;
    } else {
        // Need to attend
        // (present + x) / (total + x) >= 0.75
        // present + x >= 0.75 * total + 0.75 * x
        // 0.25 * x >= 0.75 * total - present
        // x >= (0.75 * total - present) / 0.25
        requiredClassesToAttend = Math.ceil((target * totalClasses - presentClasses) / (1 - target));
        msg = `You need to attend the next ${requiredClassesToAttend} classes to get 75%.`;
    }

    return {
        totalClasses,
        presentClasses,
        absentClasses,
        percentage,
        requiredClassesToAttend,
        affordToMiss,
        predictionMessage: msg
    };
}

module.exports = router;
