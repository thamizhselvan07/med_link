import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Users, Activity, Clock, AlertTriangle,
    TrendingUp, Calendar, Filter, Download, Plus,
    Search, ShieldAlert, HeartPulse, Stethoscope
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, AreaChart, Area,
    BarChart, Bar
} from 'recharts';
import GlobalLayout from '../layouts/GlobalLayout';
import { DashboardCard, StatusBadge, ModernTable, PrimaryButton } from '../components/common/UIComponents';
import { useLanguage } from '../contexts/LanguageContext';

const AdminDashboard = () => {
    const { t } = useLanguage();
    const [stats, setStats] = useState({ total: 0, red: 0, yellow: 0, green: 0, avg_score: 0 });
    const [recentPatients, setRecentPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    const [failed,setFailed]=useState(false);
    const [patients,setPatients]=useState([]);
    const patientTraffic=Array.from({length:6},(_,i)=>{
        const rows=patients.filter(p=>Math.floor(((new Date(p.created_at).getUTCHours()+5.5)%24)/4)===i);
        return {name:String(i*4).padStart(2,'0')+':00',total:rows.length,red:rows.filter(p=>p.triage_category==='red').length};
    });
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, queueRes] = await Promise.all([
                    axios.get('/patients/stats'),
                    axios.get('/patients/queue')
                ]);
                setFailed(false);setPatients(queueRes.data);setStats(statsRes.data);
                setRecentPatients(queueRes.data.slice(0, 10));
            } catch (error) {
                setFailed(true);
            } finally {
                setLoading(false);
            }
        };
        fetchData(); const timer=setInterval(fetchData,15000);return ()=>clearInterval(timer);
    }, []);

    if(loading||failed)return <GlobalLayout>{failed?'Dashboard unavailable. Retrying…':'Loading…'}</GlobalLayout>
    return (
        <GlobalLayout>
            <div className="space-y-10 font-sans">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">{t('system_oversight')}</h1>
                        <p className="text-slate-500 font-medium">{t('realtime_analytics')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="bg-white px-5 py-3 rounded-xl border border-slate-100 font-bold text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-all">
                            <Calendar size={18} /> {t('daily_overview')}
                        </button>
                        <PrimaryButton icon={Plus}>{t('add_staff')}</PrimaryButton>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <DashboardCard title={t('total_patients_today')} value={stats.total} icon={Users} />
                    <DashboardCard title={t('emergency_cases')} value={stats.red} icon={ShieldAlert} color="bg-red-50 text-red-600" />
                    <DashboardCard title={t('avg_triage_score')} value={stats.avg_score==null?'—':Math.round(stats.avg_score)} icon={Activity} color="bg-emerald-50 text-emerald-600" />
                    <DashboardCard title="Needs review" value={stats.review} icon={Clock} color="bg-amber-50 text-amber-600" />
                </div>

                {/* Analytics Section */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black text-slate-900">{t('patient_traffic_24h')}</h3>
                            <select className="bg-slate-50 border-none rounded-xl text-xs font-black uppercase py-2 px-4 outline-none">
                                <option>{t('today')}</option>
                                <option>{t('yesterday')}</option>
                            </select>
                        </div>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={patientTraffic}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700, fontSize: 12 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700, fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ stroke: '#2563eb', strokeWidth: 2 }}
                                    />
                                    <Area type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorTotal)" />
                                    <Area type="monotone" dataKey="red" stroke="#ef4444" strokeWidth={3} fillOpacity={0} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-blue-600 p-8 rounded-[40px] text-white">
                            <h4 className="font-bold mb-4">Active visits</h4>
                            <strong className="text-5xl">{patients.length}</strong>
                            {['waiting','with_nurse','with_doctor'].map(s=><p key={s} className="mt-5 flex justify-between capitalize">{s.replaceAll('_',' ')}<b>{patients.filter(p=>p.status===s).length}</b></p>)}
                            <a className="block mt-8 underline" href="/triage-queue">Open triage queue</a>
                        </div>
                    </div>
                </div>

                {/* Recent Patients Table */}
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t('live_patient_registry')}</h3>
                        <div className="flex gap-2">
                            <button className="p-3 bg-white border border-slate-100 rounded-xl text-slate-500 hover:text-blue-600 transition-all"><Search size={18} /></button>
                            <button className="p-3 bg-white border border-slate-100 rounded-xl text-slate-500 hover:text-blue-600 transition-all"><Download size={18} /></button>
                        </div>
                    </div>

                    <ModernTable
                        headers={['ID', t('patient_name'), t('clinical_status'), t('priority'), t('assigned_doctor'), t('entry_time')]}
                        data={recentPatients}
                        renderRow={(p) => (
                            <>
                                <td className="px-6 py-5 font-black text-slate-400 text-xs">#VT-{p.id.toString().padStart(4, '0')}</td>
                                <td className="px-6 py-5 font-bold text-slate-800">{p.name}</td>
                                <td className="px-6 py-5"><StatusBadge status={p.risk_level || (p.triage_category === 'red' ? 'emergency' : p.triage_category === 'yellow' ? 'waiting' : 'discharged')} /></td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 bg-slate-100 h-2 rounded-full min-w-[60px] max-w-[100px] overflow-hidden">
                                            <div className={`h-full ${p.priority_score > 70 ? 'bg-red-500' : p.priority_score > 40 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${p.priority_score}%` }}></div>
                                        </div>
                                        <span className="font-black text-slate-400 text-[10px]">{p.priority_score}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 font-bold text-slate-500 text-sm">{p.doctor || t('general_physician')}</td>
                                <td className="px-6 py-5 text-slate-400 font-medium text-xs font-mono">{new Date(p.created_at).toLocaleTimeString()}</td>
                            </>
                        )}
                    />
                </div>
            </div>
        </GlobalLayout>
    );
};

export default AdminDashboard;
