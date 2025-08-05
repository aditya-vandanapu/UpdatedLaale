import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/Results.css';

const SubtopicsPage = () => {
  const navigate = useNavigate();
  const subtopics = JSON.parse(localStorage.getItem('subtopics') || '[]');
  const topic = localStorage.getItem('surveyTopic') || 'your topic';

  const handleNewSurvey = () => {
    localStorage.removeItem('subtopics');
    localStorage.removeItem('surveyTopic');
    navigate('/home');
  };

  return (
    <div className="results-container">
      <div className="results-card">
        <h1>Your Personalized Learning Path for {topic}</h1>
        <p className="subtitle">Based on your assessment, we recommend focusing on these subtopics:</p>
        
        <div className="subtopics-list">
          {subtopics.map((subtopic, index) => (
            <div key={index} className="subtopic-card">
              <div className="subtopic-number">{index + 1}</div>
              <div className="subtopic-content">
                <h3>{subtopic}</h3>
                <p>Recommended resources and exercises for this topic</p>
              </div>
            </div>
          ))}
        </div>

        <div className="action-buttons">
          <button onClick={() => navigate('/home')} className="secondary-button">
            Back to Home
          </button>
          <button onClick={handleNewSurvey} className="primary-button">
            Start New Assessment
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubtopicsPage;