import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';

const CustomerDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [vehicles, setVehicles] = useState(user?.vehicles || []);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [success, setSuccess] = useState('');
    const [selectedJob, setSelectedJob] = useState(null);
    const [showModal, setShowModal] = useState(false);



    useEffect(() => {
        if (vehicles.length > 0 && !selectedVehicle) {
            setSelectedVehicle(vehicles[0]);
        }
    }, [vehicles]);

    useEffect(() => {
        const fetchVehicleHistory = async () => {
            // ... existing fetch logic ...
            if (selectedVehicle?._id || selectedVehicle?.id) {
                const vId = selectedVehicle._id || selectedVehicle.id;
                try {
                    const response = await fetch(`${API_URL}/jobs/vehicle/${vId}`);
                    if (response.ok) {
                        const history = await response.json();
                        setJobs(history);
                    } else {
                        console.error('Error fetching history:', response.statusText);
                    }
                } catch (err) {
                    console.error('Error fetching history:', err);
                }
            }
        };
        fetchVehicleHistory();
    }, [selectedVehicle]);

    const handleViewJob = (job) => {
        setSelectedJob(job);
        setShowModal(true);
    };

    if (!user) return <div>Access Denied</div>;

    return (
        <div className="animate-fade-in">
            {/* Hero Section - Dark Background */}
            <div className="customer-hero-section" style={{ color: 'white' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'inherit', marginBottom: '0.5rem' }}>Welcome, {user.username}!</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)' }}>Manage your vehicle fleet and service history</p>
                </div>

                {success && <div style={{ padding: '1rem', backgroundColor: '#ECFDF5', color: '#047857', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', border: '1px solid #A7F3D0' }}>{success}</div>}

                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', color: 'inherit' }}>Your Vehicles</h3>
                    <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                        {vehicles.map(v => (
                            <button
                                key={v.id}
                                onClick={() => setSelectedVehicle(v)}
                                className={selectedVehicle?.id === v.id ? 'btn btn-primary' : 'btn btn-outline'}
                                style={{
                                    borderRadius: 'var(--radius-sm)',
                                    borderColor: selectedVehicle?.id === v.id ? 'transparent' : 'rgba(255,255,255,0.3)',
                                    color: selectedVehicle?.id === v.id ? 'white' : 'rgba(255,255,255,0.7)'
                                }}
                            >
                                {v.plateNumber}
                            </button>
                        ))}
                    </div>
                </div>

                {selectedVehicle && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        <div className="card" style={{ backgroundColor: '#1E293B', borderColor: '#334155', color: 'white' }}>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', color: 'inherit', borderBottom: '1px solid #334155', paddingBottom: '0.75rem' }}>Vehicle Information</h4>
                            <div style={infoGrid}>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Make:</span> <span>{selectedVehicle.make}</span>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Model:</span> <span>{selectedVehicle.model}</span>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Plate:</span> <span style={{ fontWeight: 700, color: '#38BDF8' }}>{selectedVehicle.plateNumber}</span>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Frame:</span> <span style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{selectedVehicle.frameNumber}</span>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Engine:</span> <span style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{selectedVehicle.engineNumber}</span>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Manufactured:</span> <span>{selectedVehicle.manufactureYear || 'N/A'}</span>
                                <span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Registered:</span> <span>{selectedVehicle.registeredYear || 'N/A'}</span>
                            </div>
                        </div>

                        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', alignItems: 'center', backgroundColor: '#1E293B', borderColor: '#334155', color: 'white' }}>
                            <div style={{ fontSize: '3.5rem', fontWeight: 800, color: '#38BDF8', lineHeight: 1 }}>{jobs.length}</div>
                            <div style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500, marginTop: '0.5rem' }}>Service Records</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Content Section - Light Background */}
            {selectedVehicle && (
                <div className="customer-content-section" style={{ color: '#1E293B' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', color: '#1E293B' }}>Service History: {selectedVehicle.plateNumber}</h3>
                    <div className="card" style={{ padding: '0', overflow: 'hidden', backgroundColor: 'white', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>

                        {jobs.length === 0 ? (
                            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📋</div>
                                <p>No service history recorded for this vehicle yet.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead style={{ backgroundColor: '#F8FAFC' }}>
                                        <tr>
                                            <th style={{ ...thStyle, color: '#64748B', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>Date</th>
                                            <th style={{ ...thStyle, color: '#64748B', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>Service Center</th>
                                            <th style={{ ...thStyle, color: '#64748B', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>Job Description</th>
                                            <th style={{ ...thStyle, color: '#64748B', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>Amount</th>
                                            <th style={{ ...thStyle, color: '#64748B', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs.map((job, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                                <td style={{ ...tdStyle, whiteSpace: 'nowrap', color: '#1E293B', borderBottom: '1px solid #E2E8F0' }}>
                                                    {job.date ? new Date(job.date).toLocaleDateString() : 'N/A'}
                                                </td>
                                                <td style={{ ...tdStyle, fontWeight: 600, color: '#1E293B', borderBottom: '1px solid #E2E8F0' }}>{job.centerId?.name || 'Unknown'}</td>
                                                <td style={{ ...tdStyle, color: '#1E293B', borderBottom: '1px solid #E2E8F0' }}>{job.jobDescription}</td>
                                                <td style={{ ...tdStyle, fontWeight: 600, color: '#0369A1', borderBottom: '1px solid #E2E8F0' }}>
                                                    LKR {Number(job.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td style={{ ...tdStyle, borderBottom: '1px solid #E2E8F0' }}>
                                                    <button
                                                        onClick={() => handleViewJob(job)}
                                                        className="btn btn-outline"
                                                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem', borderColor: '#CBD5E1', color: '#64748B' }}
                                                    >
                                                        View Detail
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* Invoice Modal */}
            {showModal && selectedJob && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="card animate-fade-in" style={{
                        width: '90%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto',
                        position: 'relative', backgroundColor: 'white', color: 'var(--text-primary)'
                    }}>
                        <button
                            onClick={() => setShowModal(false)}
                            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                        >
                            ×
                        </button>

                        <h2 style={{ textAlign: 'center', borderBottom: '2px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.5rem' }}>Service Invoice Detail</h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                            <div>
                                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Vehicle Information</h4>
                                <div style={{ fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <div><strong>Plate No:</strong> {selectedJob.vehicleId?.plateNumber || selectedVehicle.plateNumber}</div>
                                    <div><strong>Make:</strong> {selectedJob.vehicleId?.make || selectedVehicle.make}</div>
                                    <div><strong>Model:</strong> {selectedJob.vehicleId?.model || selectedVehicle.model}</div>
                                    <div><strong>Frame No:</strong> {selectedJob.vehicleId?.frameNumber || selectedVehicle.frameNumber}</div>
                                    <div><strong>Engine No:</strong> {selectedJob.vehicleId?.engineNumber || selectedVehicle.engineNumber}</div>
                                </div>
                            </div>
                            <div>
                                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Customer & Service Info</h4>
                                <div style={{ fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <div><strong>Owner Name:</strong> {selectedJob.customerId?.fullName || user.username}</div>
                                    <div><strong>Date:</strong> {new Date(selectedJob.date).toLocaleDateString()}</div>
                                    <div><strong>Service Center:</strong> {selectedJob.centerId?.name || 'Unknown'}</div>
                                    <div><strong>Job ID:</strong> {selectedJob._id.slice(-6).toUpperCase()}</div>
                                </div>
                            </div>
                        </div>

                        {/* Parts Section */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ backgroundColor: '#F1F5F9', padding: '0.5rem', borderRadius: '4px' }}>Parts / Materials</h4>
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                                        <th style={{ padding: '0.5rem' }}>Item</th>
                                        <th style={{ padding: '0.5rem' }}>Qty</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'right' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedJob.parts && selectedJob.parts.length > 0 ? (
                                        selectedJob.parts.map((part, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                <td style={{ padding: '0.5rem' }}>
                                                    <div style={{ fontWeight: 500 }}>{part.partNumber}</div>
                                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{part.description}</div>
                                                </td>
                                                <td style={{ padding: '0.5rem' }}>{part.qty}</td>
                                                <td style={{ padding: '0.5rem', textAlign: 'right' }}>{Number(part.amount).toFixed(2)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="3" style={{ padding: '0.5rem', textAlign: 'center', color: '#888' }}>No parts recorded</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Labor Section */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ backgroundColor: '#F1F5F9', padding: '0.5rem', borderRadius: '4px' }}>Labor / Work Done</h4>
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                                        <th style={{ padding: '0.5rem' }}>Description</th>
                                        <th style={{ padding: '0.5rem', textAlign: 'right' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedJob.labors && selectedJob.labors.length > 0 ? (
                                        selectedJob.labors.map((labor, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                <td style={{ padding: '0.5rem' }}>{labor.description}</td>
                                                <td style={{ padding: '0.5rem', textAlign: 'right' }}>{Number(labor.amount).toFixed(2)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="2" style={{ padding: '0.5rem', textAlign: 'center', color: '#888' }}>No labor recorded</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ marginTop: '2rem', borderTop: '2px solid #E2E8F0', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                Total Cost: <span style={{ color: '#1E3A8A' }}>LKR {Number(selectedJob.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <button onClick={() => setShowModal(false)} className="btn btn-primary">Close</button>
                        </div>
                    </div>
                </div>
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
