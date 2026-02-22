import axios from 'axios';

const API_URL = 'http://localhost:5005/api/automation';

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };
};

export const runAutomation = async (data) => {
    const response = await axios.post(`${API_URL}/run`, data, getHeaders());
    return response.data;
};

export const getAutomationResults = async () => {
    const response = await axios.get(`${API_URL}/results`, getHeaders());
    return response.data;
};

export const getAutomationSummary = async () => {
    const response = await axios.get(`${API_URL}/summary`, getHeaders());
    return response.data;
};
