const { topicSurveysContainer } = require('../config/cosmosdb');
const { v4: uuidv4 } = require('uuid');

const topicController = {
  storeTopic: async (req, res) => {
    try {
      const { topic, subtopics = [], answers = [], surveyMeta = {}, questions = [] } = req.body;
      const userId = req.session.user.id;

      const { resources } = await topicSurveysContainer.items
        .query({
          query: "SELECT TOP 1 * FROM c WHERE c.type = 'learning_topic' AND c.name = @topic AND c.userId = @userId",
          parameters: [
            { name: "@topic", value: topic },
            { name: "@userId", value: userId }
          ]
        })
        .fetchAll();

      let result;
      if (resources.length === 0) {
        const item = {
          id: uuidv4(),
          type: 'learning_topic',
          name: topic,
          userId,
          createdAt: new Date().toISOString(),
          subtopics,
          answers,
          questions,
          surveyMeta
        };

        const { resource } = await topicSurveysContainer.items.create(item);
        result = resource;
      } else {
        result = resources[0];
      }

      res.json({ 
        success: true,
        topic: result
      });
    } catch (err) {
      console.error('Failed to store topic:', err.message || err);
      res.status(500).json({ 
        success: false,
        message: 'Failed to store topic'
      });
    }
  },

  getTopicQuestions: async (req, res) => {
    try {
      const { topic } = req.params;
      const userId = req.session.user.id;

      const { resources } = await topicSurveysContainer.items
        .query({
          query: "SELECT * FROM c WHERE c.type = 'learning_topic' AND c.name = @topic AND c.userId = @userId",
          parameters: [
            { name: "@topic", value: topic },
            { name: "@userId", value: userId }
          ]
        })
        .fetchAll();

      if (!resources.length) {
        return res.status(404).json({ 
          success: false, 
          message: 'Topic not found' 
        });
      }

      res.json({
        success: true,
        questions: resources[0].questions || []
      });
    } catch (error) {
      console.error('Error getting topic questions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get topic questions'
      });
    }
  },

  submitTopicSurvey: async (req, res) => {
    try {
      const { topic, answers } = req.body;
      const userId = req.session.user.id;

      const responseDoc = {
        id: uuidv4(),
        type: 'topic_survey_response',
        topic,
        answers,
        userId,
        submittedAt: new Date().toISOString()
      };
      
      await topicSurveysContainer.items.create(responseDoc);

      res.json({
        success: true,
        message: 'Survey submitted successfully'
      });
    } catch (error) {
      console.error('Error submitting topic survey:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit topic survey'
      });
    }
  },

  getUserTopics: async (req, res) => {
    try {
      const userId = req.session.user.id;
      
      const { resources: surveys } = await topicSurveysContainer.items
        .query({
          query: "SELECT * FROM c WHERE c.userId = @userId AND c.type = 'topic_survey_response' ORDER BY c.submittedAt DESC",
          parameters: [{ name: "@userId", value: userId }]
        })
        .fetchAll();

      res.json({
        success: true,
        surveys: surveys.map(survey => ({
          id: survey.id,
          topic: survey.topic,
          submittedAt: survey.submittedAt,
          answerCount: Object.keys(survey.answers || {}).length
        }))
      });
    } catch (error) {
      console.error('Error fetching topic surveys:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch surveys' 
      });
    }
  }
};

module.exports = topicController;