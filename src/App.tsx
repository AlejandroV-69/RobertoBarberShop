import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './components/Landing';
import Login from './components/Login';
import ClientDashboard from './components/ClientDashboard';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Verificar sesión del cliente
    const session = sessionStorage.getItem('barber_session');
    if (session) {
      const data = JSON.parse(session);
      setIsAuthenticated(true);
      setCurrentUser(data);
    }
    // Verificar sesión del admin
    const adminSession = sessionStorage.getItem('barber_admin');
    if (adminSession) {
      setIsAdmin(true);
    }
  }, []);

  const handleLogin = (user: any) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
    sessionStorage.setItem('barber_session', JSON.stringify(user));
  };

  const handleAdminLogin = () => {
    setIsAdmin(true);
    sessionStorage.setItem('barber_admin', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    sessionStorage.removeItem('barber_session');
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('barber_admin');
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route 
          path="/login" 
          element={
            isAuthenticated 
              ? <Navigate to="/dashboard" replace /> 
              : <Login onLogin={handleLogin} />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            isAuthenticated 
              ? <ClientDashboard user={currentUser} onLogout={handleLogout} /> 
              : <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/admin" 
          element={
            isAdmin 
              ? <AdminPanel onLogout={handleAdminLogout} /> 
              : <AdminLogin onLogin={handleAdminLogin} />
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
