import api from './api';

export const storeTopic = async (topic) => {
  try {
    const response = await api.post('/topic/store-topic', { topic });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getTopicQuestions = async (topic) => {
  try {
    const response = await api.get(`/topic/topic-questions/${encodeURIComponent(topic)}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const submitTopicSurvey = async (topic, answers) => {
  try {
    const response = await api.post('/topic/submit-topic-survey', { topic, answers });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getUserTopics = async () => {
  try {
    const response = await api.get('/topic/user-topics');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};