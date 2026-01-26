import React, { createContext, useState, useContext, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, query, where } from "firebase/firestore";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('vss_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        // Admin Login
        if (username === 'Admin' && password === 'Admin123') {
            const userData = { username, role: 'admin' };
            setUser(userData);
            localStorage.setItem('vss_user', JSON.stringify(userData));
            return { success: true, role: 'admin' };
        }

        // Customer Login - Query Firestore
        try {
            const q = query(
                collection(db, "customers"),
                where("username", "==", username),
                where("password", "==", password)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const customerData = querySnapshot.docs[0].data();
                const customerId = querySnapshot.docs[0].id;

                // Fetch vehicles for this customer
                const vQuery = query(collection(db, "vehicles"), where("customerId", "==", customerId));
                const vSnapshot = await getDocs(vQuery);
                const vehicles = vSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                const userData = {
                    username: customerData['Full Name'],
                    role: 'customer',
                    id: customerId,
                    vehicles: vehicles
                };
                setUser(userData);
                localStorage.setItem('vss_user', JSON.stringify(userData));
                return { success: true, role: 'customer', id: customerId };
            } else {
                return { success: false, message: 'Invalid username or password' };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Firebase connection failed' };
        }
    };

    const serviceCenterLogin = async (username, password) => {
        try {
            const q = query(
                collection(db, "serviceCenters"),
                where("username", "==", username),
                where("password", "==", password)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const centerData = querySnapshot.docs[0].data();
                const centerId = querySnapshot.docs[0].id;

                const userData = {
                    username: centerData['Name of Service Station / Shop'],
                    role: 'service-center',
                    id: centerId
                };
                setUser(userData);
                localStorage.setItem('vss_user', JSON.stringify(userData));
                return { success: true, role: 'service-center' };
            } else {
                return { success: false, message: 'Invalid credentials' };
            }
        } catch (error) {
            console.error('Service Center Login error:', error);
            return { success: false, message: 'Firebase connection failed' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('vss_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, serviceCenterLogin, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
