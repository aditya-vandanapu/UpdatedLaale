import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../services/authService';
import '../../styles/Auth.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
        const response = await login(email, password);
        console.log('Login response:', response); // Add this line
    
        if (response.success) {
            console.log('Login successful, navigating...'); // Add this
            navigate('/personality');
        } else {
            setError(response.message || 'Login failed');
        }
    } catch (err) {
        console.error('Login error:', err); // Add this
        setError(err.message || 'Login failed. Please try again.');
    } finally {
        setLoading(false);
    }
};
  const fillDemoCredentials = () => {
    setEmail('test@example.com');
    setPassword('1234');
    setShowDemo(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          
          <button type="submit" disabled={loading} className="auth-button">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <a href="/signup">Sign up</a></p>
          <button 
            onClick={() => setShowDemo(!showDemo)} 
            className="demo-toggle"
          >
            {showDemo ? 'Hide Demo' : 'Show Demo Credentials'}
          </button>
          
          {showDemo && (
            <div className="demo-credentials">
              <p>Email: test@example.com</p>
              <p>Password: 1234</p>
              <button onClick={fillDemoCredentials} className="demo-button">
                Auto-fill
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;