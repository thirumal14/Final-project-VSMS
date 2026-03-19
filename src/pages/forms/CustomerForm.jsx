import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveCustomer, API_URL } from '../../utils/storage';
import { ArrowLeft, Home } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const CustomerForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        nic: '',
        phone: '',
        tin: '',
        address: '',
        vehicleName: '',
        model: '',
        vehicleNumber: '',
        frameNumber: '',
        engineNumber: '',
        manufactureYear: '',
        registeredYear: '',
        dob: ''
    });
    const [loading, setLoading] = useState(false);
    const [lookupLoading, setLookupLoading] = useState(false);
    const [error, setError] = useState('');
    const [isExistingCustomer, setIsExistingCustomer] = useState(false);

    // Auto-lookup effect for NIC
    useEffect(() => {
        const lookupCustomer = async () => {
            const cleanNic = formData.nic.trim();
            if (cleanNic.length >= 8) {
                setLookupLoading(true);
                try {
                    const response = await fetch(`${API_URL}/customers/by-nic/${cleanNic}`);

                    if (response.ok) {
                        const data = await response.json();

                        let formattedDob = data['Date of Birth'] || data.dob || '';
                        if (formattedDob && formattedDob.includes('-')) {
                            // Assume YYYY-MM-DD
                        } else if (formattedDob.length === 8) {
                            const dd = formattedDob.substring(0, 2);
                            const mm = formattedDob.substring(2, 4);
                            const yyyy = formattedDob.substring(4, 8);
                            formattedDob = `${yyyy}-${mm}-${dd}`;
                        }

                        setFormData(prev => ({
                            ...prev,
                            name: data['Full Name'] || data.full_name || data.fullName || '',
                            phone: data['Telephone Number'] || data.telephone_number || data.phone || '',
                            tin: data['TIN Number'] || data.tin_number || data.tinNumber || '',
                            address: data['Address'] || data.address || '',
                            dob: formattedDob
                        }));
                        setIsExistingCustomer(true);
                        setError('');
                    } else {
                        setIsExistingCustomer(false);
                    }
                } catch (err) {
                    console.error('Lookup error:', err);
                } finally {
                    setLookupLoading(false);
                }
            } else {
                setIsExistingCustomer(false);
            }
        };

        const timer = setTimeout(() => {
            lookupCustomer();
        }, 500);

        return () => clearTimeout(timer);
    }, [formData.nic]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const validateNIC = (nic) => {
        if (nic.length < 8 || nic.length > 12) return false;
        if (nic.length === 8 && !nic.toLowerCase().endsWith('v')) return false;
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!validateNIC(formData.nic)) {
            setError('NIC must be 8-12 characters. If 8 chars, must end with "V".');
            return;
        }

        setLoading(true);
        try {
            const firstLetter = formData.name.charAt(0).toUpperCase();
            const [yyyy, mm, dd] = formData.dob.split('-');
            const formattedDob = `${dd}${mm}${yyyy}`;

            const credentialData = {
                ...formData,
                username: formData.nic,
                password: `${firstLetter}${formattedDob}`
            };

            await saveCustomer(credentialData);
            navigate('/view/customers');
        } catch (err) {
            console.error('Save error:', err);
            setError(err.message || 'Failed to save customer.');
        } finally {
            setLoading(false);
        }
    };

    const inputBgColor = isExistingCustomer ? '#F0FDFA' : 'white';
    const inputBorder = isExistingCustomer ? '1px solid #5EEAD4' : '1px solid #CBD5E1';

    return (
        <AdminLayout>
            <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate(-1)} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ArrowLeft size={18} /> Back
                </button>
                <button onClick={() => navigate('/')} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Home size={18} /> Main Menu
                </button>
                <h2 style={{ margin: 0 }}>Customer Registration</h2>
            </div>

            <div className="card">
                {error && <div className="form-error" style={{ marginBottom: '1rem' }}>{error}</div>}
                {isExistingCustomer && (
                    <div style={{ padding: '0.75rem', backgroundColor: '#F0FDFA', color: '#0D9488', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', border: '1px solid #5EEAD4' }}>
                        ✨ Found existing customer details. Personal fields auto-populated.
                    </div>
                )}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">NIC Number {lookupLoading && <span style={{ fontSize: '0.8rem', color: 'var(--primary-color)' }}>(Checking...)</span>}</label>
                        <input
                            name="nic"
                            className="form-input"
                            value={formData.nic}
                            onChange={handleChange}
                            required
                            placeholder="8-12 chars (e.g., 1234567V)"
                            style={{ fontWeight: 600 }}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input name="name" className="form-input" value={formData.name} onChange={handleChange} required style={{ backgroundColor: inputBgColor, border: inputBorder }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Date of Birth</label>
                        <input name="dob" className="form-input" type="date" value={formData.dob} onChange={handleChange} required style={{ backgroundColor: inputBgColor, border: inputBorder }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Telephone Number</label>
                        <input name="phone" className="form-input" value={formData.phone} onChange={handleChange} required type="tel" style={{ backgroundColor: inputBgColor, border: inputBorder }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">TIN Number</label>
                        <input name="tin" className="form-input" value={formData.tin} onChange={handleChange} required style={{ backgroundColor: inputBgColor, border: inputBorder }} />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Address</label>
                        <textarea name="address" className="form-input" value={formData.address} onChange={handleChange} required rows="3" style={{ backgroundColor: inputBgColor, border: inputBorder }} />
                    </div>

                    <div style={{ padding: '1.5rem', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.5rem', marginTop: '1rem' }}>
                        <h4 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>Vehicle Details</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Vehicle Name (Make)</label>
                                <input name="vehicleName" className="form-input" value={formData.vehicleName} onChange={handleChange} required placeholder="e.g. Toyota" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Model</label>
                                <input name="model" className="form-input" value={formData.model} onChange={handleChange} required placeholder="e.g. Corolla" />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Vehicle Number (Plate)</label>
                            <input name="vehicleNumber" className="form-input" value={formData.vehicleNumber} onChange={handleChange} required placeholder="WP CAB-1234" />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Frame Number</label>
                                <input name="frameNumber" className="form-input" value={formData.frameNumber} onChange={handleChange} required placeholder="FRAME123" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Engine Number</label>
                                <input name="engineNumber" className="form-input" value={formData.engineNumber} onChange={handleChange} required placeholder="ENG456" />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Manufacture Year</label>
                                <input type="number" name="manufactureYear" className="form-input" value={formData.manufactureYear} onChange={handleChange} placeholder="YYYY" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Registered Year</label>
                                <input type="number" name="registeredYear" className="form-input" value={formData.registeredYear} onChange={handleChange} placeholder="YYYY" />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
                        {loading ? 'Saving...' : (isExistingCustomer ? 'Add Vehicle to Fleet' : 'Register New Customer')}
                    </button>
                </form>
            </div>
            </div>
        </AdminLayout>
    );
};

export default CustomerForm;
