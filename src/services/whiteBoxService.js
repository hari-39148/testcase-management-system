const API_URL = 'http://localhost:5005/api/whitebox';

export const getSuiteDetails = async (suiteId) => {
    try {
        const response = await fetch(`${API_URL}/suite/details/${suiteId}`);
        if (!response.ok) {
            if (response.status === 404) return null;
            throw new Error(`Error fetching suite details: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch Suite Details:', error);
        return null;
    }
};

export const getWhiteBoxTestCases = async (suiteId) => {
    try {
        const response = await fetch(`${API_URL}/suite/${suiteId}`);
        if (!response.ok) {
            throw new Error(`Error fetching white box tests: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch White Box test cases:', error);
        throw error;
    }
};

export const getAllWhiteBoxTestCases = async () => {
    try {
        const response = await fetch(`${API_URL}/`);
        if (!response.ok) {
            throw new Error(`Error fetching all white box tests: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch all White Box test cases:', error);
        throw error;
    }
};

export const createWhiteBoxTestCase = async (data) => {
    const response = await fetch(`${API_URL}/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        throw new Error(`Error creating test case: ${response.statusText}`);
    }
    return await response.json();
};

export const executeWhiteBoxTest = async (id, userId) => {
    try {
        const response = await fetch(`${API_URL}/execute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id, userId })
        });

        if (!response.ok) {
            throw new Error(`Error executing white box test: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to execute White Box test:', error);
        throw error;
    }
};

export const executeCompilerTest = async (id, userId) => {
    try {
        const response = await fetch(`${API_URL}/compiler/execute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, userId })
        });

        if (!response.ok) {
            throw new Error(`Error executing compiler test: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to execute compiler test:', error);
        throw error;
    }
};
