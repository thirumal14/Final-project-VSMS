import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../utils/storage';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        serviceCenters: 0,
        customers: 0,
        vehicles: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [centersRes, customersRes, vehiclesRes] = await Promise.all([
                    fetch(`${API_URL}/service-centers`),
                    fetch(`${API_URL}/customers`),
                    fetch(`${API_URL}/vehicles`)
                ]);

                const centers = centersRes.ok ? await centersRes.json() : [];
                const customers = customersRes.ok ? await customersRes.json() : [];
                const vehicles = vehiclesRes.ok ? await vehiclesRes.json() : [];

                setStats({
                    serviceCenters: Array.isArray(centers) ? centers.length : 0,
                    customers: Array.isArray(customers) ? customers.length : 0,
                    vehicles: Array.isArray(vehicles) ? vehicles.length : 0
                });
            } catch (error) {
                console.error("Failed to fetch dashboard stats:", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="animate-fade-in">
            <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>A centralized Vehicle Management System for Admin</h2>

            {/* Stats Overview */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem',
                marginBottom: '3rem'
            }}>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🏢</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                        {stats.serviceCenters}
                    </div>
                    <div style={{ color: '#64748B' }}>Service Centers</div>
                </div>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👥</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                        {stats.customers}
                    </div>
                    <div style={{ color: '#64748B' }}>Customers</div>
                </div>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🚗</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                        {stats.vehicles}
                    </div>
                    <div style={{ color: '#64748B' }}>Registered Vehicles</div>
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '2rem',
                marginTop: '1rem'
            }}>
                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/register')}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📝</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Register</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Create new accounts for Customers and Service Centers</p>
                </div>

                <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/view')}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👁️</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>View Details</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Browse and manage registered Customers and Service Centers</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
