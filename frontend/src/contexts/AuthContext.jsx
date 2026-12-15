import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Set base URL
    axios.defaults.baseURL = `${import.meta.env.VITE_API_URL}/api`;

    useEffect(() => {
        try {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser && savedUser !== 'undefined') {
                setUser(JSON.parse(savedUser));
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            }
        } catch (error) {
            console.error("Auth initialization error", error);
            localStorage.removeItem('user'); localStorage.removeItem('token'); // Clear potentially corrupted state
        } finally {
            setLoading(false);
        }
    }, []);

    const login = async (username, password, role) => {
        try {
            const res = await axios.post('/auth/login', { username, password, role });
            if (res.data.auth) {
                const {token,auth,...userData} = res.data;
                localStorage.removeItem('doctor_id');
                localStorage.removeItem('patient_id');
                localStorage.setItem('role',userData.role);
                if(userData.doctor_id) localStorage.setItem('doctor_id',userData.doctor_id);
                if(userData.role==='patient') localStorage.setItem('patient_id',userData.id);
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(userData));
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
                setUser(userData);
                return { success: true };
            }
            return { success: false, message: res.data.message || "Login failed" };
        } catch (error) {

            const message = error.response?.data?.message || "Login failed. Please check your connection.";
            return { success: false, message };
        }
    };

    useEffect(()=>{
        const sync=e=>{ if(e.key==='token') location.replace('/login') }
        window.addEventListener('storage',sync)
        return ()=>window.removeEventListener('storage',sync)
    },[])

    const logout = () => {
        axios.post('/auth/logout',{}).catch(()=>{});
        localStorage.removeItem('activity_log');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        localStorage.removeItem('patient_id');
        localStorage.removeItem('doctor_id');
        localStorage.removeItem('admin_id');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
