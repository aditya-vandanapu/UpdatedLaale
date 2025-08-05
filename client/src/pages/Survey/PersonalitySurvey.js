import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPersonalityQuestions, savePersonalityResponses } from '../../services/surveyService';
import '../../styles/Survey.css';

const PersonalitySurvey = () => {
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const { questions } = await getPersonalityQuestions();
        setQuestions(questions);
        
        // Initialize responses
        const initialResponses = {};
        questions.forEach((q, index) => {
          initialResponses[index] = q.type === 'radio' ? '' : [];
        });
        setResponses(initialResponses);
      } catch (err) {
        setError('Failed to load questions. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const handleResponseChange = (questionIndex, value) => {
    setResponses(prev => ({
      ...prev,
      [questionIndex]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await savePersonalityResponses(responses);
      navigate('/home');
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
      <h1>Personality Assessment</h1>
      <p>Help us personalize your learning experience</p>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        {questions.map((question, index) => (
          <div key={index} className="question-card">
            <h3>{question.question}</h3>
            
            {question.type === 'radio' ? (
              <div className="options-container">
                {question.options.map((option, optIndex) => (
                  <label key={optIndex} className="option">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={option}
                      checked={responses[index] === option}
                      onChange={() => handleResponseChange(index, option)}
                      required
                    />
                    {option}
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                value={responses[index] || ''}
                onChange={(e) => handleResponseChange(index, e.target.value)}
                placeholder="Your answer..."
                rows={3}
                required
              />
            )}
          </div>
        ))}
        
        <button 
          type="submit" 
          disabled={submitting}
          className="submit-button"
        >
          {submitting ? 'Submitting...' : 'Complete Assessment'}
        </button>
      </form>
    </div>
  );
};

export default PersonalitySurvey;