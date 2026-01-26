const CUSTOMERS_KEY = 'vss_customers';
const SERVICE_CENTERS_KEY = 'vss_service_centers';
const JOBS_KEY = 'vss_jobs';

// Helper to simulate delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const API_URL = `http://${window.location.hostname}:5005/api`;

export const getCustomers = async () => {
    console.log('Fetching customers from:', `${API_URL}/customers`);
    try {
        const response = await fetch(`${API_URL}/customers`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('Fetched customers successfully, count:', data.length);
        return data;
    } catch (error) {
        console.error('Error fetching customers:', error);
        return [];
    }
};




export const deleteCustomer = async (customerId) => {
    try {
        const response = await fetch(`${API_URL}/customers/${customerId}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Failed to delete customer (Status: ${response.status})`);
        }
        return true;
    } catch (error) {
        console.error('Error deleting customer:', error);
        throw error;
    }
};



export const saveCustomer = async (customer) => {
    try {
        const response = await fetch(`${API_URL}/register-customer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(customer),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || errorData.sqlMessage || `Failed to register customer (Status: ${response.status})`);
        }



        const result = await response.json();

        return true;
    } catch (error) {

        console.error('Error saving customer:', error);
        throw error;
    }
};


export const getServiceCenters = async () => {
    try {
        const response = await fetch(`${API_URL}/service-centers`);
        if (!response.ok) throw new Error('Failed to fetch service centers');
        return await response.json();
    } catch (error) {
        console.error('Error fetching service centers:', error);
        return [];
    }
};

export const saveServiceCenter = async (center) => {
    try {
        const response = await fetch(`${API_URL}/register-service-center`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(center),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const msg = errorData.message || errorData.error || `Server Error (Status: ${response.status})`;
            throw new Error(msg);
        }
        return true;
    } catch (error) {
        console.error('Error saving service center:', error);
        throw error;
    }
};

export const getJobs = async () => {
    try {
        const response = await fetch(`${API_URL}/jobs`);
        if (!response.ok) throw new Error('Failed to fetch jobs');
        return await response.json();
    } catch (error) {
        console.error('Error fetching jobs:', error);
        return [];
    }
};

export const saveJob = async (job) => {
    try {
        const response = await fetch(`${API_URL}/jobs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(job),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to record job');
        }
        return true;
    } catch (error) {
        console.error('Error saving job:', error);
        throw error;
    }
};

export const deleteJob = async (jobId) => {
    try {
        const response = await fetch(`${API_URL}/jobs/${jobId}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Failed to delete job (Status: ${response.status})`);
        }
        return true;
    } catch (error) {
        console.error('Error deleting job:', error);
        throw error;
    }
};

export const addVehicle = async (vehicleData) => {
    try {
        const response = await fetch(`${API_URL}/add-vehicle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(vehicleData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to add vehicle');
        }
        return await response.json();
    } catch (error) {
        console.error('Error adding vehicle:', error);
        throw error;
    }
};

export const clearData = () => {
    localStorage.removeItem(CUSTOMERS_KEY);
    localStorage.removeItem(SERVICE_CENTERS_KEY);
    localStorage.removeItem(JOBS_KEY);
};
