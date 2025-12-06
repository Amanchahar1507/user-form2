import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Profile from './components/Profile';
import AdminDashboard from './components/AdminDashboard';
import StoreOwnerDashboard from './components/StoreOwnerDashboard';
import StoreList from './components/StoreList';
import Login from './components/Login';
import Signup from './components/Signup';

import { getToken } from './utils/auth';
import RoleRedirect from './components/RoleRedirect';

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
    
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

      
        <Route path="/" element={<RoleRedirect />} />

      
        <Route path="/profile" element={<Protected><Profile/></Protected>} />
        <Route path="/admin" element={<Protected><AdminDashboard/></Protected>} />
        <Route path="/owner" element={<Protected><StoreOwnerDashboard/></Protected>} />
        
  
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
