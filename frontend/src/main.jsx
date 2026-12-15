import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import './portal.css'
import axios from 'axios'

const origin = import.meta.env.VITE_API_URL
axios.defaults.baseURL = origin + '/api'
const workspace = localStorage.getItem('medlink.workspace') || crypto.randomUUID()
localStorage.setItem('medlink.workspace', workspace)
axios.defaults.headers.common['X-Demo-Workspace'] = workspace
axios.interceptors.request.use(config => {
    if (config.url.startsWith('/api/')) config.url = config.url.slice(4)
    return config
})
axios.interceptors.response.use(r => r, error => {
    if (error.response?.status === 401 && localStorage.getItem('token') && !error.config.url.includes('login')) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        location.assign('/login')
    }
    return Promise.reject(error)
})

ReactDOM.createRoot(document.getElementById('root')).render(
    <>
        <App />
        <aside className="bg-slate-950 text-white text-center p-3 text-xs">MedHub+ prototype · Fictional records only · No medical advice or emergency dispatch</aside>
    </>
)
