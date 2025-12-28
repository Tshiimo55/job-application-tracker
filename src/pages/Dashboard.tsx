import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { Link, useHistory } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { DashboardStats } from "../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  });

  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const history = useHistory();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch applications
      const { data: applications } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("applied_date", { ascending: false });

      if (applications) {
        // Calculate stats
        const newStats: DashboardStats = {
          total: applications.length,
          applied: applications.filter(app => app.status === "Applied").length,
          interview: applications.filter(app => app.status === "Interview").length,
          offer: applications.filter(app => app.status === "Offer").length,
          rejected: applications.filter(app => app.status === "Rejected").length,
        };
        setStats(newStats);

        // Get recent applications
        setRecentApplications(applications.slice(0, 5));
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: "Applied", count: stats.applied, color: "#2F4156" },
    { name: "Interview", count: stats.interview, color: "#5E7C8D" },
    { name: "Offer", count: stats.offer, color: "#5EFE8B" },
    { name: "Rejected", count: stats.rejected, color: "#C9D9E6" },
  ];

  const navigateToAddApplication = () => {
    history.push("/add-application");
  };

  const navigateToApplications = () => {
    history.push("/applications");
  };

  const navigateToProfile = () => {
    history.push("/profile");
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">Loading dashboard...</div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <h1 className="mb-4">Dashboard</h1>
      
      {/* Stats Cards */}
      <Row className="mb-5 g-4">
        <Col md={3} sm={6}>
          <Card className="text-center shadow-sm h-100">
            <Card.Body>
              <Card.Title className="display-4">{stats.total}</Card.Title>
              <Card.Text>Total Applications</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center shadow-sm h-100" style={{ backgroundColor: '#2F4156', color: 'white' }}>
            <Card.Body>
              <Card.Title className="display-4">{stats.applied}</Card.Title>
              <Card.Text>Applied</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center shadow-sm h-100" style={{ backgroundColor: '#5E7C8D', color: 'white' }}>
            <Card.Body>
              <Card.Title className="display-4">{stats.interview}</Card.Title>
              <Card.Text>Interview</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="text-center shadow-sm h-100" style={{ backgroundColor: '#5EFE8B' }}>
            <Card.Body>
              <Card.Title className="display-4">{stats.offer}</Card.Title>
              <Card.Text>Offer</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Chart Section */}
      <Row className="mb-5">
        <Col md={8}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <Card.Title className="mb-4">Application Status Distribution</Card.Title>
              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <Card.Title className="mb-4">Quick Actions</Card.Title>
              <div className="d-grid gap-3">
                <Button 
                  onClick={navigateToAddApplication}
                  style={{ backgroundColor: '#5E7C8D', borderColor: '#5E7C8D' }}
                >
                  Add New Application
                </Button>
                <Button 
                  onClick={navigateToApplications}
                  variant="outline-primary"
                >
                  View All Applications
                </Button>
                <Button 
                  onClick={navigateToProfile}
                  variant="outline-secondary"
                >
                  Profile Settings
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Applications */}
      <Card className="shadow-sm">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <Card.Title className="mb-0">Recent Applications</Card.Title>
            <Link to="/applications">View All</Link>
          </div>
          {recentApplications.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Date Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApplications.map((app) => (
                    <tr key={app.id}>
                      <td>{app.company}</td>
                      <td>{app.role}</td>
                      <td>
                        <span className={`badge bg-${app.status === 'Applied' ? 'primary' : 
                                          app.status === 'Interview' ? 'warning' :
                                          app.status === 'Offer' ? 'success' : 'danger'}`}>
                          {app.status}
                        </span>
                      </td>
                      <td>{new Date(app.applied_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted">No applications yet. Add your first application!</p>
              <Button 
                onClick={navigateToAddApplication}
                style={{ backgroundColor: '#2F4156', borderColor: '#2F4156' }}
              >
                Add Application
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Dashboard;