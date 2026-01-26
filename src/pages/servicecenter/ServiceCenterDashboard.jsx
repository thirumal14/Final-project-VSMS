import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../utils/storage';

const ServiceCenterDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!vehicleNumber.trim()) return;

        setLoading(true);
        setError('');
        setHasSearched(true);
        try {
            const response = await fetch(`${API_URL}/vehicle-history/${encodeURIComponent(vehicleNumber.trim())}`);
            if (!response.ok) throw new Error('Failed to fetch vehicle history');
            const data = await response.json();
            setHistory(data);
        } catch (err) {
            setError('Error searching for vehicle. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2>Centralized Vehicle Management system for Service and Repair Centers</h2>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => navigate('/register/job')} className="btn btn-primary">+ Record New Job</button>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '2rem', padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Search Vehicle History</h3>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Enter Vehicle Number (e.g. CBO 7387)"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value)}
                        style={{ flex: 1, fontSize: '1.1rem' }}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '0 2rem' }} disabled={loading}>
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </form>
            </div>

            {hasSearched && (
                <div className="card animate-fade-in">
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                        History for: <span style={{ color: 'var(--primary-color)' }}>{vehicleNumber.toUpperCase()}</span>
                    </h3>

                    {error && <div className="form-error">{error}</div>}

                    {history.length === 0 && !loading && !error ? (
                        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                            No service history found for this vehicle.
                        </p>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #f1f5f9' }}>
                                        <th style={{ padding: '1rem' }}>Date</th>
                                        <th style={{ padding: '1rem' }}>Service Station</th>
                                        <th style={{ padding: '1rem' }}>Work Done / Job Description</th>
                                        <th style={{ padding: '1rem' }}>Invoice Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.map((job, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid #f8fafc' }}>
                                            <td style={{ padding: '1rem', whiteSpace: 'nowrap' }}>
                                                {job.date ? new Date(job.date).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td style={{ padding: '1rem', fontWeight: 600 }}>
                                                {job.stationName}
                                            </td>
                                            <td style={{ padding: '1rem', color: '#475569' }}>
                                                {job.jobDescription}
                                            </td>
                                            <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--primary-color)' }}>
                                                LKR {Number(job.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ServiceCenterDashboard;
