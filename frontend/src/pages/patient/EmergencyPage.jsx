import React from 'react'
import PatientLayout from '../../layouts/PatientLayout'
import {Link} from 'react-router-dom'
export default function EmergencyPage(){
    return <PatientLayout>
        <section className="rounded-[36px] border border-red-200 bg-white p-10 max-w-3xl space-y-6">
            <p className="text-red-700 uppercase font-bold">Emergency assistance · Demo only</p>
            <h1 className="text-4xl font-black">This demo cannot send help</h1>
            <p>No nurse, ambulance or emergency contact is connected. For a real emergency, contact local emergency services directly.</p>
            <Link className="block text-blue-700 underline" to="/patient/portal">Back to demo</Link>
        </section>
    </PatientLayout>
}
