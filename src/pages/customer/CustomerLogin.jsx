import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const CustomerLogin = () => {
    const [nic, setNic] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        document.body.classList.add('customer-portal-bg');
        return () => {
            document.body.classList.remove('customer-portal-bg');
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const result = await login(nic, password);
            if (result.success && result.role === 'customer') {
                navigate('/customer/dashboard');
            } else if (result.success && result.role === 'admin') {
                setError('This is the customer login area. Please use the administrative portal.');
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('An unexpected error occurred');
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <div className="card animate-fade-in customer-card-gradient" style={{ width: '100%', maxWidth: '400px', border: '1px solid rgba(255, 255, 255, 0.4)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 className="customer-text-gradient" style={{ fontSize: '1.875rem', marginBottom: '0.5rem' }}>Customer Portal</h2>
                    <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Access your vehicle history securely</p>
                </div>

                {error && (
                    <div className="form-error" style={{ marginBottom: '1.5rem', padding: '0.75rem', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">NIC Number (Username)</label>
                        <input
                            type="text"
                            className="form-input"
                            value={nic}
                            onChange={(e) => setNic(e.target.value)}
                            placeholder="Enter your NIC"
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
                            placeholder="Your secret password"
                            required
                        />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                            Hint: First letter of your name (Uppercase) + Date of Birth (DDMMYYYY).
                        </p>
                    </div>
                    <button type="submit" className="btn btn-primary customer-btn-gradient" style={{ width: '100%', marginTop: '1rem' }}>
                        Access Dashboard
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '1.5rem' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Are you an Admin?</p>
                    <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 600, marginTop: '0.5rem' }}>
                        Go to Admin Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomerLogin;
