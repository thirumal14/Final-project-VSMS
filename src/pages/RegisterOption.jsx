import React from 'react';
import { useNavigate } from 'react-router-dom';

const RegisterOption = () => {
    const navigate = useNavigate();

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate(-1)} className="btn btn-outline">← Back</button>
                <button onClick={() => navigate('/dashboard')} className="btn btn-outline">🏠 Main Menu</button>
                <h2>Register New Entity</h2>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '2rem'
            }}>
                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/register/customer')}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👤</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Customer</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Register a new vehicle owner</p>
                </div>

                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/register/service-center')}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔧</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Service Center</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Register a new mechanic shop or service station</p>
                </div>
            </div>
        </div>
    );
};

export default RegisterOption;
