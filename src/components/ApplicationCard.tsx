import React from "react";
import { Card, Badge, Button } from "react-bootstrap";
import { Application } from "../types";

interface ApplicationCardProps {
  application: Application;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({ 
  application, 
  onEdit, 
  onDelete 
}) => {
  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      'Applied': 'primary',
      'Interview': 'warning',
      'Offer': 'success',
      'Rejected': 'danger'
    };
    return statusColors[status] || 'secondary';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card className="h-100 application-card shadow-sm">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <Card.Title className="mb-1">{application.company}</Card.Title>
            <Card.Subtitle className="text-muted mb-2">{application.role}</Card.Subtitle>
          </div>
          <Badge bg={getStatusBadge(application.status)} pill>
            {application.status}
          </Badge>
        </div>
        
        <div className="mb-3">
          <small className="text-muted d-block">
            <i className="bi bi-calendar me-1"></i>
            Applied: {formatDate(application.applied_date)}
          </small>
          {application.notes && (
            <p className="mt-2 mb-0 small">{application.notes}</p>
          )}
        </div>
        
        {application.resume_url && (
          <div className="mb-3">
            <a 
              href={application.resume_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-primary"
            >
              <i className="bi bi-file-earmark-pdf me-1"></i>
              View Resume
            </a>
          </div>
        )}
        
        <div className="d-flex justify-content-between">
          <Button 
            variant="outline-secondary" 
            size="sm"
            onClick={() => onEdit(application.id)}
          >
            <i className="bi bi-pencil me-1"></i>
            Edit
          </Button>
          <Button 
            variant="outline-danger" 
            size="sm"
            onClick={() => onDelete(application.id)}
          >
            <i className="bi bi-trash me-1"></i>
            Delete
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ApplicationCard;