// =============================================================================
// REACT FRONTEND INTEGRATION - Dashboard Component
// File: src/components/Dashboard.jsx
// =============================================================================

import React, { useEffect, useState } from 'react';
import { getMySubscribedSystems } from '../services/subscriptionAccessApi';
import './Dashboard.css';

const Dashboard = () => {
  const [systemData, setSystemData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubscribedSystems = async () => {
      try {
        // Get orgId from localStorage (set during login)
        const userDetails = JSON.parse(localStorage.getItem('userDetails'));
        const orgId = userDetails?.orgId;

        if (!orgId) {
          setError('Organization ID not found. Please log in again.');
          setLoading(false);
          return;
        }

        // Fetch subscribed systems from API
        const response = await getMySubscribedSystems(orgId);
        setSystemData(response);

        // Check if account is blocked
        if (response.isBlocked) {
          setError(response.statusMessage);
        }
      } catch (err) {
        console.error('Error fetching subscribed systems:', err);
        if (err.response?.status === 404) {
          setError('Organization not found. Please contact support.');
        } else {
          setError('Failed to load your systems. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSubscribedSystems();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">Loading your systems...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error-message">
          <h2>⚠️ Access Issue</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Welcome, {systemData?.companyName}</h1>
        <p className="status-badge status-{systemData?.status?.toLowerCase()}">
          {systemData?.statusMessage}
        </p>
      </header>

      <div className="systems-grid">
        {systemData?.subscribedSystems?.includes('GINUMA') && (
          <div className="system-card ginuma-card">
            <div className="system-icon">🏢</div>
            <h2>Ginuma ERP</h2>
            <p className="system-description">
              Complete HR, Payroll, Accounting & CRM solution
            </p>
            <ul className="system-features">
              <li>Employee Management</li>
              <li>Payroll Processing</li>
              <li>Financial Accounting</li>
              <li>Customer Relationship Management</li>
            </ul>
            <a 
              href="http://localhost:5176" 
              className="btn-launch"
              target="_blank"
              rel="noopener noreferrer"
            >
              Launch Ginuma ERP →
            </a>
          </div>
        )}

        {systemData?.subscribedSystems?.includes('INVENTORY') && (
          <div className="system-card inventory-card">
            <div className="system-icon">📦</div>
            <h2>Inventory Management</h2>
            <p className="system-description">
              Advanced warehouse and supply chain management
            </p>
            <ul className="system-features">
              <li>Stock Management</li>
              <li>Warehouse Operations</li>
              <li>Order Processing</li>
              <li>Supplier Management</li>
            </ul>
            <a 
              href="http://localhost:5174" 
              className="btn-launch"
              target="_blank"
              rel="noopener noreferrer"
            >
              Launch Inventory System →
            </a>
          </div>
        )}
      </div>

      {systemData?.systemCount === 0 && (
        <div className="no-systems">
          <h2>No Systems Available</h2>
          <p>You don't have access to any systems yet. Please contact your administrator.</p>
        </div>
      )}

      <footer className="dashboard-footer">
        <p>Organization ID: {systemData?.orgId}</p>
        <p>Contact: {systemData?.contactEmail}</p>
      </footer>
    </div>
  );
};

export default Dashboard;


// =============================================================================
// AXIOS API SERVICE
// File: src/services/subscriptionAccessApi.js
// =============================================================================

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_SUBSCRIPTION_API_URL || 'http://localhost:8091/api/subscriptions';

/**
 * Get all subscribed systems for an organization
 * @param {number} orgId - Organization ID
 * @returns {Promise<Object>} SystemAccessResponse
 */
export const getMySubscribedSystems = async (orgId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/my-systems/${orgId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching subscribed systems:', error);
    throw error;
  }
};

/**
 * Check if organization has access to a specific system
 * @param {number} orgId - Organization ID
 * @param {string} systemCode - System code (GINUMA or INVENTORY)
 * @returns {Promise<boolean>} true if has access
 */
export const checkSystemAccess = async (orgId, systemCode) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/my-systems/${orgId}/access/${systemCode}`
    );
    return response.data.hasAccess;
  } catch (error) {
    console.error('Error checking system access:', error);
    return false;
  }
};

/**
 * Get company status
 * @param {number} orgId - Organization ID
 * @returns {Promise<Object>} Status object
 */
export const getCompanyStatus = async (orgId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/my-systems/${orgId}/status`);
    return response.data;
  } catch (error) {
    console.error('Error fetching company status:', error);
    throw error;
  }
};


// =============================================================================
// CSS STYLES
// File: src/components/Dashboard.css
// =============================================================================

.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 3rem;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  color: #1a202c;
  margin-bottom: 1rem;
}

.status-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
}

.status-active {
  background-color: #c6f6d5;
  color: #22543d;
}

.status-blocked {
  background-color: #fed7d7;
  color: #742a2a;
}

.status-pending {
  background-color: #feebc8;
  color: #7c2d12;
}

.systems-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.system-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.system-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.ginuma-card {
  border-top: 4px solid #4299e1;
}

.inventory-card {
  border-top: 4px solid #48bb78;
}

.system-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.system-card h2 {
  font-size: 1.75rem;
  color: #2d3748;
  margin-bottom: 0.5rem;
}

.system-description {
  color: #718096;
  margin-bottom: 1.5rem;
}

.system-features {
  list-style: none;
  padding: 0;
  margin: 1.5rem 0;
}

.system-features li {
  padding: 0.5rem 0;
  color: #4a5568;
}

.system-features li:before {
  content: "✓ ";
  color: #48bb78;
  font-weight: bold;
  margin-right: 0.5rem;
}

.btn-launch {
  display: inline-block;
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  transition: opacity 0.3s;
}

.btn-launch:hover {
  opacity: 0.9;
}

.loading-spinner {
  text-align: center;
  padding: 4rem;
  font-size: 1.25rem;
  color: #718096;
}

.error-message {
  text-align: center;
  padding: 3rem;
  background: #fed7d7;
  border-radius: 12px;
  color: #742a2a;
}

.error-message h2 {
  margin-bottom: 1rem;
}

.error-message button {
  margin-top: 1rem;
  padding: 0.75rem 2rem;
  background: #742a2a;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.no-systems {
  text-align: center;
  padding: 3rem;
  background: #edf2f7;
  border-radius: 12px;
}

.dashboard-footer {
  text-align: center;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
  color: #718096;
  font-size: 0.9rem;
}

.dashboard-footer p {
  margin: 0.25rem 0;
}


// =============================================================================
// ENVIRONMENT VARIABLES
// File: .env
// =============================================================================

VITE_SUBSCRIPTION_API_URL=http://localhost:8091/api/subscriptions


// =============================================================================
// USAGE IN APP
// File: src/App.jsx (example routing)
// =============================================================================

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Other routes */}
      </Routes>
    </Router>
  );
}

export default App;
