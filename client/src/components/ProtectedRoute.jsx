import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { user, token, loading, role, getDashboardPath } = useAuth();

  if (loading) {
    return <Loader fullScreen message="Authenticating session..." />;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect to user's authorized home dashboard if role mismatch
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
