import React, {useEffect, useState} from 'react'
import axios from 'axios'
import {Link} from 'react-router-dom'
import PatientLayout from '../../layouts/PatientLayout'

const views = {
    health: ['Recorded measurements', '/patients/me'],
    history: ['Visit history', '/appointments'],
    reports: ['Reports', '/patients/reports'],
    risk: ['Queue assessment', '/patients/me']
}
export default function RecordPage({view}) {
    const [title,url] = views[view]
    const [data,setData] = useState(null)
    const [error,setError] = useState(false)
    useEffect(()=>{
        const controller=new AbortController()
        axios.get(url,{signal:controller.signal}).then(r=>setData(r.data))
            .catch(e=>{if(!axios.isCancel(e))setError(true)})
        return ()=>controller.abort()
    },[url])
    const rows = data?.reports || data?.appointments || data?.vitals || []
    return <PatientLayout>
        <section className="space-y-6 max-w-5xl mx-auto pb-16">
            <div className="rounded-[36px] bg-slate-900 p-9 text-white">
                <Link to="/patient/portal" className="text-blue-200 font-bold">← Patient portal</Link>
                <h1 className="text-4xl font-black mt-5">{title}</h1>
                <p className="mt-3 text-slate-300">Synthetic records · Asha Demo · P001</p>
            </div>
            {error ? <p role="alert">Records unavailable. Please reload.</p> : !data ? <p>Loading records…</p> :
            view==='risk' ? <article className="bg-white border rounded-3xl p-8 space-y-4">
                <p className="text-blue-700 font-bold">Rule-based simulation</p>
                <h2 className="text-3xl font-black">{data.risk_level} · {data.priority_score == null ? 'Unscored' : data.priority_score+'/100'}</h2>
                <p>{data.ai_summary}</p>
                <p>These labels only demonstrate queue sorting. No diagnosis, treatment or admission decision is provided.</p>
                <Link className="block text-blue-700 underline" to="/patient/portal/health">Review measurements</Link>
            </article> : rows.length===0 ? <p>No records yet.</p> :
            rows.map((r,i)=><article key={r.id||r.appointment_id||i} className="rounded-3xl p-8 bg-white border shadow-sm">
                <h2 className="font-black text-xl mb-3">{r.type||r.doctor_name||'Vitals'}</h2>
                <p>{r.date || new Date(r.slot_time||r.recorded_at).toLocaleString()}</p>
                {r.status && <p className="text-blue-700 capitalize font-bold">{r.status}</p>}
                {view==='health' && <dl className="mt-5 grid sm:grid-cols-4 gap-4">
                    {[['Blood pressure',(r.bp_systolic??'—')+'/'+(r.bp_diastolic??'—')],['Pulse (bpm)',r.heart_rate],['SpO₂ (%)',r.spo2],['Temperature (°C)',r.temperature]].map(([name,value])=>
                    <div key={name} className="bg-slate-50 p-5 rounded-2xl"><dt>{name}</dt><dd className="text-2xl font-bold">{value??'—'}</dd></div>)}
                </dl>}
                {view==='reports' && <a className="block mt-4 underline" download="demo-report.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(r,null,2))}>Download summary</a>}
            </article>)}
        </section>
    </PatientLayout>
}
