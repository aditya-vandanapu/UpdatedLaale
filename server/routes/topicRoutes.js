const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/store-topic', authMiddleware, topicController.storeTopic);
router.get('/topic-questions/:topic', authMiddleware, topicController.getTopicQuestions);
router.post('/submit-topic-survey', authMiddleware, topicController.submitTopicSurvey);
router.get('/user-topics', authMiddleware, topicController.getUserTopics);

module.exports = router;