import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { API_URL, getJobsByCenter } from '../../utils/storage';

const ServiceCenterDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // State for Search
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [history, setHistory] = useState([]);
    const [vehicleInfo, setVehicleInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [showHistory, setShowHistory] = useState(false);

    // State for Stats
    const [stats, setStats] = useState({
        today: 0,
        month: 0,
        year: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            if (user?.id) {
                try {
                    const jobs = await getJobsByCenter(user.id);

                    // Helper to get local YYYY-MM-DD string
                    const toLocalISOString = (date) => {
                        const offset = date.getTimezoneOffset() * 60000;
                        return new Date(date - offset).toISOString().split('T')[0];
                    };

                    const todayStr = new Date().toISOString().split('T')[0]; // Current UTC date string, usually sufficient if job dates are YYYY-MM-DD
                    const now = new Date();
                    const currentMonth = now.getMonth();
                    const currentYear = now.getFullYear();

                    let todayCount = 0;
                    let monthCount = 0;
                    let yearCount = 0;

                    jobs.forEach(job => {
                        // Assuming job.date is YYYY-MM-DD string from input[type=date]
                        const jobDateStr = job.date;
                        const jobDateObj = new Date(job.date);

                        // Compare strings for exact date match (ignoring time/timezone shifts)
                        if (jobDateStr === todayStr) todayCount++;

                        // For month/year, use the object but be careful of timezone rolling back a day
                        // Best to parse the string parts directly for YYYY-MM-DD format
                        const [y, m, d] = jobDateStr.split('-').map(Number);
                        // m is 1-indexed in date string

                        if (y === currentYear && (m - 1) === currentMonth) monthCount++;
                        if (y === currentYear) yearCount++;
                    });

                    setStats({
                        today: todayCount,
                        month: monthCount,
                        year: yearCount
                    });
                } catch (err) {
                    console.error("Failed to fetch jobs for stats", err);
                }
            }
        };
        fetchStats();
    }, [user?.id]);

    const handleSearch = async (e) => {
        e.preventDefault();
        const plate = vehicleNumber.trim();
        if (!plate) return;

        setLoading(true);
        setError('');
        setHasSearched(true);
        setHistory([]);
        setVehicleInfo(null);
        setShowHistory(false);

        try {
            const response = await fetch(`${API_URL}/jobs/vehicle-plate/${plate}`);
            if (response.ok) {
                const logs = await response.json();
                setHistory(logs);
            } else {
                setError('Failed to fetch vehicle history. Please try again.');
            }

            // Fetch Vehicle Info
            const vResponse = await fetch(`${API_URL}/vehicles/plate/${plate}`);
            if (vResponse.ok) {
                const vData = await vResponse.json();
                setVehicleInfo(vData);
                setError('');
            } else {
                setVehicleInfo(null);
                setError('Vehicle not found. Please check the plate number.');
            }
        } catch (err) {
            console.error('Search error:', err);
            setError('Error connecting to the server.');
        } finally {
            setLoading(false);
        }

    };



    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ color: '#1E293B', marginBottom: '0.5rem' }}>Dashboard Overview</h2>
                    <p style={{ color: '#64748B' }}>Welcome back, {user?.username}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => navigate('/register/job')} className="btn btn-primary">+ Record New Job</button>
                    {/* Logout is handled by the main layout, but if user wants it explicit here: */}
                </div>
            </div>

            <div style={{ padding: '0 0 2rem 0' }}>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                    <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📅</div>
                        <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary-color)' }}>{stats.today}</div>
                        <div style={{ color: '#64748B', fontWeight: '600' }}>Jobs Today</div>
                    </div>
                    <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📆</div>
                        <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary-color)' }}>{stats.month}</div>
                        <div style={{ color: '#64748B', fontWeight: '600' }}>Jobs This Month</div>
                    </div>
                    <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📈</div>
                        <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary-color)' }}>{stats.year}</div>
                        <div style={{ color: '#64748B', fontWeight: '600' }}>Jobs This Year</div>
                    </div>
                </div>

                {/* Search Section */}
                <div className="card" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Search Vehicle Information</h3>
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
                    <div className="card animate-fade-in" style={{ marginTop: '2rem' }}>
                        {/* Vehicle Info Section */}
                        {vehicleInfo && (
                            <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Vehicle Information</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.95rem' }}>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Customer:</span> {vehicleInfo.customerId?.fullName || 'N/A'}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Phone:</span> {vehicleInfo.customerId?.phone || 'N/A'}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Address:</span> {vehicleInfo.customerId?.address || 'N/A'}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Make:</span> {vehicleInfo.make}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Model:</span> {vehicleInfo.model}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Plate:</span> {vehicleInfo.plateNumber}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Engine No:</span> {vehicleInfo.engineNumber}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Frame No:</span> {vehicleInfo.frameNumber}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Manufactured:</span> {vehicleInfo.manufactureYear || 'N/A'}</div>
                                    <div><span style={{ fontWeight: 600, color: '#64748B' }}>Registered:</span> {vehicleInfo.registeredYear || 'N/A'}</div>
                                </div>

                                <div style={{ marginTop: '1.5rem' }}>
                                    <button
                                        onClick={() => setShowHistory(!showHistory)}
                                        className="btn btn-primary"
                                    >
                                        {showHistory ? 'Hide History' : 'View History'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {showHistory && (
                            <div className="animate-fade-in">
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
                                                            {job.centerId?.name || 'Unknown'}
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
                )}
            </div>
        </div>
    );
};

export default ServiceCenterDashboard;
