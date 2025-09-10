import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getStoredUser, clearAuth } from "../utils/jwt";
import { FaUser, FaSignOutAlt } from "react-icons/fa";
import "./TeamMemberDashboard.css";

export default function TeamMemberDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const user = getStoredUser();
    if (!user || user.role_id !== 5) {
      clearAuth();
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  return (
    <div className="team-dashboard-root">
      {/* Decorative Elements */}
      <div className="decorative-leaves">
        <div className="leaf leaf-1"></div>
        <div className="leaf leaf-2"></div>
        <div className="leaf leaf-3"></div>
        <div className="leaf leaf-4"></div>
      </div>

      {/* Header */}
      <header className="team-dashboard-header">
        <div className="header-content">
          <div className="brand-section">
            <div className="brand-icon">
              <div className="plant-icon">🌿</div>
            </div>
            <div className="brand-text">
              <span className="dashboard-title">Gardening Team Dashboard</span>
              <span className="dashboard-subtitle">Professional Garden Management</span>
            </div>
          </div>
          <div className="dashboard-icons">
            <div className="user-info">
              <span className="welcome-text">Welcome, Gardener</span>
              <FaUser className="dashboard-icon user-icon" title="Account" />
            </div>
            <div className="logout-section">
              <FaSignOutAlt 
                className="dashboard-icon logout-icon" 
                title="Logout" 
                onClick={handleLogout} 
              />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="team-dashboard-hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-text">🌱 Professional Gardening</span>
          </div>
          <h1 className="hero-title">
            <span className="title-main">Blooming Barrels</span>
            <span className="title-subtitle">Your Expert Gardening Partner</span>
          </h1>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">156</span>
              <span className="stat-label">Plants Managed</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">94%</span>
              <span className="stat-label">Success Rate</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">28</span>
              <span className="stat-label">Active Projects</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cards Section */}
      <section className="team-dashboard-cards">
        <div className="cards-container">
          <div className="dashboard-card card-ongoing">
            <div className="card-icon">
              <div className="icon-background ongoing-bg">
                <span className="card-emoji">🌱</span>
              </div>
            </div>
            <div className="card-content">
              <h3 className="card-title">Ongoing Tasks</h3>
              <p className="card-description">Monitor active gardening projects</p>
              <div className="card-stats">
                <span className="stat-count">12</span>
                <span className="stat-text">Active</span>
              </div>
            </div>
            <div className="card-status-indicator ongoing-indicator"></div>
          </div>

          <div className="dashboard-card card-new">
            <div className="card-icon">
              <div className="icon-background new-bg">
                <span className="card-emoji">🌿</span>
              </div>
            </div>
            <div className="card-content">
              <h3 className="card-title">New Tasks</h3>
              <p className="card-description">Fresh assignments await</p>
              <div className="card-stats">
                <span className="stat-count">5</span>
                <span className="stat-text">Available</span>
              </div>
            </div>
            <div className="card-status-indicator new-indicator"></div>
          </div>

          <div className="dashboard-card card-upload">
            <div className="card-icon">
              <div className="icon-background upload-bg">
                <span className="card-emoji">🌳</span>
              </div>
            </div>
            <div className="card-content">
              <h3 className="card-title">Upload Progress</h3>
              <p className="card-description">Document your garden work</p>
              <div className="card-stats">
                <span className="stat-count">89%</span>
                <span className="stat-text">Complete</span>
              </div>
            </div>
            <div className="card-status-indicator upload-indicator"></div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width: '89%'}}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Info */}
      <section className="dashboard-footer">
        <div className="footer-content">
          <div className="seasonal-info">
            <span className="season-badge">🍂 Autumn Season</span>
            <span className="season-text">Perfect time for planting and preparation</span>
          </div>
          <div className="quick-actions">
            <button className="quick-action-btn">
              <span>📋</span>
              Quick Report
            </button>
            <button className="quick-action-btn">
              <span>📷</span>
              Photo Upload
            </button>
            <button className="quick-action-btn">
              <span>💬</span>
              Team Chat
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}