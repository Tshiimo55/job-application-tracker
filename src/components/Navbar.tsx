import React from "react";
import { Link, useHistory } from "react-router-dom";
import { Navbar, Nav, Container, Button } from "react-bootstrap";

interface NavbarProps {
  isAuthenticated: boolean;
  onLogout: () => void;
}

const AppNavbar: React.FC<NavbarProps> = ({ isAuthenticated, onLogout }) => {
  const history = useHistory();

  const handleLogout = () => {
    onLogout();
    history.push("/login");
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="nav-custom">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <i className="bi bi-briefcase me-2"></i>
          Job Tracker
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {isAuthenticated ? (
              <>
                <Nav.Link as={Link} to="/dashboard">Dashboard</Nav.Link>
                <Nav.Link as={Link} to="/applications">Applications</Nav.Link>
                <Nav.Link as={Link} to="/add-application">Add Application</Nav.Link>
                <Nav.Link as={Link} to="/profile">Profile</Nav.Link>
                <Button variant="outline-light" onClick={handleLogout} className="ms-2">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                <Nav.Link as={Link} to="/register">Register</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;