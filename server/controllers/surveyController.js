const { OpenAI } = require('openai');
const { topicSurveysContainer, questionsContainer } = require('../config/cosmosdb');

const surveyController = {
  generatePersonalityQuestions: async (req, res) => {
    try {
      const { resources: questions } = await questionsContainer.items
        .query('SELECT * FROM c')
        .fetchAll();

      res.json(questions);
    } catch (error) {
      console.error('Error fetching questions:', error.message);
      res.status(500).json({ message: 'Failed to load questions' });
    }
  },

  savePersonalityResponses: async (req, res) => {
    try {
      const userId = req.session.user.id;
      const { responses } = req.body;

      const { resource: user } = await usersContainer.item(userId, userId).read();
      
      if (!user.learningPreferences) {
        user.learningPreferences = {};
      }

      for (const [key, value] of Object.entries(responses)) {
        switch (key) {
          case 'style':
          case 'language':
          case 'difficulty':
          case 'sessionDurationMin':
          case 'notifications':
          case 'theme':
          case 'timeOfDay': 
            user.learningPreferences = {
              ...user.learningPreferences,
              [key]: value
            };
            break;
          default:
            console.warn(`Unknown personality key: ${key}`);
        }
      }

      user.updatedAt = new Date().toISOString();
      await usersContainer.item(userId, userId).replace(user);

      res.json({ success: true, message: 'Responses saved' });
    } catch (err) {
      console.error('Failed to save personality answers:', err);
      res.status(500).json({ success: false, message: 'Failed to save answers' });
    }
  },

  generateTopicQuestions: async (req, res) => {
    try {
      const { topic } = req.body;
      
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "Generate a learning assessment survey with 5 multiple choice questions about the given topic. Return JSON format with questions and options."
          },
          { 
            role: "user", 
            content: `Create a 5-question survey about ${topic} to assess a learner's background and preferences. Return in this format:
            {
              "questions": [
                {
                  "question": "Question text",
                  "options": ["Option 1", "Option 2", "Option 3"]
                }
              ]
            }`
          }
        ],
        response_format: { type: "json_object" }
      });

      const content = JSON.parse(response.choices[0].message.content);
      res.json({ success: true, questions: content.questions });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  generateSubtopics: async (req, res) => {
    try {
      const { topic, answers } = req.body;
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

      const topicDoc = resources[0];
      const storedQuestions = topicDoc.questions || [];

      const prompt = `Based on these survey responses about learning ${topic}:
      ${storedQuestions.map((q, i) => `Q: ${q.question}\nA: ${answers[i]}`).join('\n\n')}
      
      Analyze the learner's responses and generate 5 personalized subtopics they should focus on, ordered by priority. Return as a JSON array:
      ["Subtopic 1", "Subtopic 2", "Subtopic 3", "Subtopic 4", "Subtopic 5"]`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a learning advisor. Analyze survey responses and recommend personalized subtopics."
          },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" }
      });

      const content = JSON.parse(response.choices[0].message.content);
      const subtopics = content.subtopics || content;

      res.json({ success: true, subtopics });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = surveyController;