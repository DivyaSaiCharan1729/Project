const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log('Connected to MongoDB');
    
    // Check if main admin exists
    const adminExists = await User.findOne({ email: 'admin@kitsw.edu' });
    if (!adminExists) {
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('admin123', salt);
        await User.create({
            name: 'Head Admin',
            email: 'admin@kitsw.edu',
            password,
            role: 'main_admin'
        });
        console.log('Main Admin seeded: admin@kitsw.edu / admin123');
    }

    // Check if a sample faculty exists
    const facultyExists = await User.findOne({ email: 'faculty1@kitsw.edu' });
    if (!facultyExists) {
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('faculty123', salt);
        await User.create({
            name: 'Professor Smith',
            email: 'faculty1@kitsw.edu',
            password,
            role: 'faculty'
        });
        console.log('Faculty seeded: faculty1@kitsw.edu / faculty123');
    }

    // Check if a sample student exists
    const studentExists = await User.findOne({ email: 'student1@kitsw.edu' });
    if (!studentExists) {
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('student123', salt);
        const student1 = await User.create({
            name: 'John Doe',
            email: 'student1@kitsw.edu',
            password,
            role: 'student'
        });
        console.log('Student seeded: student1@kitsw.edu / student123');

        // Add some attendance for John Doe
        const Attendance = require('./models/Attendance');
        // Let's create past 4 days attendance.
        const today = new Date();
        const records = [
            { student: student1._id, date: new Date(today.setUTCDate(today.getUTCDate() - 1)), status: 'present' },
            { student: student1._id, date: new Date(today.setUTCDate(today.getUTCDate() - 1)), status: 'absent' },
            { student: student1._id, date: new Date(today.setUTCDate(today.getUTCDate() - 1)), status: 'present' },
            { student: student1._id, date: new Date(today.setUTCDate(today.getUTCDate() - 1)), status: 'present' },
        ];
        await Attendance.insertMany(records);
        console.log('Attendance seeded for student1');
    }

    const Subject = require('./models/Subject');
    const defaultSubjects = [
        { code: 'CS101', name: 'Intro to Programming' },
        { code: 'MTH202', name: 'Calculus II' },
        { code: 'PHY101', name: 'General Physics' }
    ];
    for (let s of defaultSubjects) {
        if (!(await Subject.findOne({ code: s.code }))) {
            await Subject.create(s);
            console.log(`Seeded Subject: ${s.code} - ${s.name}`);
        }
    }

    mongoose.disconnect();
    console.log('DB Seeded Successfully');
}).catch(err => {
    console.error(err);
});
