import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../routes/ProtectedRoute';
import LoginPage from '../pages/Auth/LoginPage';
import SignupPage from '../pages/Auth/SignupPage';
import HomePage from '../pages/Home/HomePage';
import PersonalitySurvey from '../pages/Survey/PersonalitySurvey';
import TopicSurvey from '../pages/Survey/TopicSurvey';
import SubtopicsPage from '../pages/Results/SubtopicsPage';

const AppRouter = () => {
  return (
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/personality" element={<PersonalitySurvey />} />
        <Route path="/topic-survey" element={<ProtectedRoute><TopicSurvey /></ProtectedRoute>} />
        <Route path="/subtopics" element={<ProtectedRoute><SubtopicsPage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
  );
};

export default AppRouter;