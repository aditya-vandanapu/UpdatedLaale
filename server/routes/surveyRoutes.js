const express = require('express');
const router = express.Router();
const surveyController = require('../controllers/surveyController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/personality-questions', authMiddleware, surveyController.generatePersonalityQuestions);
router.post('/save-personality', authMiddleware, surveyController.savePersonalityResponses);
router.post('/generate-questions', authMiddleware, surveyController.generateTopicQuestions);
router.post('/submit-survey', authMiddleware, surveyController.generateSubtopics);

module.exports = router;