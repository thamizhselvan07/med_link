import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../../contexts/PatientContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { ProgressBar, CustomCheckbox, StepTitle } from '../../components/patient/WizardUI';
import VoiceAssistant from '../../components/patient/VoiceAssistant';
import { COMMON_SYMPTOMS } from '../../data/symptoms';
import {
    User, Calendar, Smartphone, ChevronLeft, ChevronRight,
    Thermometer, Heart, Activity, Droplets, HeartPulse,
    FileUp, CheckCircle, Info, Stethoscope, ClipboardList
} from 'lucide-react';

const IntakeForm = () => {
    const { patientData, updatePatientData } = usePatient();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [symptomSearch, setSymptomSearch] = useState('');
    const totalSteps = 4;

    const nextStep = () => {
        if (currentStep===1 && (!patientData.name.trim() || patientData.age==='' || +patientData.age<0 || +patientData.age>125)) return alert('Enter a demo name and age.')
        if (currentStep===3 && !patientData.symptoms.trim() && !patientData.selected_symptoms.length) return alert('Add a symptom before submitting.')
        currentStep < totalSteps ? setCurrentStep(c => c + 1) : navigate('/patient/review')
    };
    const prevStep = () => currentStep > 1 ? setCurrentStep(c => c - 1) : navigate('/patient/start');

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        updatePatientData({ [name]: type === 'checkbox' ? checked : value });
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12 flex flex-col items-center font-sans">
            <div className="max-w-4xl w-full">
                {/* Header Info */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl text-white">
                            <Stethoscope size={24} />
                        </div>
                        <span className="font-black text-slate-900 text-xl">{t('medicare_ai')}</span>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 font-bold text-slate-500">
                        {currentStep} / {totalSteps}
                    </div>
                </div>

                <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />

                <div className="bg-white rounded-[40px] shadow-2xl shadow-blue-50 border border-slate-100 p-10 md:p-14 min-h-[600px] flex flex-col justify-between animate-in fade-in slide-in-from-right-8 duration-500">

                    <div className="flex-1">
                        {/* STEP 1: BASIC DETAILS */}
                        {currentStep === 1 && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                <StepTitle title={t('basic_info_title')} subtitle={t('basic_info_subtitle')} />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-sm font-black text-slate-400 uppercase tracking-widest pl-2">{t('full_name')}</label>
                                        <div className="relative">
                                            <User className="absolute left-5 top-5 text-slate-400" size={24} />
                                            <input aria-label="name" name="name" value={patientData.name} onChange={handleInputChange} className="w-full text-xl p-5 pl-14 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all outline-none font-bold" placeholder="e.g. John Doe" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-black text-slate-400 uppercase tracking-widest pl-2">{t('age')}</label>
                                        <input aria-label="age" name="age" type="number" value={patientData.age} onChange={handleInputChange} className="w-full text-xl p-5 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all outline-none font-bold" placeholder="30" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-black text-slate-400 uppercase tracking-widest pl-2">{t('gender')}</label>
                                        <div className="grid grid-cols-3 gap-4">
                                            {[t('male'), t('female'), t('other')].map(g => (
                                                <button key={g} onClick={() => updatePatientData({ gender: g })} className={`p-4 rounded-xl font-bold transition-all ${patientData.gender === g ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>
                                                    {g}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: VOICE SYMPTOM INPUT */}
                        {currentStep === 2 && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                <StepTitle title={t('voice_diagnosis_title')} subtitle={t('voice_diagnosis_subtitle')} />
                                <VoiceAssistant onTranscript={(txt) => updatePatientData({ symptoms: txt, transcribed_text: txt })} />
                                <div className="space-y-2 pt-4">
                                    <label className="text-sm font-black text-slate-400 uppercase tracking-widest pl-2">{t('confirm_symptoms')}</label>
                                    <textarea aria-label="symptoms" name="symptoms" value={patientData.symptoms} onChange={e=>updatePatientData({symptoms:e.target.value,transcribed_text:e.target.value})} className="w-full text-lg p-6 rounded-3xl bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all outline-none font-medium min-h-[150px]" placeholder="Summary of symptoms will appear here..." />
                                </div>
                            </div>
                        )}

                        {/* STEP 3: SYMPTOM CHECKLIST */}
                        {currentStep === 3 && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                <StepTitle title={t('symptom_checklist_title')} subtitle={t('symptom_checklist_subtitle')} />

                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        value={symptomSearch}
                                        onChange={(e) => setSymptomSearch(e.target.value)}
                                        className="w-full text-base md:text-lg p-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none font-medium"
                                        placeholder="Search symptoms (e.g. chest pain, fever, abdominal pain)..."
                                    />

                                    <div className="max-h-64 md:max-h-72 overflow-y-auto pr-1">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {COMMON_SYMPTOMS
                                                .filter(s => s.toLowerCase().includes(symptomSearch.toLowerCase()))
                                                .map(symptom => {
                                                    const key = symptom.toLowerCase().replace(/[^a-z0-9]+/g, '_');
                                                    const isSelected = patientData.selected_symptoms?.includes(symptom);

                                                    // Keep legacy booleans in sync for the core 7 symptoms used in risk model
                                                    const legacyUpdates = {};
                                                    if (symptom.toLowerCase().includes('chest pain')) legacyUpdates.symptom_chest_pain = isSelected;
                                                    if (symptom.toLowerCase() === 'fever') legacyUpdates.symptom_fever = isSelected;
                                                    if (symptom.toLowerCase().includes('shortness of breath') || symptom.toLowerCase().includes('difficulty breathing')) legacyUpdates.symptom_breathing_difficulty = isSelected;
                                                    if (symptom.toLowerCase() === 'cough') legacyUpdates.symptom_cough = isSelected;
                                                    if (symptom.toLowerCase() === 'headache') legacyUpdates.symptom_headache = isSelected;
                                                    if (symptom.toLowerCase() === 'dizziness') legacyUpdates.symptom_dizziness = isSelected;
                                                    if (symptom.toLowerCase() === 'vomiting') legacyUpdates.symptom_vomiting = isSelected;

                                                    return (
                                                        <CustomCheckbox
                                                            key={key}
                                                            label={symptom}
                                                            checked={!!isSelected}
                                                            onChange={(checked) => {
                                                                const current = patientData.selected_symptoms || [];
                                                                const next = checked
                                                                    ? [...current, symptom]
                                                                    : current.filter(s => s !== symptom);
                                                                updatePatientData({
                                                                    selected_symptoms: next,
                                                                    ...legacyUpdates,
                                                                });
                                                            }}
                                                        />
                                                    );
                                                })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 4: VITALS ENTRY */}
                        {currentStep === 4 && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                <StepTitle title={t('vital_signs_title')} subtitle={t('vital_signs_subtitle')} />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
                                        <div className="bg-red-100 p-4 rounded-2xl text-red-600"><Thermometer /></div>
                                        <div className="flex-1">
                                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">{t('temperature')} (°C)</label>
                                            <input aria-label="temperature" name="temperature" type="number" step="0.1" value={patientData.temperature} onChange={handleInputChange} className="w-full text-2xl font-black bg-transparent outline-none" placeholder="36.5" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
                                        <div className="bg-blue-100 p-4 rounded-2xl text-blue-600"><Activity /></div>
                                        <div className="flex-1">
                                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">{t('oxygen')} (%)</label>
                                            <input name="spo2" type="number" value={patientData.spo2} onChange={handleInputChange} className="w-full text-2xl font-black bg-transparent outline-none" placeholder="98" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
                                        <div className="bg-green-100 p-4 rounded-2xl text-green-600"><HeartPulse /></div>
                                        <div className="flex-1">
                                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">{t('heart_rate')} (BPM)</label>
                                            <input aria-label="heart rate" name="heart_rate" type="number" value={patientData.heart_rate} onChange={handleInputChange} className="w-full text-2xl font-black bg-transparent outline-none" placeholder="72" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
                                        <div className="bg-purple-100 p-4 rounded-2xl text-purple-600"><Droplets /></div>
                                        <div className="flex-1 flex gap-2 items-end">
                                            <div className="flex-1">
                                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">{t('blood_pressure_sys_dia')}</label>
                                                <div className="flex items-center gap-2">
                                                    <input aria-label="blood pressure systolic" name="blood_pressure_systolic" type="number" value={patientData.blood_pressure_systolic} onChange={handleInputChange} className="w-20 text-2xl font-black bg-transparent outline-none text-center" placeholder="120" />
                                                    <span className="text-2xl text-slate-300">/</span>
                                                    <input aria-label="blood pressure diastolic" name="blood_pressure_diastolic" type="number" value={patientData.blood_pressure_diastolic} onChange={handleInputChange} className="w-20 text-2xl font-black bg-transparent outline-none text-center" placeholder="80" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>

                    {/* FOOTER NAVIGATION */}
                    <div className="pt-12 flex justify-between items-center px-2">
                        <button onClick={prevStep} className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black text-xl transition-colors">
                            <ChevronLeft size={30} strokeWidth={3} /> {t('back')}
                        </button>
                        <button onClick={nextStep} className="bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-[25px] shadow-2xl shadow-slate-300 font-black text-2xl transition-all flex items-center gap-4 group active:scale-95">
                            {currentStep === totalSteps ? t('review_final') : t('next_step')} <ChevronRight size={32} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IntakeForm;
