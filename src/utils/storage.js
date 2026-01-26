import { db } from '../firebase/config';
import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    deleteDoc,
    updateDoc,
    setDoc,
    orderBy
} from "firebase/firestore";

export const API_URL = ''; // No longer used but kept to avoid breaking imports elsewhere

export const getCustomers = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, "customers"));
        const customers = [];

        for (const customerDoc of querySnapshot.docs) {
            const customerData = customerDoc.data();
            const id = customerDoc.id;

            // Get vehicle count for this customer
            const vQuery = query(collection(db, "vehicles"), where("customerId", "==", id));
            const vSnapshot = await getDocs(vQuery);

            customers.push({
                id,
                ...customerData,
                vehicleCount: vSnapshot.size
            });
        }
        return customers;
    } catch (error) {
        console.error('Error fetching customers:', error);
        return [];
    }
};

export const deleteCustomer = async (customerId) => {
    try {
        await deleteDoc(doc(db, "customers", customerId));
        return true;
    } catch (error) {
        console.error('Error deleting customer:', error);
        throw error;
    }
};

export const saveCustomer = async (customer) => {
    try {
        // Generate a numeric ID like the previous server did, or just use Firestore ID
        // For compatibility with previous code looking for customor_id
        const customor_id = Math.floor(Math.random() * 1000000).toString();

        const customerData = {
            customor_id,
            'Full Name': customer.name,
            'NIC Number': customer.nic,
            'Date of Birth': customer.dob,
            'Telephone Number': customer.phone,
            'TIN Number': customer.tin,
            'Address': customer.address,
            username: customer.username,
            password: customer.password,
            role: 'customer',
            createdAt: new Date().toISOString()
        };

        // Use customor_id as document ID
        await setDoc(doc(db, "customers", customor_id), customerData);

        // Add first vehicle
        await addVehicle({
            customerId: customor_id,
            vehicleName: customer.vehicleName,
            model: customer.model,
            vehicleNumber: customer.vehicleNumber,
            frameNumber: customer.frameNumber,
            engineNumber: customer.engineNumber
        });

        return true;
    } catch (error) {
        console.error('Error saving customer:', error);
        throw error;
    }
};

export const getServiceCenters = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, "serviceCenters"));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error fetching service centers:', error);
        return [];
    }
};

export const saveServiceCenter = async (center) => {
    try {
        const username = center.brNumber;
        const password = center.centerName.toLowerCase().replace(/\s+/g, '') + '123';

        const centerData = {
            'Name of Service Station / Shop': center.centerName,
            'Owner Name': center.ownerName,
            'Business Registration (BR) Number': center.brNumber,
            'Owner TIN Number': center.tin || null,
            'This business is a Partnership': center.isPartnership ? 1 : 0,
            username,
            password,
            role: 'service-center'
        };

        await addDoc(collection(db, "serviceCenters"), centerData);
        return true;
    } catch (error) {
        console.error('Error saving service center:', error);
        throw error;
    }
};

export const getJobs = async () => {
    try {
        const q = query(collection(db, "jobs"), orderBy("date", "desc"));
        const querySnapshot = await getDocs(q);

        const jobs = [];
        for (const jobDoc of querySnapshot.docs) {
            const data = jobDoc.data();

            // Resolve names (simulating the SQL JOIN)
            const customerDoc = await getDoc(doc(db, "customers", data.customerId));
            const centerSnapshot = await getDocs(query(collection(db, "serviceCenters"), where("id", "==", data.centerId)));
            // Note: serviceCenters use auto IDs, so we might need to handle this differently if centerId is not document ID

            // For simplicity in this migration, let's assume centerId IS the document ID
            const centerDoc = await getDoc(doc(db, "serviceCenters", data.centerId));
            const vehicleDoc = await getDoc(doc(db, "vehicles", data.vehicleId));

            jobs.push({
                id: jobDoc.id,
                ...data,
                customerName: customerDoc.exists() ? customerDoc.data()['Full Name'] : 'Unknown',
                centerName: centerDoc.exists() ? centerDoc.data()['Name of Service Station / Shop'] : 'Unknown',
                vehicleNumber: vehicleDoc.exists() ? vehicleDoc.data().plateNumber : 'Unknown'
            });
        }
        return jobs;
    } catch (error) {
        console.error('Error fetching jobs:', error);
        return [];
    }
};

export const saveJob = async (job) => {
    try {
        await addDoc(collection(db, "jobs"), {
            ...job,
            amount: Number(job.amount || 0),
            createdAt: new Date().toISOString()
        });
        return true;
    } catch (error) {
        console.error('Error saving job:', error);
        throw error;
    }
};

export const deleteJob = async (jobId) => {
    try {
        await deleteDoc(doc(db, "jobs", jobId));
        return true;
    } catch (error) {
        console.error('Error deleting job:', error);
        throw error;
    }
};

export const addVehicle = async (vehicleData) => {
    try {
        const docRef = await addDoc(collection(db, "vehicles"), {
            customerId: vehicleData.customerId,
            make: vehicleData.vehicleName,
            model: vehicleData.model,
            plateNumber: vehicleData.vehicleNumber,
            frameNumber: vehicleData.frameNumber,
            engineNumber: vehicleData.engineNumber,
            createdAt: new Date().toISOString()
        });
        return { id: docRef.id };
    } catch (error) {
        console.error('Error adding vehicle:', error);
        throw error;
    }
};

export const clearData = () => {
    // Legacy local storage clear
    localStorage.removeItem('vss_customers');
    localStorage.removeItem('vss_service_centers');
    localStorage.removeItem('vss_jobs');
};
