// src/components/PrivateRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

function PrivateRoute({ children, isAuthenticated }) { // isAuthenticated prop'u App.js'den geliyor
  if (!isAuthenticated) {
    // Oturum açmamışsa giriş sayfasına yönlendiririz
    return <Navigate to="/" />;
  }

  return children; // Oturum açmışsa çocuk bileşenleri göster
}

export default PrivateRoute;