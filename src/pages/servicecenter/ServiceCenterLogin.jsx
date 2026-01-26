import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ServiceCenterLogin = () => {
    const [brNumber, setBrNumber] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { serviceCenterLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const result = await serviceCenterLogin(brNumber, password);
            if (result.success) {
                navigate('/service-center/dashboard');
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('An unexpected error occurred');
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.875rem', color: '#166534' }}>Service Center Portal</h2>
                    <p style={{ color: '#4b5563' }}>Business Login for Service Stations</p>
                </div>

                {error && (
                    <div className="form-error" style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Business Registration (BR) Number</label>
                        <input
                            type="text"
                            className="form-input"
                            value={brNumber}
                            onChange={(e) => setBrNumber(e.target.value)}
                            placeholder="e.g. SLBR001"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Your station password"
                            required
                        />
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                            Hint: Company Name + 123 (e.g., avmmotors123)
                        </p>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', backgroundColor: '#16a34a', borderColor: '#16a34a' }}>
                        Station Login
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid #d1fae5', paddingTop: '1.5rem' }}>
                    <p style={{ fontSize: '0.875rem', color: '#4b5563' }}>Administrative questions?</p>
                    <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#16a34a', cursor: 'pointer', fontWeight: 600, marginTop: '0.5rem' }}>
                        Go to Admin Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ServiceCenterLogin;
