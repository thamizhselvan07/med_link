const {randomUUID}=require('node:crypto')
const {check,measurements,analyzePatientRisk}=require('./ai/riskModel')
const now=()=>new Date().toISOString()
const day=t=>new Date(+new Date(t)+19800000).toISOString().slice(0,10)
const doctors=[
 ['D1','Dr. Priya Sharma','Cardiology'],['D2','Dr. Arjun Mehta','General Medicine'],
 ['D3','Dr. Sanjay Kumar','Pulmonology'],['D4','Dr. Kavya Reddy','Emergency Medicine'],
 ['D6','Dr. Anjali Desai','Dermatology']
].map(([id,name,department])=>({id,name,department,max_patients:8}))
function field(value,max=120){
  check(typeof value==='string' && value.trim() && value.length<=max,'Check text fields')
  return value.trim()
}
function assess(p,input){
  const v=measurements(input)
  if(Object.keys(v).length) p.vitals=[{...v,recorded_at:now()},...p.vitals].slice(0,15)
  for(const key of ['bp_systolic','bp_diastolic','temperature','heart_rate','spo2']) delete p[key]
  const report=analyzePatientRisk({...v,symptoms:p.symptoms})
  Object.assign(p,v,report,{ai_analysis:report,ai_analysis_json:JSON.stringify(report)})
}
function patient(input,id='VT-'+randomUUID().slice(0,12)){
  const symptoms=[input.symptoms,input.transcribed_text,...(Array.isArray(input.selected_symptoms)?input.selected_symptoms:[]),
    input.symptom_chest_pain===true?'chest pain':'',input.symptom_breathing_difficulty===true?'breathing difficulty':'']
  const age=Number(input.age)
  check(input.age!==''&&input.age!=null&&Number.isInteger(age)&&age>=0&&age<=125,'Check age')
  const p={name:field(input.name,70),gender:field(input.gender||'Unspecified',30),age,
    symptoms:field([...new Set(symptoms.filter(Boolean))].join(', '),1200),patient_id:id,id,db_id:id,
    notes:[],vitals:[],status:'waiting',created_at:now(),booking_status:'Unassigned'}
  assess(p,input)
  return p
}
function seed(){
  const patients=['Asha Demo','Kiran Demo','Maya Demo','Ravi Demo','Nila Demo','Arun Demo'].map((name,i)=>
    patient({name,age:24+i*6,gender:i%2?'Male':'Female',symptoms:['Routine visit','Cough','Headache','Fever','Follow-up','Chest pain'][i],
      bp_systolic:[120,125,85,162,117,110][i],bp_diastolic:75,heart_rate:[72,80,130,115,75,81][i],
      spo2:[98,96,85,92,99,98][i],temperature:[37,37,38,39,37,37][i]},'P00'+(i+1)))
  const appointments=['pending','booked','completed'].map((status,i)=>({
    appointment_id:'APT'+i,patient_id:['P002','P001','P003'][i],doctor_id:'D1',branch:'Main Branch',status,
    slot_time:new Date(Date.parse(day(now())+'T10:00:00+05:30')+[24,25,-24][i]*3600000).toISOString(),created_at:now()
  }))
  return {patients,appointments,notifications:[],audit:[],reports:[{id:1,patient_id:'P001',doctor_id:'D1',type:'Demo intake',date:day(now()),status:'Available'}]}
}
function queue(db){
  const rank={red:3,review:2,yellow:1,green:0}
  return db.patients.filter(p=>p.status!=='discharged').sort((a,b)=>rank[b.triage_category]-rank[a.triage_category]||
    b.priority_score-a.priority_score||a.created_at.localeCompare(b.created_at))
}
module.exports={seed,patient,assess,queue,doctors,day,now,field}
