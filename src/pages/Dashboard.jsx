import React from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="animate-fade-in">
            <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>A centralized Vehicle Management System for Admin</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '2rem',
                marginTop: '1rem'
            }}>
                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/register')}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📝</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Register</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Create new accounts for Customers and Service Centers</p>
                </div>

                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/view')}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👁️</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>View Details</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Browse and manage registered Customers and Service Centers</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
