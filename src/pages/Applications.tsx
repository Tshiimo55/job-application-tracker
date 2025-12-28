import React, { useState, useEffect } from "react";
import { Container, Button, Alert } from "react-bootstrap";
import { useHistory } from "react-router-dom";
import Masonry from "react-masonry-css";
import { supabase } from "../services/supabaseClient";
import ApplicationCard from "../components/ApplicationCard";
import { Application } from "../types";

const Applications: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const history = useHistory();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Please login to view applications");
        return;
      }

      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("applied_date", { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this application?")) return;

    try {
      const { error } = await supabase
        .from("applications")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setApplications(applications.filter(app => app.id !== id));
    } catch (err: any) {
      setError(err.message || "Failed to delete application");
    }
  };

  const handleEdit = (id: string) => {
    history.push(`/edit-application/${id}`);
  };

  const handleAddApplication = () => {
    history.push("/add-application");
  };

  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    700: 1
  };

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">Loading applications...</div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Applications</h1>
        <Button 
          onClick={handleAddApplication}
          style={{ backgroundColor: '#2F4156', borderColor: '#2F4156' }}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Add Application
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {applications.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-4">
            <i className="bi bi-briefcase" style={{ fontSize: "4rem", color: "#C9D9E6" }}></i>
          </div>
          <h3 className="mb-3">No applications yet</h3>
          <p className="text-muted mb-4">Start tracking your job applications by adding your first one!</p>
          <Button 
            onClick={handleAddApplication}
            size="lg"
            style={{ backgroundColor: '#5E7C8D', borderColor: '#5E7C8D' }}
          >
            Add Your First Application
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <p className="text-muted">
              Showing {applications.length} application{applications.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          <Masonry
            breakpointCols={breakpointColumnsObj}
            className="my-masonry-grid"
            columnClassName="my-masonry-grid_column"
          >
            {applications.map((application) => (
              <div key={application.id} className="mb-4">
                <ApplicationCard
                  application={application}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </Masonry>
        </>
      )}
    </Container>
  );
};

export default Applications;