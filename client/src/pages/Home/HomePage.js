import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateTopicQuestions } from '../../services/surveyService';
import '../../styles/Home.css';

const HomePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recommendedTopics, setRecommendedTopics] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch recommended topics based on user preferences
    const fetchRecommendations = async () => {
      try {
        const topics = ['JavaScript', 'Python', 'Data Structures', 'Machine Learning'];
        setRecommendedTopics(topics);
      } catch (err) {
        console.error('Failed to fetch recommendations:', err);
      }
    };
    fetchRecommendations();
  }, []);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setError('Please enter a topic');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { success, questions } = await generateTopicQuestions(searchTerm);
      if (success) {
        localStorage.setItem('currentTopic', searchTerm);
        localStorage.setItem('surveyQuestions', JSON.stringify(questions));
        navigate('/topic-survey');
      }
    } catch (err) {
      setError(err.message || 'Failed to start survey');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-container">
      <div className="search-section">
        <h1>What would you like to learn today?</h1>
        <div className="search-bar">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search for a topic (e.g., React, Calculus)"
          />
          <button onClick={handleSearch} disabled={loading}>
            {loading ? 'Loading...' : 'Search'}
          </button>
        </div>
        {error && <div className="error-message">{error}</div>}
      </div>

      <div className="recommendations-section">
        <h2>Recommended Topics</h2>
        <div className="topics-grid">
          {recommendedTopics.map((topic, index) => (
            <div 
              key={index} 
              className="topic-card"
              onClick={() => {
                setSearchTerm(topic);
                handleSearch();
              }}
            >
              {topic}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;