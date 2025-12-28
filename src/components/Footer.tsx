import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="footer mt-auto py-3 bg-dark text-white">
      <div className="container text-center">
        <p className="mb-0">&copy; {new Date().getFullYear()} Job Application Tracker</p>
        <p className="mb-0" style={{ color: '#5E7C8D' }}>
          Tshimologo Nchoe 2025
        </p>
      </div>
    </footer>
  );
};

export default Footer;