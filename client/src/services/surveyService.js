import api from './api';

export const getPersonalityQuestions = async () => {
  try {
    const response = await api.get('/survey/personality-questions');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const savePersonalityResponses = async (responses) => {
  try {
    const response = await api.post('/survey/save-personality', { responses });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const generateTopicQuestions = async (topic) => {
  try {
    const response = await api.post('/survey/generate-questions', { topic });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const submitSurvey = async (topic, answers) => {
  try {
    const response = await api.post('/survey/submit-survey', { topic, answers });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};