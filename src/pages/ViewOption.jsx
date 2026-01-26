import React from 'react';
import { useNavigate } from 'react-router-dom';

const ViewOption = () => {
    const navigate = useNavigate();

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate(-1)} className="btn btn-outline">← Back</button>
                <button onClick={() => navigate('/dashboard')} className="btn btn-outline">🏠 Main Menu</button>
                <h2>View Details</h2>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '2rem'
            }}>
                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/view/customers')}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Customers</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>View List of Registered Customers</p>
                </div>

                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/view/service-centers')}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏢</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Service Centers</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>View List of Service Centers</p>
                </div>
            </div>
        </div>
    );
};

export default ViewOption;
