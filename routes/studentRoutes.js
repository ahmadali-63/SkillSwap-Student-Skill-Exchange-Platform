const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');

// Aliases for backwards compatibility with legacy query links
const NAME_ALIASES = {
  'alex chen': 'ahmad ali',
  'sarah jenkins': 'neha ahmed',
  'aarav patel': 'hamza tariq',
  'david kim': 'bilal hassan',
  'emma watson': 'moatter fatima',
  'carlos rodriguez': 'zain ul abidin',
  'lucas meyer': 'daniyal khan',
  'priya nair': 'aelaf ashraf'
};

/**
 * Strips sensitive fields (password) before returning student objects.
 */
function sanitizeStudent(student) {
  const { password, ...safeStudent } = student;
  return safeStudent;
}

/**
 * GET /api/students
 * Lists students with optional ?category= and ?search= filters.
 */
router.get('/', (req, res) => {
  const { category, search } = req.query;
  const db = readDB();

  let results = db.students.map(sanitizeStudent);

  if (category && category.toLowerCase() !== 'all') {
    const cat = category.toLowerCase().trim();
    results = results.filter((s) => (s.category || '').toLowerCase() === cat);
  }

  if (search && search.trim() !== '') {
    const q = search.toLowerCase().trim();
    results = results.filter((s) => {
      const teachText = (s.teach || []).map((t) => t.name).join(' ').toLowerCase();
      const learnText = (s.learn || []).map((l) => l.title).join(' ').toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        (s.degree || '').toLowerCase().includes(q) ||
        teachText.includes(q) ||
        learnText.includes(q)
      );
    });
  }

  res.json({
    count: results.length,
    students: results
  });
});

/**
 * GET /api/students/:name
 * Fetches full profile data for a specific student by name/slug.
 */
router.get('/:name', (req, res) => {
  const db = readDB();
  let lookup = decodeURIComponent(req.params.name).toLowerCase().trim();
  if (NAME_ALIASES[lookup]) {
    lookup = NAME_ALIASES[lookup];
  }

  const student = db.students.find(
    (s) => s.slug === lookup || s.name.toLowerCase() === lookup || s.id === lookup
  );

  if (!student) {
    return res.status(404).json({ error: 'Student profile not found.' });
  }

  res.json({ student: sanitizeStudent(student) });
});

/**
 * POST /api/students/:name/reviews
 * Submits a peer rating & review for a student and persists it in db.json.
 */
router.post('/:name/reviews', (req, res) => {
  const { topic, rating, comment } = req.body;
  if (!topic || !comment) {
    return res.status(400).json({ error: 'Exchange topic and review comment are required.' });
  }

  const db = readDB();
  let lookup = decodeURIComponent(req.params.name).toLowerCase().trim();
  if (NAME_ALIASES[lookup]) {
    lookup = NAME_ALIASES[lookup];
  }

  const student = db.students.find(
    (s) => s.slug === lookup || s.name.toLowerCase() === lookup
  );

  if (!student) {
    return res.status(404).json({ error: 'Student profile not found.' });
  }

  const reviewerName = db.currentUser ? `${db.currentUser.name} (You)` : 'Ahmad Ali (You)';
  const reviewerAvatar = db.currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80';
  const parsedRating = Math.min(5, Math.max(1, parseInt(rating || '5', 10)));

  const newReview = {
    name: reviewerName,
    avatar: reviewerAvatar,
    rating: parsedRating,
    exchange: topic.trim(),
    text: comment.trim(),
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    isNew: true
  };

  if (!Array.isArray(student.reviews)) {
    student.reviews = [];
  }
  student.reviews.unshift(newReview);

  // Recalculate rating
  const totalScore = student.reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
  student.rating = (totalScore / student.reviews.length).toFixed(2);

  writeDB(db);

  res.status(201).json({
    message: 'Review submitted successfully!',
    review: newReview,
    updatedRating: student.rating
  });
});

module.exports = router;
