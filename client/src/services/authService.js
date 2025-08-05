import api from './api';

export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    console.log('API response:', response.data); // Add this
    
    if (response.data.success) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userData', JSON.stringify(response.data.user));
      return response.data;
    }
    throw new Error(response.data.message || 'Login failed');
  } catch (error) {
    console.error('Auth service error:', error); // Add this
    throw error.response?.data || error;
  }
};

export const signup = async (userData) => {
  try {
    // Remove confirmPassword if present
    const { confirmPassword, ...signupData } = userData;
    const response = await api.post('/auth/signup', signupData);
    
    if (response.data.success) {
      localStorage.setItem('userData', JSON.stringify(response.data.user));
      localStorage.setItem('token', response.data.token);
    }
    
    return response.data;
  } catch (error) {
    const errorMsg = error.response?.data?.message || 
                    'Account creation failed';
    throw new Error(errorMsg);
  }
};

export const logout = async () => {
  try {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const checkAuth = async () => {
  try {
    const response = await api.get('/auth/check');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};