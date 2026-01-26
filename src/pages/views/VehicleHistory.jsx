import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCustomers, getServiceCenters, deleteJob, addVehicle } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from "firebase/firestore";

const VehicleHistory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [customer, setCustomer] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [isAddingVehicle, setIsAddingVehicle] = useState(false);
    const [newVehicle, setNewVehicle] = useState({
        vehicleName: '',
        model: '',
        vehicleNumber: '',
        frameNumber: '',
        engineNumber: ''
    });
    const [regError, setRegError] = useState('');
    const [regSuccess, setRegSuccess] = useState('');

    const isAdmin = user?.role === 'admin';
    const isOwner = user?.role === 'customer' && user.id === id;
    const canView = isAdmin || isOwner;

    useEffect(() => {
        const fetchBaseData = async () => {
            try {
                // Fetch customer info from Firestore
                const customerRef = doc(db, "customers", id);
                const customerSnap = await getDoc(customerRef);

                if (customerSnap.exists()) {
                    setCustomer(customerSnap.data());

                    // Fetch vehicles for this customer
                    const vQuery = query(collection(db, "vehicles"), where("customerId", "==", id));
                    const vSnapshot = await getDocs(vQuery);
                    const vData = vSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                    setVehicles(vData);
                    if (vData.length > 0) {
                        setSelectedVehicle(vData[0]);
                    }
                }
            } catch (err) {
                console.error('Error fetching base data:', err);
            }
        };
        fetchBaseData();
    }, [id]);

    useEffect(() => {
        const fetchHistory = async () => {
            if (selectedVehicle?.id) {
                try {
                    const q = query(
                        collection(db, "jobs"),
                        where("vehicleId", "==", selectedVehicle.id),
                        orderBy("date", "desc")
                    );
                    const querySnapshot = await getDocs(q);

                    const history = [];
                    for (const jobDoc of querySnapshot.docs) {
                        const data = jobDoc.data();

                        // We need the station name. In storage.js we resolve it, 
                        // but here we can do it simply or rely on data stored in the job document
                        // For now, let's assume 'stationName' or 'centerName' is stored in the job doc
                        history.push({
                            id: jobDoc.id,
                            ...data
                        });
                    }
                    setJobs(history);
                } catch (err) {
                    console.error('Error fetching history:', err);
                }
            }
        };
        fetchHistory();
    }, [selectedVehicle]);

    const handleDelete = async (jobId) => {
        if (window.confirm('Are you sure you want to delete this service log?')) {
            try {
                await deleteJob(jobId);
                setJobs(jobs.filter(j => j.id !== jobId));
            } catch (err) {
                alert('Failed to delete log');
            }
        }
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault();
        setRegError('');
        setRegSuccess('');
        try {
            await addVehicle({
                customerId: id,
                ...newVehicle
            });
            setRegSuccess('Vehicle registered successfully!');

            // Refresh vehicles list
            const vQuery = query(collection(db, "vehicles"), where("customerId", "==", id));
            const vSnapshot = await getDocs(vQuery);
            const vData = vSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setVehicles(vData);

            setIsAddingVehicle(false);
            setNewVehicle({
                vehicleName: '',
                model: '',
                vehicleNumber: '',
                frameNumber: '',
                engineNumber: ''
            });
        } catch (err) {
            setRegError(err.message || 'Failed to register vehicle');
        }
    };

    if (!canView) return (
        <div className="animate-fade-in" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2>Access Denied</h2>
            <p>You do not have permission to view this history.</p>
            <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Login</button>
        </div>
    );

    if (!customer) return <div className="animate-fade-in" style={{ padding: '2rem' }}><h3>Loading history...</h3></div>;

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate(-1)} className="btn btn-outline">← Back</button>
                    <button onClick={() => navigate('/dashboard')} className="btn btn-outline">🏠 Main Menu</button>
                    <h2>Management: <span style={{ color: 'var(--primary-color)' }}>{customer['Full Name']}</span></h2>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setIsAddingVehicle(!isAddingVehicle)}
                        className="btn btn-primary"
                    >
                        {isAddingVehicle ? 'Cancel' : '+ Register New Vehicle'}
                    </button>
                )}
            </div>

            {isAdmin && isAddingVehicle && (
                <div className="card animate-fade-in" style={{ marginBottom: '2rem', border: '1px solid var(--primary-color)' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Register New Vehicle for {customer['Full Name']}</h3>
                    <form onSubmit={handleAddVehicle} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Make</label>
                            <input
                                type="text" className="form-input" required
                                value={newVehicle.vehicleName}
                                onChange={e => setNewVehicle({ ...newVehicle, vehicleName: e.target.value })}
                                placeholder="e.g. Toyota"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Model</label>
                            <input
                                type="text" className="form-input" required
                                value={newVehicle.model}
                                onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })}
                                placeholder="e.g. Corolla"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Plate Number</label>
                            <input
                                type="text" className="form-input" required
                                value={newVehicle.vehicleNumber}
                                onChange={e => setNewVehicle({ ...newVehicle, vehicleNumber: e.target.value })}
                                placeholder="ABC-1234"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Frame Number</label>
                            <input
                                type="text" className="form-input" required
                                value={newVehicle.frameNumber}
                                onChange={e => setNewVehicle({ ...newVehicle, frameNumber: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Engine Number</label>
                            <input
                                type="text" className="form-input" required
                                value={newVehicle.engineNumber}
                                onChange={e => setNewVehicle({ ...newVehicle, engineNumber: e.target.value })}
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            {regError && <p style={{ color: 'red', marginBottom: '1rem' }}>{regError}</p>}
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Register Vehicle</button>
                        </div>
                    </form>
                </div>
            )}

            {regSuccess && <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', color: '#065F46', borderRadius: '8px', marginBottom: '2rem' }}>{regSuccess}</div>}

            <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ marginBottom: '1rem' }}>Select Vehicle to View History:</h4>
                <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                    {vehicles.length === 0 ? <p>No vehicles registered for this customer.</p> :
                        vehicles.map(v => (
                            <button
                                key={v.id}
                                onClick={() => setSelectedVehicle(v)}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    borderRadius: '10px',
                                    border: selectedVehicle?.id === v.id ? '2px solid var(--primary-color)' : '1px solid #E2E8F0',
                                    backgroundColor: selectedVehicle?.id === v.id ? '#EFF6FF' : 'white',
                                    color: selectedVehicle?.id === v.id ? 'var(--primary-color)' : 'var(--text-primary)',
                                    fontWeight: 600,
                                    cursor: 'pointer',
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
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div className="card">
                            <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Vehicle Information</h4>
                            <div style={infoGrid}>
                                <span style={labelStyle}>Make/Model:</span> <span>{selectedVehicle.make} {selectedVehicle.model}</span>
                                <span style={labelStyle}>Plate No:</span> <span style={{ fontWeight: 600 }}>{selectedVehicle.plateNumber}</span>
                                <span style={labelStyle}>Frame No:</span> <span style={{ fontFamily: 'monospace' }}>{selectedVehicle.frameNumber}</span>
                                <span style={labelStyle}>Engine No:</span> <span style={{ fontFamily: 'monospace' }}>{selectedVehicle.engineNumber}</span>
                            </div>
                        </div>
                    </div>

                    <h3>Service Logs ({jobs.length})</h3>
                    <div className="card" style={{ padding: '0', overflow: 'hidden', marginTop: '1rem' }}>
                        {jobs.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                No service history recorded for this vehicle.
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ backgroundColor: '#F8FAFC' }}>
                                    <tr>
                                        <th style={thStyle}>Date</th>
                                        <th style={thStyle}>Service Center</th>
                                        <th style={thStyle}>Job Description</th>
                                        <th style={thStyle}>Invoice Amount</th>
                                        {isAdmin && <th style={{ ...thStyle, textAlign: 'center' }}>Action</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {jobs.map((job, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                            <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                                                {job.date ? new Date(job.date).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td style={{ ...tdStyle, fontWeight: 600 }}>{job.stationName}</td>
                                            <td style={tdStyle}>{job.jobDescription}</td>
                                            <td style={{ ...tdStyle, fontWeight: 600, color: 'var(--primary-color)' }}>
                                                LKR {Number(job.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            {isAdmin && (
                                                <td style={{ ...tdStyle, textAlign: 'center' }}>
                                                    <button onClick={() => handleDelete(job.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }} title="Delete Log">🗑️</button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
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
    gap: '0.75rem',
    fontSize: '0.95rem'
};

const labelStyle = {
    fontWeight: 600,
    color: 'var(--text-secondary)'
};

const thStyle = {
    textAlign: 'left',
    padding: '1rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    borderBottom: '1px solid #E2E8F0'
};

const tdStyle = {
    padding: '1rem',
    color: 'var(--text-primary)',
    verticalAlign: 'top'
};

export default VehicleHistory;
