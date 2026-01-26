import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getServiceCenters, saveJob, API_URL } from '../../utils/storage';

const JobForm = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [vehicles, setVehicles] = useState([]);
    const [centers, setCenters] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        customerId: '',
        vehicleId: '',
        centerId: user?.role === 'service-center' ? user.id : '',
        jobDescription: '',
        amount: '',
        date: new Date().toLocaleDateString('en-CA')
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const vehicleResponse = await fetch(`${API_URL}/vehicles`);
                const vehicleData = await vehicleResponse.json();
                setVehicles(vehicleData);

                const centerData = await getServiceCenters();
                setCenters(centerData);
            } catch (err) {
                console.error('Error fetching data:', err);
            }
        };
        fetchData();
    }, []);

    const filteredVehicles = vehicles.filter(v =>
        (v.plateNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.ownerName || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'vehicleId') {
            const selectedV = vehicles.find(v => v.id.toString() === value);
            setFormData({
                ...formData,
                vehicleId: value,
                customerId: selectedV ? selectedV.customerId : ''
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.vehicleId || !formData.centerId) {
            setError('Please select both a vehicle and a service center.');
            return;
        }

        setLoading(true);
        try {
            await saveJob(formData);
            if (user?.role === 'service-center') {
                navigate('/service-center/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError('Failed to record job.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate(-1)} className="btn btn-outline">← Back</button>
                <button onClick={() => navigate(user?.role === 'service-center' ? '/service-center/dashboard' : '/dashboard')} className="btn btn-outline">🏠 Main Menu</button>
                <h2>Record Service Job</h2>
            </div>

            <div className="card">
                {error && <div className="form-error" style={{ marginBottom: '1rem' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Search Vehicle (Plate No or Owner Name)</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="🔍 Type plate number or name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ marginBottom: '0.5rem' }}
                        />
                        <label className="form-label">Select Vehicle</label>
                        <select name="vehicleId" className="form-input" value={formData.vehicleId} onChange={handleChange} required>
                            <option value="">-- {filteredVehicles.length} vehicles found --</option>
                            {filteredVehicles.map(v => (
                                <option key={v.id} value={v.id}>
                                    {v.plateNumber} ({v.ownerName}) - {v.make} {v.model}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Select Service Center</label>
                        <select
                            name="centerId"
                            className="form-input"
                            value={formData.centerId}
                            onChange={handleChange}
                            required
                            disabled={user?.role === 'service-center'}
                        >
                            <option value="">-- Select Center --</option>
                            {centers.map(c => (
                                <option key={c.id} value={c.id}>{c['Name of Service Station / Shop'] || c.centerName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Service Date</label>
                        <input type="date" name="date" className="form-input" value={formData.date} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Job Description</label>
                        <textarea name="jobDescription" className="form-input" value={formData.jobDescription} onChange={handleChange} required rows="4" placeholder="Describe the work done..." />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Invoice Amount (LKR)</label>
                        <input
                            type="number"
                            name="amount"
                            className="form-input"
                            value={formData.amount}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Saving...' : 'Record Job'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default JobForm;
