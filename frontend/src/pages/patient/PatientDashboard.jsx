import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
    Activity, Heart, Thermometer, Droplets,
    ArrowRight, ShieldCheck, Stethoscope,
    Calendar, Brain, ShieldAlert, ChevronRight,
    TrendingUp, AlertTriangle, User, Info,
    Bell, CheckCircle, Pill
} from 'lucide-react';
import PatientLayout from '../../layouts/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

const PatientDashboard = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [patientData, setPatientData] = useState(null);
    const [aiReport, setAiReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPatientData = async () => {
            try {
                // In demo, we fetch all patients and find the one matching the current user's name
                // or just take the first one if it's a generic patient login
                {
                    const detailRes = await axios.get('/patients/me');
                    const data = detailRes.data;
                    setPatientData(data);
                    if (data.ai_analysis_json) {
                        try {
                            setAiReport(JSON.parse(data.ai_analysis_json));
                        } catch (e) {
                            console.error("Failed to parse AI report", e);
                        }
                    }
                }
            } catch (err) {
                console.error("Error fetching patient data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPatientData();
    }, [user]);

    if (loading) return (
        <PatientLayout>
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        </PatientLayout>
    );

    if(!patientData) return <PatientLayout>Patient record unavailable. Please retry.</PatientLayout>
    const latestVitals = patientData?.vitals?.[0] || {};
    const riskLevel = aiReport?.risk_level || patientData?.risk_level || '—';

    const vitalsCards = [
        { label: t('blood_pressure'), value: latestVitals.bp_systolic ? `${latestVitals.bp_systolic}/${latestVitals.bp_diastolic}` : '—', unit: 'mmHg', icon: Droplets, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: t('heart_rate'), value: latestVitals.heart_rate || '—', unit: 'BPM', icon: Heart, color: 'text-red-600', bg: 'bg-red-50' },
        { label: t('oxygen'), value: latestVitals.spo2 || '—', unit: '%', icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: t('temperature'), value: latestVitals.temperature || '—', unit: '°C', icon: Thermometer, color: 'text-amber-600', bg: 'bg-amber-50' },
    ];

    return (
        <PatientLayout>
            <div className="space-y-8 animate-slide-up font-sans">
                {/* AI Insights Bar */}
                {aiReport && (
                    <div className="bg-slate-900 text-white p-6 rounded-[35px] flex flex-col md:flex-row items-center gap-6 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Brain size={120} />
                        </div>
                        <div className="bg-blue-600/20 p-4 rounded-2xl text-blue-400 shrink-0 border border-blue-600/30">
                            <Brain size={24} />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">{t('medicare_ai')} Assistant</p>
                            <p className="text-sm font-bold opacity-90 leading-relaxed italic md:max-w-3xl">
                                "{aiReport.ai_summary}"
                            </p>
                        </div>
                        <Link to="/patient/portal/ai-risk" className="relative z-10 ml-auto bg-white text-slate-900 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-all whitespace-nowrap">
                            {t('view_full_data')}
                        </Link>
                    </div>
                )}

                {/* Top Welcome Card */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">{t('welcome_hospital')}, {user?.username}</h1>
                        <p className="text-slate-500 font-medium mt-1">Hospital ID: #VT-{patientData?.id?.toString().padStart(4, '0') || '0021'}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="text-right px-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('token')}</p>
                            <p className="text-lg font-black text-blue-600">#{patientData?.id || '21'}</p>
                        </div>
                        <div className="h-10 w-px bg-slate-100"></div>
                        <div className="px-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('next')} Checkup</p>
                            <p className="text-sm font-bold text-slate-900">{new Date(patientData?.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>

                {/* Health Summary Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Hero Stats Card */}
                    <div className="lg:col-span-8 bg-white p-10 rounded-[50px] border border-slate-100 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] -mr-10 -mt-10">
                            <Activity size={300} strokeWidth={1} />
                        </div>

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-10">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t('todayHealth') || t('vitals')}</h3>
                                    <p className="text-slate-400 text-sm font-bold">{t('risk_calc')}</p>
                                </div>
                                <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg ${riskLevel.toLowerCase() === 'critical' || riskLevel.toLowerCase() === 'emergency' ? 'bg-red-600 text-white shadow-red-100' :
                                    riskLevel.toLowerCase() === 'high' ? 'bg-orange-500 text-white shadow-orange-100' :
                                        ['medium','review'].includes(riskLevel.toLowerCase()) ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                            'bg-emerald-600 text-white shadow-emerald-100'
                                    }`}>
                                    {t('risk_level')}: {t(riskLevel.toLowerCase()) || riskLevel}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                {vitalsCards.map((stat, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                                            <stat.icon size={24} />
                                        </div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{stat.label}</p>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-2xl font-black text-slate-900">{stat.value}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">{stat.unit}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-12 p-6 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                                        <Stethoscope size={28} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('assigned_consultant')}</p>
                                        <p className="text-lg font-black text-slate-900">{patientData?.doctor_assigned || 'Pending'}</p>
                                        <p className="text-sm font-bold text-blue-600 uppercase tracking-tight">{t(patientData?.department?.toLowerCase()) || patientData?.department || 'General Medicine'}</p>
                                    </div>
                                </div>
                                <Link to="/patient/portal/health" className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all flex items-center gap-2">
                                    {t('history')} <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Quick Panel */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-blue-600 rounded-[40px] p-8 text-white shadow-2xl shadow-blue-200 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-125 transition-transform">
                                <ShieldCheck size={100} />
                            </div>
                            <h4 className="text-lg font-black mb-6 flex items-center gap-2 relative z-10">
                                <ShieldCheck size={20} /> {t('protected_ai')}
                            </h4>
                            <div className="space-y-4 relative z-10">
                                <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                                    <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1">{t('clinical_status')}</p>
                                    <p className="font-black">{'Staff review required'}</p>
                                </div>
                                <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                                    <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1">{t('ai_insight')}</p>
                                    <p className="font-bold text-sm italic">"{aiReport?.doctor_alert || 'Awaiting review'}"</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm">
                            <h4 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                                <Calendar size={20} className="text-blue-600" /> {t('appointments')}
                            </h4>
                            <Link className="block text-blue-700 underline" to="/patient/portal/appointments">View visit times and status</Link>
                            <Link className="block text-blue-700 underline mt-4" to="/patient/portal/doctors">Request an appointment</Link>
                        </div>
                    </div>
                </div>
            </div>
        </PatientLayout>
    );
};

export default PatientDashboard;
