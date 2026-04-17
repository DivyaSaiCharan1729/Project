const express = require('express');
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');
const router = express.Router();

// Mark attendance (Admin only)
router.post('/mark', auth, async (req, res) => {
    try {
        if (req.user.role === 'student') return res.status(403).json({ msg: 'Access denied' });
        
        const { date, records, subject = 'General', timeSlot = '09:00 - 10:00' } = req.body; 
        // records: [{studentId, status}]
        
        const bulkOps = records.map(record => ({
            updateOne: {
                filter: { student: record.studentId, date: new Date(date), subject, timeSlot },
                update: { student: record.studentId, date: new Date(date), status: record.status, subject, timeSlot },
                upsert: true
            }
        }));

        await Attendance.bulkWrite(bulkOps);
        res.json({ msg: 'Attendance marked successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get attendance for a specific student
router.get('/student/:id', auth, async (req, res) => {
    try {
        if (req.user.role === 'student' && req.user.id !== req.params.id) {
            return res.status(403).json({ msg: 'Access denied' });
        }
        
        const { subject } = req.query;
        let filter = { student: req.params.id };
        if (subject) filter.subject = subject;

        const attendance = await Attendance.find(filter).sort({ date: -1 });
        res.json(attendance);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get attendance by date (Admin)
router.get('/date/:date', auth, async (req, res) => {
    try {
        if (req.user.role === 'student') return res.status(403).json({ msg: 'Access denied' });
        
        const date = new Date(req.params.date);
        const { subject, timeSlot } = req.query;
        let filter = { date };
        if (subject) filter.subject = subject;
        if (timeSlot) filter.timeSlot = timeSlot;

        const attendance = await Attendance.find(filter).populate('student', 'name email');
        res.json(attendance);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
