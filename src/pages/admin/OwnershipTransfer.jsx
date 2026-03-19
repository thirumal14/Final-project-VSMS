
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, transferVehicle, saveCustomer } from '../../utils/storage';
import AdminLayout from '../../components/AdminLayout';

const OwnershipTransfer = () => {
    const navigate = useNavigate();
    // Vehicle Search State
    const [searchPlate, setSearchPlate] = useState('');
    const [vehicle, setVehicle] = useState(null);
    const [loading, setLoading] = useState(false);

    // Transfer Mode State
    const [transferMode, setTransferMode] = useState('existing'); // 'existing' or 'new'

    // Existing Customer Logic
    const [customerSearchTerm, setCustomerSearchTerm] = useState('');
    const [foundCustomers, setFoundCustomers] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    // New Customer Logic
    const [newCustomerForm, setNewCustomerForm] = useState({
        name: '', nic: '', phone: '', address: '', dob: '', tin: ''
    });

    // General State
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null); // Object with details if success

    // Search Vehicle
    const handleSearchVehicle = async (e) => {
        e.preventDefault();
        setError('');
        setVehicle(null);
        setLoading(true);
        setSuccess(null);
        setSelectedCustomer(null);

        try {
            const response = await fetch(`${API_URL}/vehicles/plate/${searchPlate.trim()}`);
            if (response.ok) {
                const data = await response.json();
                setVehicle(data);
            } else {
                setError('Vehicle not found with this plate number.');
            }
        } catch (err) {
            setError('Error searching for vehicle.');
        } finally {
            setLoading(false);
        }
    };

    // Search Existing Customer
    const handleSearchCustomer = async () => {
        if (!customerSearchTerm.trim()) return;
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/customers`); // Fetch all then filter client-side for simplicity
            if (response.ok) {
                const allCustomers = await response.json();
                const term = customerSearchTerm.toLowerCase();
                const results = allCustomers.filter(c =>
                    (c.nicNumber && c.nicNumber.toLowerCase().includes(term)) ||
                    (c.fullName && c.fullName.toLowerCase().includes(term))
                ).slice(0, 5); // Limit to 5
                setFoundCustomers(results);
                if (results.length === 0) setError('No customers found matching that criteria.');
                else setError('');
            }
        } catch (err) {
            setError('Failed to search customers.');
        } finally {
            setLoading(false);
        }
    };

    // Handle Transfer (Existing)
    const handleTransferExisting = async () => {
        if (!selectedCustomer) {
            setError('Please select a customer first.');
            return;
        }
        if (selectedCustomer._id === vehicle.customerId?._id) {
            setError('New owner cannot be the same as the current owner.');
            return;
        }

        try {
            setLoading(true);
            await transferVehicle(vehicle._id, selectedCustomer._id, notes);
            setSuccess({ type: 'transfer', customerName: selectedCustomer.fullName });
            setVehicle(null);
            setSearchPlate('');
        } catch (err) {
            setError(err.message || 'Transfer failed.');
        } finally {
            setLoading(false);
        }
    };

    // Handle Register & Transfer (New)
    const handleRegisterAndTransfer = async (e) => {
        e.preventDefault();
        setError('');

        // Basic Validation
        if (!newCustomerForm.name || !newCustomerForm.nic || !newCustomerForm.phone) {
            setError('Please fill in all required fields.');
            return;
        }

        try {
            setLoading(true);

            // Auto-generate credentials
            const username = newCustomerForm.nic;
            const password = 'User@123'; // Default pattern

            const customerData = {
                ...newCustomerForm,
                username,
                password
            };

            // 1. Create Customer (without vehicle)
            const savedCustomer = await saveCustomer(customerData);

            // 2. Transfer Vehicle
            await transferVehicle(vehicle._id, savedCustomer._id, notes || 'Initial setup via Transfer');

            setSuccess({
                type: 'register',
                customerName: savedCustomer.fullName,
                username,
                password
            });

            // Reset
            setVehicle(null);
            setSearchPlate('');
            setNewCustomerForm({ name: '', nic: '', phone: '', address: '', dob: '', tin: '' });

        } catch (err) {
            console.error(err);
            setError(err.message || 'Registration and Transfer failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="animate-fade-in">
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate('/')} className="btn btn-outline">← Back to Dashboard</button>
                    <h2>Ownership Transfer</h2>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* 1. Search Vehicle Section */}
                <div style={{ marginBottom: '2rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1rem', color: '#64748B' }}>Step 1: Locate Vehicle</h3>
                    <form onSubmit={handleSearchVehicle} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Enter Vehicle Plate Number (e.g., CBO 7387)"
                            value={searchPlate}
                            onChange={(e) => setSearchPlate(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </form>
                </div>

                {error && <div className="form-error" style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#fee2e2', borderRadius: '8px' }}>{error}</div>}

                {/* Success Message */}
                {success && (
                    <div style={{ marginBottom: '2rem', padding: '1.5rem', backgroundColor: '#dcfce7', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                        <h3 style={{ color: '#166534', marginBottom: '0.5rem' }}>✅ Transfer Successful!</h3>
                        <p style={{ color: '#15803d' }}>
                            Vehicle has been successfully transferred to <strong>{success.customerName}</strong>.
                        </p>
                        {success.type === 'register' && (
                            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'white', borderRadius: '6px', border: '1px dashed #166534' }}>
                                <h4 style={{ color: '#166534', marginBottom: '0.5rem' }}>🆕 New Customer Credentials:</h4>
                                <p><strong>Username:</strong> {success.username}</p>
                                <p><strong>Password:</strong> {success.password}</p>
                                <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.5rem' }}>Please share these details with the customer securely.</p>
                            </div>
                        )}
                        <button onClick={() => setSuccess(null)} className="btn btn-outline" style={{ marginTop: '1rem' }}>Start New Transfer</button>
                    </div>
                )}

                {/* 2. Transfer Process (Only if vehicle loaded) */}
                {vehicle && !success && (
                    <div className="animate-fade-in">
                        {/* Vehicle Info */}
                        <div style={{ padding: '1.5rem', backgroundColor: '#F8FAFC', borderRadius: '8px', marginBottom: '2rem', border: '1px solid #E2E8F0' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1fr) 2fr', gap: '0.5rem' }}>
                                <span style={{ color: '#64748B' }}>Vehicle:</span>
                                <strong>{vehicle.make} {vehicle.model} ({vehicle.manufactureYear})</strong>

                                <span style={{ color: '#64748B' }}>Plate No:</span>
                                <strong>{vehicle.plateNumber}</strong>

                                <span style={{ color: '#64748B' }}>Current Owner:</span>
                                <strong>{vehicle.customerId?.fullName || 'Unknown'}</strong>

                                <span style={{ color: '#64748B' }}>NIC:</span>
                                <span>{vehicle.customerId?.nicNumber || '-'}</span>
                            </div>
                        </div>

                        <h3 style={{ marginBottom: '1rem', color: '#64748B' }}>Step 2: select New Owner</h3>

                        {/* Tabs */}
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                            <button
                                className={`btn ${transferMode === 'existing' ? 'btn-primary' : 'btn-outline'}`}
                                onClick={() => setTransferMode('existing')}
                                style={{ flex: 1 }}
                            >
                                Existing Customer
                            </button>
                            <button
                                className={`btn ${transferMode === 'new' ? 'btn-primary' : 'btn-outline'}`}
                                onClick={() => setTransferMode('new')}
                                style={{ flex: 1 }}
                            >
                                Register New Customer
                            </button>
                        </div>

                        {/* Existing Customer Flow */}
                        {transferMode === 'existing' && (
                            <div className="animate-fade-in" style={{ padding: '1.5rem', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                                <label className="form-label">Find Customer (By Name or NIC)</label>
                                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                                    <input
                                        className="form-input"
                                        value={customerSearchTerm}
                                        onChange={(e) => setCustomerSearchTerm(e.target.value)}
                                        placeholder="Type name or NIC..."
                                    />
                                    <button onClick={handleSearchCustomer} className="btn btn-secondary">Find</button>
                                </div>

                                {foundCustomers.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                        {foundCustomers.map(c => (
                                            <div
                                                key={c._id}
                                                onClick={() => setSelectedCustomer(c)}
                                                style={{
                                                    padding: '1rem',
                                                    border: selectedCustomer?._id === c._id ? '2px solid var(--primary-color)' : '1px solid #E2E8F0',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    backgroundColor: selectedCustomer?._id === c._id ? '#F0F9FF' : 'white'
                                                }}
                                            >
                                                <div style={{ fontWeight: 'bold' }}>{c.fullName}</div>
                                                <div style={{ fontSize: '0.9rem', color: '#64748B' }}>NIC: {c.nicNumber} | Phone: {c.telephoneNumber || c.phone}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <label className="form-label">Transfer Notes</label>
                                <textarea className="form-input" rows="2" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ marginBottom: '1rem' }} />

                                <button
                                    onClick={handleTransferExisting}
                                    className="btn btn-primary"
                                    style={{ width: '100%' }}
                                    disabled={!selectedCustomer}
                                >
                                    Confirm Transfer to {selectedCustomer?.fullName || 'Selected Customer'}
                                </button>
                            </div>
                        )}

                        {/* New Customer Flow */}
                        {transferMode === 'new' && (
                            <form onSubmit={handleRegisterAndTransfer} className="animate-fade-in" style={{ padding: '1.5rem', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Full Name *</label>
                                        <input className="form-input" value={newCustomerForm.name} onChange={e => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">NIC Number *</label>
                                        <input className="form-input" value={newCustomerForm.nic} onChange={e => setNewCustomerForm({ ...newCustomerForm, nic: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone *</label>
                                        <input className="form-input" value={newCustomerForm.phone} onChange={e => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Date of Birth</label>
                                        <input type="date" className="form-input" value={newCustomerForm.dob} onChange={e => setNewCustomerForm({ ...newCustomerForm, dob: e.target.value })} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Address</label>
                                    <textarea className="form-input" rows="2" value={newCustomerForm.address} onChange={e => setNewCustomerForm({ ...newCustomerForm, address: e.target.value })} />
                                </div>

                                <div style={{ backgroundColor: '#F1F5F9', padding: '1rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                                    <strong> Credentials will be auto-generated:</strong><br />
                                    Username: [NIC Number]<br />
                                    Password: User@123
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                    Create Customer & Transfer Vehicle
                                </button>
                            </form>
                        )}

                        {/* History Table */}
                        {vehicle.ownershipHistory && vehicle.ownershipHistory.length > 0 && (
                            <div style={{ marginTop: '3rem' }}>
                                <h3 style={{ marginBottom: '1rem', color: '#64748B' }}>Ownership History</h3>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '2px solid #E2E8F0' }}>
                                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date</th>
                                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Owner</th>
                                            <th style={{ padding: '0.75rem', textAlign: 'left' }}>Notes</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {vehicle.ownershipHistory.map((history, index) => (
                                            <tr key={index} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                                <td style={{ padding: '0.75rem' }}>{new Date(history.transferDate).toLocaleDateString()}</td>
                                                <td style={{ padding: '0.75rem' }}>{history.customerId?.fullName || 'Unknown'}</td>
                                                <td style={{ padding: '0.75rem' }}>{history.notes || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
            </div>
        </AdminLayout>
    );
};

export default OwnershipTransfer;
