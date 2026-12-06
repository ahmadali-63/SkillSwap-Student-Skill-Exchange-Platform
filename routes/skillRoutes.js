const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');

const CATEGORY_ICON_MAP = {
  programming: { icon: 'bi-code-slash', iconBg: 'bg-primary-subtle text-primary' },
  academics: { icon: 'bi-calculator', iconBg: 'bg-success-subtle text-success' },
  design: { icon: 'bi-palette', iconBg: 'bg-warning-subtle text-warning' },
  languages: { icon: 'bi-translate', iconBg: 'bg-info-subtle text-info' },
  multimedia: { icon: 'bi-camera-reels', iconBg: 'bg-danger-subtle text-danger' }
};

/**
 * GET /api/skills
 * Returns the student's active skills catalog.
 */
router.get('/', (req, res) => {
  const db = readDB();
  res.json({ skills: db.userSkills });
});

/**
 * POST /api/skills
 * Adds a new skill to the user's dashboard catalog and profile.
 */
router.post('/', (req, res) => {
  const { name, type, category, level, description } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Skill name is required.' });
  }

  const db = readDB();
  const catKey = (category || 'programming').toLowerCase();
  const iconStyle = CATEGORY_ICON_MAP[catKey] || CATEGORY_ICON_MAP.programming;

  const newSkill = {
    id: `skl-${Date.now()}`,
    name: name.trim(),
    type: type === 'learn' || type === 'Seeking' ? 'Seeking' : 'Teaching',
    category: catKey,
    level: level || 'Intermediate',
    description: description && description.trim()
      ? description.trim()
      : 'Listed skill ready for student peer exchanges.',
    swapsCount: 0,
    icon: iconStyle.icon,
    iconBg: iconStyle.iconBg
  };

  db.userSkills.unshift(newSkill);

  // Sync with current student's profile entry if available
  const currentId = db.currentUser?.id;
  const studentRecord = db.students.find((s) => s.id === currentId) || db.students[0];
  if (studentRecord) {
    if (newSkill.type === 'Teaching') {
      studentRecord.teach.unshift({
        name: newSkill.name,
        level: `${newSkill.level} (85%)`,
        percent: 85,
        desc: newSkill.description
      });
    } else {
      studentRecord.learn.unshift({
        icon: `${iconStyle.icon} text-primary`,
        title: newSkill.name,
        desc: newSkill.description
      });
    }
  }

  writeDB(db);

  res.status(201).json({
    message: `Added "${newSkill.name}" to your skill catalog!`,
    skill: newSkill
  });
});

/**
 * DELETE /api/skills/:id
 * Removes a skill from the active catalog.
 */
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const index = db.userSkills.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Skill not found.' });
  }

  db.userSkills.splice(index, 1);
  writeDB(db);

  res.json({ message: 'Skill removed from catalog.' });
});

module.exports = router;
