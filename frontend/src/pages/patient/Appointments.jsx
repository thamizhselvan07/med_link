import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Calendar, Clock, User, Stethoscope,
    MoreVertical, Plus, Search, Filter,
    ChevronRight, CheckCircle, AlertCircle
} from 'lucide-react';
import PatientLayout from '../../layouts/PatientLayout';
import { StatusBadge, ModernTable, PrimaryButton } from '../../components/common/UIComponents';
import { useAuth } from '../../contexts/AuthContext';

const Appointments = () => {
    const { user } = useAuth();
    const [search,setSearch]=useState('')
    const [sort,setSort]=useState('Date (Newest)')
    const [failed,setFailed]=useState(false)
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                // Using P001 as requested
                const res = await axios.get('/appointments');
                if (res.data.success) {
                    const mapped = res.data.appointments.map(a => ({
                        time: Date.parse(a.slot_time), doctor: a.doctor_name,
                        dept: a.doctor_dept || 'General',
                        type: 'Consultation',
                        last_visit: 'New',
                        next_visit: new Date(a.slot_time).toLocaleString(),
                        status: a.status.charAt(0).toUpperCase() + a.status.slice(1)
                    }));

                    setAppointments(mapped);
                }
            } catch (err) {
                setFailed(true);
            } finally {
                setLoading(false);
            }
        };
        fetchAppointments();
    }, []);

    if(loading||failed) return <PatientLayout>{failed?'Appointments unavailable. Please retry.':'Loading visits…'}</PatientLayout>
    const visible=appointments.filter(a=>(a.doctor+' '+a.dept).toLowerCase().includes(search.toLowerCase()))
        .sort((a,b)=>sort==='Doctor Name'?a.doctor.localeCompare(b.doctor):sort==='Date (Oldest)'?a.time-b.time:b.time-a.time)
    const next=appointments.filter(a=>a.status==='Booked' && a.time>Date.now()).sort((a,b)=>a.time-b.time)[0]
    return (
        <PatientLayout>
            <div className="space-y-10 animate-slide-up">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Clinical Appointments</h1>
                        <p className="text-slate-500 font-medium">Manage your consultations and medical visits.</p>
                    </div>
                    <div className="flex gap-3">
                        <PrimaryButton icon={Plus} onClick={()=>location.assign('/patient/portal/doctors')}>Book New Appointment</PrimaryButton>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-lg transition-all cursor-pointer">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <Calendar size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Visits</p>
                            <p className="text-2xl font-black text-slate-900">{appointments.length}</p>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-lg transition-all cursor-pointer">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
                            <CheckCircle size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
                            <p className="text-2xl font-black text-slate-900">{appointments.filter(a=>a.status==='Completed').length}</p>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-lg transition-all cursor-pointer">
                        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-all">
                            <Clock size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pending</p>
                            <p className="text-2xl font-black text-slate-900">{appointments.filter(a=>a.status==='Pending').length}</p>
                        </div>
                    </div>
                    <div className="bg-blue-600 p-8 rounded-[40px] shadow-2xl shadow-blue-100 flex items-center gap-6 group cursor-pointer text-white">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center group-hover:scale-110 transition-all">
                            <AlertCircle size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1">Next Visit</p>
                            <p className="text-xl font-black">{next?.next_visit || '—'}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-[30px] border border-slate-100 flex flex-col md:flex-row items-center gap-4">
                    <div className="flex items-center gap-4 flex-1 w-full px-4 border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0">
                        <Search className="text-slate-300" size={20} />
                        <input
                            type="text"
                            value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by doctor or department..."
                            className="bg-transparent border-none outline-none font-bold text-slate-900 w-full placeholder:text-slate-300"
                        />
                    </div>
                    <div className="flex items-center gap-4 px-4 py-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By:</span>
                        <select value={sort} onChange={e=>setSort(e.target.value)} className="bg-transparent border-none outline-none font-bold text-slate-900 text-sm cursor-pointer">
                            <option>Date (Newest)</option>
                            <option>Date (Oldest)</option>
                            <option>Doctor Name</option>
                        </select>
                    </div>
                </div>

                <ModernTable
                    headers={['Assigned Doctor', 'Specialization', 'Visit Type', 'Last Checkup', 'Next Appointment', 'Status']}
                    data={visible}
                    renderRow={(apt) => (
                        <>
                            <td className="px-6 py-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 overflow-hidden shadow-inner border border-slate-100">
                                        <User size={24} />
                                    </div>
                                    <div>
                                        <p className="font-black text-slate-900">{apt.doctor}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Consultant Physician</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-6 text-sm font-black text-blue-600 uppercase tracking-tight">{apt.dept}</td>
                            <td className="px-6 py-6 font-bold text-slate-600">{apt.type}</td>
                            <td className="px-6 py-6 text-slate-400 font-medium text-xs font-mono">{apt.last_visit}</td>
                            <td className="px-6 py-6 text-slate-900 font-black text-xs font-mono">{apt.next_visit}</td>
                            <td className="px-6 py-6">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${apt.status === 'Confirmed' || apt.status === 'Booked' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                        apt.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                            'bg-blue-50 text-blue-600 border-blue-100'
                                    }`}>
                                    {apt.status}
                                </span>
                            </td>
                        </>
                    )}
                />

                <div className="p-10 bg-blue-50 rounded-[50px] border border-blue-100 flex flex-col items-center text-center space-y-6">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-blue-600 shadow-xl shadow-blue-100/50">
                        <Stethoscope size={40} />
                    </div>
                    <div className="max-w-md">
                        <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Need to see a specialist?</h3>
                        <p className="text-slate-500 font-medium">Browse the demo roster and select a time to request an appointment.</p>
                    </div>
                    <button onClick={()=>location.assign('/patient/portal/doctors')} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-200">
                        Browse doctors
                    </button>
                </div>
            </div>
        </PatientLayout>
    );
};

export default Appointments;
