import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomers, getJobs, getServiceCenters, addVehicle } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";

const CustomerDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [vehicles, setVehicles] = useState(user?.vehicles || []);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [success, setSuccess] = useState('');

    useEffect(() => {
        document.body.classList.add('customer-portal-bg');
        return () => {
            document.body.classList.remove('customer-portal-bg');
        };
    }, []);

    useEffect(() => {
        if (vehicles.length > 0 && !selectedVehicle) {
            setSelectedVehicle(vehicles[0]);
        }
    }, [vehicles]);

    useEffect(() => {
        const fetchVehicleHistory = async () => {
            if (selectedVehicle?.id) {
                try {
                    const q = query(
                        collection(db, "jobs"),
                        where("vehicleId", "==", selectedVehicle.id),
                        orderBy("date", "desc")
                    );
                    const querySnapshot = await getDocs(q);
                    const history = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    setJobs(history);
                } catch (err) {
                    console.error('Error fetching history:', err);
                }
            }
        };
        fetchVehicleHistory();
    }, [selectedVehicle]);

    if (!user) return <div>Access Denied</div>;

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <h2 className="customer-heading-main" style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>Welcome, {user.username}!</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Manage your vehicle fleet and service history</p>
                </div>
            </div>

            {success && <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', color: '#065F46', borderRadius: '8px', marginBottom: '2rem' }}>{success}</div>}

            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Your Vehicles</h3>
                <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                    {vehicles.map(v => (
                        <button
                            key={v.id}
                            onClick={() => setSelectedVehicle(v)}
                            style={{
                                padding: '1rem 2rem',
                                borderRadius: '12px',
                                border: selectedVehicle?.id === v.id ? '2px solid #1E3A8A' : '1px solid #E2E8F0',
                                backgroundColor: selectedVehicle?.id === v.id ? '#EFF6FF' : 'white',
                                color: selectedVehicle?.id === v.id ? '#1E3A8A' : 'var(--text-primary)',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {v.plateNumber}
                        </button>
                    ))}
                </div>
            </div>

            {selectedVehicle && (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                        <div className="card customer-card-gradient" style={{ borderLeft: '5px solid #1E3A8A' }}>
                            <h4 className="customer-text-gradient" style={{ fontSize: '1.25rem', marginBottom: '1.25rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Selected Vehicle Info</h4>
                            <div style={infoGrid}>
                                <span style={labelStyle}>Make:</span> <span>{selectedVehicle.make}</span>
                                <span style={labelStyle}>Model:</span> <span>{selectedVehicle.model}</span>
                                <span style={labelStyle}>Plate No:</span> <span style={{ fontWeight: 800, color: '#1E3A8A', fontSize: '1.1rem' }}>{selectedVehicle.plateNumber}</span>
                                <span style={labelStyle}>Frame No:</span> <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{selectedVehicle.frameNumber}</span>
                                <span style={labelStyle}>Engine No:</span> <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{selectedVehicle.engineNumber}</span>
                            </div>
                        </div>

                        <div className="card customer-card-gradient" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                            <div className="customer-stat-gradient" style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1 }}>{jobs.length}</div>
                            <div style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '1.1rem', marginTop: '0.5rem' }}>Service Records for this Vehicle</div>
                        </div>
                    </div>

                    <h3 className="customer-heading-main" style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Service History for {selectedVehicle.plateNumber}</h3>
                    <div className="card customer-card-gradient" style={{ padding: '0', overflow: 'hidden' }}>
                        {jobs.length === 0 ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📋</div>
                                <p>No service history recorded for this vehicle yet.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead style={{ backgroundColor: '#F8FAFC' }}>
                                        <tr>
                                            <th style={thStyle}>Date</th>
                                            <th style={thStyle}>Service Center</th>
                                            <th style={thStyle}>Job Description</th>
                                            <th style={thStyle}>Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs.map((job, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                                                    {job.date ? new Date(job.date).toLocaleDateString() : 'N/A'}
                                                </td>
                                                <td style={{ ...tdStyle, fontWeight: 600 }}>{job.stationName || job.centerName}</td>
                                                <td style={tdStyle}>{job.jobDescription}</td>
                                                <td style={{ ...tdStyle, fontWeight: 600, color: '#1E3A8A' }}>
                                                    LKR {Number(job.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

const infoGrid = {
    display: 'grid',
    gridTemplateColumns: '120px 1fr',
    gap: '0.85rem',
    fontSize: '0.95rem'
};

const labelStyle = {
    fontWeight: 600,
    color: 'var(--text-secondary)'
};

const thStyle = {
    textAlign: 'left',
    padding: '1.25rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    borderBottom: '1px solid #E2E8F0'
};

const tdStyle = {
    padding: '1.25rem 1rem',
    color: 'var(--text-primary)',
    verticalAlign: 'top',
    fontSize: '0.95rem'
};

export default CustomerDashboard;
