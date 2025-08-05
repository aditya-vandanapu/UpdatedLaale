import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitSurvey } from '../../services/surveyService';
import '../../styles/Survey.css';

const TopicSurvey = () => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const storedTopic = localStorage.getItem('currentTopic');
    const storedQuestions = JSON.parse(localStorage.getItem('surveyQuestions') || []);
    
    if (!storedTopic || !storedQuestions.length) {
      navigate('/home');
      return;
    }

    setTopic(storedTopic);
    setQuestions(storedQuestions);
    
    // Initialize answers
    const initialAnswers = {};
    storedQuestions.forEach((_, index) => {
      initialAnswers[index] = '';
    });
    setAnswers(initialAnswers);
    setLoading(false);
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const { success, subtopics } = await submitSurvey(topic, answers);
      if (success) {
        localStorage.setItem('subtopics', JSON.stringify(subtopics));
        localStorage.setItem('surveyTopic', topic);
        navigate('/subtopics');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit survey');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading survey...</p>
      </div>
    );
  }

  return (
    <div className="survey-container">
      <h1>{topic} Learning Assessment</h1>
      <p>Please answer these questions to personalize your learning path</p>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        {questions.map((question, index) => (
          <div key={index} className="question-card">
            <h3>{question.question}</h3>
            
            <div className="options-container">
              {question.options.map((option, optIndex) => (
                <div 
                  key={optIndex} 
                  className={`option ${answers[index] === option ? 'selected' : ''}`}
                  onClick={() => setAnswers(prev => ({ ...prev, [index]: option }))}
                >
                  <input
                    type="radio"
                    name={`question-${index}`}
                    checked={answers[index] === option}
                    onChange={() => {}}
                  />
                  <span>{option}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        <button 
          type="submit" 
          disabled={submitting || Object.values(answers).some(a => !a)}
          className="submit-button"
        >
          {submitting ? 'Generating Your Path...' : 'Get My Learning Path'}
        </button>
      </form>
    </div>
  );
};

export default TopicSurvey;