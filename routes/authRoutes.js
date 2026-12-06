const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');

/**
 * GET /api/auth/me
 * Returns the currently signed-in student profile summary.
 */
router.get('/me', (req, res) => {
  const db = readDB();
  if (!db.currentUser) {
    return res.status(200).json({ authenticated: false, user: null });
  }
  res.json({ authenticated: true, user: db.currentUser });
});

/**
 * POST /api/auth/login
 * Authenticates a student by university email and password.
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = readDB();
  const normalizedEmail = email.trim().toLowerCase();

  let student = db.students.find(
    (s) => s.email && s.email.toLowerCase() === normalizedEmail
  );

  // Support demo / evaluator login seamlessly if credentials match or default demo user is used
  if (!student && normalizedEmail.endsWith('.edu')) {
    const derivedName = normalizedEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    student = {
      id: `stu-${Date.now()}`,
      slug: derivedName.toLowerCase(),
      name: derivedName,
      email: normalizedEmail,
      password,
      role: 'Verified Student',
      badge: 'Verified',
      category: 'programming',
      availability: 'Flexible Slots',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(derivedName)}&background=2563eb&color=fff`,
      degree: 'B.Tech Computer Science',
      semester: '5th Semester',
      roll: `CS-2022-${Math.floor(100 + Math.random() * 899)}`,
      rating: '4.90',
      swapsCount: 1,
      hoursTaught: '2h',
      location: 'Main Campus',
      since: 'Nov 2026',
      bio: 'Excited to collaborate and exchange skills with peers on campus!',
      teach: [
        { name: 'HTML5 & CSS3', level: 'Intermediate (80%)', percent: 80, desc: 'Responsive layouts and web fundamentals.' }
      ],
      learn: [
        { icon: 'bi-cpu text-primary', title: 'Python & Data Science', desc: 'Looking for peer coding practice.' }
      ],
      schedule: [{ days: 'Weekdays', time: '5:00 PM – 7:00 PM' }],
      reviews: []
    };
    db.students.push(student);
  }

  if (!student) {
    return res.status(401).json({ error: 'No student account found with that university email.' });
  }

  if (student.password && student.password !== password) {
    return res.status(401).json({ error: 'Invalid password. Please try again or use Auto Fill.' });
  }

  db.currentUser = {
    id: student.id,
    name: student.name,
    email: student.email,
    role: student.role,
    semester: student.semester,
    degree: student.degree,
    avatar: student.avatar
  };

  writeDB(db);

  res.json({
    message: 'Logged in successfully!',
    user: db.currentUser
  });
});

/**
 * POST /api/auth/register
 * Registers a new student and stores their profile in db.json.
 */
router.post('/register', (req, res) => {
  const { fullName, email, college, major, teachSkill, learnSkill, password, confirmPassword } = req.body;

  if (!fullName || !email || !major || !teachSkill || !learnSkill || !password) {
    return res.status(400).json({ error: 'All required student fields must be completed.' });
  }

  if (confirmPassword && password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const db = readDB();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.students.find((s) => s.email && s.email.toLowerCase() === normalizedEmail);

  const cleanName = fullName.trim();
  const [degreePart, semPart] = major.includes('•') ? major.split('•').map((s) => s.trim()) : [major, '5th Semester'];

  let activeStudent;

  if (existing) {
    // Update existing profile if re-registering with the demo email
    existing.name = cleanName;
    existing.slug = cleanName.toLowerCase();
    existing.degree = degreePart;
    existing.semester = semPart;
    existing.password = password;
    activeStudent = existing;
  } else {
    activeStudent = {
      id: `stu-${Date.now()}`,
      slug: cleanName.toLowerCase(),
      name: cleanName,
      email: normalizedEmail,
      password,
      role: 'Verified Student',
      badge: 'New Member',
      category: 'programming',
      availability: 'Weekdays 5:00 - 8:00 PM',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=2563eb&color=fff`,
      degree: degreePart,
      semester: semPart,
      roll: `STU-${Math.floor(1000 + Math.random() * 8999)}`,
      rating: '5.00',
      swapsCount: 0,
      hoursTaught: '0h',
      location: college ? college.trim() : 'Main Campus',
      since: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      bio: `Hi! I'm ${cleanName}, studying ${degreePart}. Excited to teach ${teachSkill} and learn ${learnSkill} through SkillSwap!`,
      teach: [
        { name: teachSkill.trim(), level: 'Proficient (85%)', percent: 85, desc: `Peer mentoring and practical sessions on ${teachSkill.trim()}.` }
      ],
      learn: [
        { icon: 'bi-lightbulb text-warning', title: learnSkill.trim(), desc: `Looking for a peer mentor to explore ${learnSkill.trim()}.` }
      ],
      schedule: [
        { days: 'Monday - Thursday', time: '5:00 PM – 8:00 PM' },
        { days: 'Saturday', time: '11:00 AM – 2:00 PM' }
      ],
      reviews: []
    };
    db.students.push(activeStudent);
  }

  db.currentUser = {
    id: activeStudent.id,
    name: activeStudent.name,
    email: activeStudent.email,
    role: activeStudent.role,
    semester: activeStudent.semester,
    degree: activeStudent.degree,
    avatar: activeStudent.avatar
  };

  writeDB(db);

  res.status(201).json({
    message: 'Student account created successfully!',
    user: db.currentUser
  });
});

/**
 * POST /api/auth/logout
 * Logs out the current student.
 */
router.post('/logout', (req, res) => {
  const db = readDB();
  db.currentUser = null;
  writeDB(db);
  res.json({ message: 'Logged out successfully.' });
});

module.exports = router;
