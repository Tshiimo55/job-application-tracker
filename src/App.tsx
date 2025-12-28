/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Switch, Route, Redirect } from "react-router-dom";
import { Container } from "react-bootstrap";
import { supabase } from "./services/supabaseClient";
import AppNavbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import AddEditApplication from "./pages/AddEditApplication";
import Profile from "./pages/Profile";
import "./styles/bootstrap-overrides.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: any } }) => {
      setIsAuthenticated(!!session);
      setLoading(false);
    });

    // Listen for changes on auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <AppNavbar 
          isAuthenticated={isAuthenticated} 
          onLogout={handleLogout} 
        />
        <main className="flex-grow-1">
          <Switch>
            <Route 
              exact
              path="/" 
              render={() => 
                isAuthenticated ? 
                <Redirect to="/dashboard" /> : 
                <Redirect to="/login" />
              } 
            />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            
            <ProtectedRoute 
              path="/dashboard" 
              isAuthenticated={isAuthenticated}
              component={Dashboard}
            />
            
            <ProtectedRoute 
              path="/applications" 
              isAuthenticated={isAuthenticated}
              component={Applications}
            />
            
            <ProtectedRoute 
              exact
              path="/add-application" 
              isAuthenticated={isAuthenticated}
              component={AddEditApplication}
            />
            
            <ProtectedRoute 
              path="/edit-application/:id" 
              isAuthenticated={isAuthenticated}
              component={AddEditApplication}
            />
            
            <ProtectedRoute 
              path="/profile" 
              isAuthenticated={isAuthenticated}
              component={Profile}
            />
          </Switch>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;