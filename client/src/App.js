import React from 'react';
import { AuthProvider } from './context/AuthContext';  
import AppRouter from './routes/AppRouter';
import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <div className="app">
        <AppRouter />
      </div>
    </AuthProvider>
  );
}

export default App;