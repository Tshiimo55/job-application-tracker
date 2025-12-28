/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import { Form, Button, Container, Card, Alert, Row, Col } from "react-bootstrap";
import { useHistory, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";

const AddEditApplication: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    company: "",
    role: "",
    status: "Applied",
    applied_date: new Date().toISOString().split("T")[0],
    notes: "",
  });
  
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const history = useHistory();

  useEffect(() => {
    if (isEditMode) {
      fetchApplication();
    }
  }, [id]);

  const fetchApplication = async () => {
    try {
      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      
      if (data) {
        setFormData({
          company: data.company,
          role: data.role,
          status: data.status,
          applied_date: data.applied_date.split("T")[0],
          notes: data.notes || "",
        });
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch application");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      let resumeUrl = "";

      // Upload resume if file exists
      if (resumeFile) {
        setUploading(true);
        const fileExt = resumeFile.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError, data } = await supabase.storage
          .from("resumes")
          .upload(fileName, resumeFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("resumes")
          .getPublicUrl(fileName);

        resumeUrl = publicUrl;
        setUploading(false);
      }

      const applicationData = {
        ...formData,
        user_id: user.id,
        resume_url: resumeUrl || undefined,
        applied_date: new Date(formData.applied_date).toISOString(),
      };

      if (isEditMode) {
        const { error } = await supabase
          .from("applications")
          .update(applicationData)
          .eq("id", id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("applications")
          .insert([applicationData]);

        if (error) throw error;
      }

      history.push("/applications");
    } catch (err: any) {
      setError(err.message || "Failed to save application");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleCancel = () => {
    history.push("/applications");
  };

  return (
    <Container className="py-5">
      <Card className="shadow">
        <Card.Body>
          <h2 className="mb-4">{isEditMode ? "Edit Application" : "Add New Application"}</h2>
          
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Company *</Form.Label>
                  <Form.Control
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Google, Microsoft"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Role/Position *</Form.Label>
                  <Form.Control
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Frontend Developer, Product Manager"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status *</Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date Applied *</Form.Label>
                  <Form.Control
                    type="date"
                    name="applied_date"
                    value={formData.applied_date}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Resume (Optional)</Form.Label>
              <Form.Control
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
              />
              <Form.Text className="text-muted">
                Upload your resume (PDF or Word document)
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Notes (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add any notes about this application..."
              />
            </Form.Group>

            <div className="d-flex justify-content-between">
              <Button
                variant="outline-secondary"
                onClick={handleCancel}
                disabled={loading || uploading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading || uploading}
                style={{ backgroundColor: '#5E7C8D', borderColor: '#5E7C8D' }}
              >
                {loading || uploading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    {uploading ? "Uploading..." : "Saving..."}
                  </>
                ) : (
                  isEditMode ? "Update Application" : "Add Application"
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AddEditApplication;