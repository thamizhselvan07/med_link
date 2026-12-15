// Educational queue simulation only. Never infer measurements or clinical advice.
function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), {status})
}
function measurements(input) {
  const fields = {
    bp_systolic: [1, 350, 'blood_pressure_systolic', 'bp_sys'],
    bp_diastolic: [1, 250, 'blood_pressure_diastolic', 'bp_dia'],
    temperature: [20, 50, 'temp'], heart_rate: [1, 350, 'hr'], spo2: [1, 100]
  }
  const result = {}
  for (const [key,[min,max,...aliases]] of Object.entries(fields)) {
    const raw = [key,...aliases].map(k=>input[k]).find(v=>v!=null && v!=='')
    if (raw===undefined) continue
    check(['string','number'].includes(typeof raw) && Number(raw)>=min && Number(raw)<=max, 'Check '+key)
    result[key]=Number(raw)
  }
  if (result.bp_diastolic && result.bp_systolic) check(result.bp_diastolic<result.bp_systolic,'Check blood pressure')
  return result
}
function analyzePatientRisk(data) {
  const v=measurements(data)
  const text=[data.symptoms,data.transcribed_text,data.selected_symptoms].join(' ')
  const flag = data.symptom_chest_pain===true || data.symptom_breathing_difficulty===true ||
    /chest pain|shortness of breath|breath(ing)? difficulty|நெஞ்சு வலி|மார்பு வலி|மூச்சு|nenju vali|moochu/i.test(text)
  const missing = Object.keys(v).length < 5
  let score=flag?25:0
  const {bp_systolic:s,heart_rate:h,temperature:t,spo2:o}=v
  score+=o<90?40:o<94?20:0
  score+=s>180||s<90?30:s>160||s<100?15:0
  score+=h>120||h<50?20:h>100||h<60?10:0
  score+=t>39.5||t<35.5?20:t>38?10:0
  const level=score>=85?'EMERGENCY':score>=60?'HIGH':flag||missing?'REVIEW':score>=35?'MEDIUM':'LOW'
  const category={EMERGENCY:'red',HIGH:'red',REVIEW:'review',MEDIUM:'yellow',LOW:'green'}[level]
  const value=missing?null:Math.min(score,100)
  return {risk_level:level,triage_category:category,priority_score:value,emergency_score:value,
    priority:level,department:'General Medicine',review_required:true,flagged:flag,
    ai_summary:'Simulation only. '+(missing?'Incomplete measurements. ':'')+(flag?'Symptom flag recorded. ':'')+'Staff review required.',
    doctor_alert:'Review intake manually',nurse_actions:[],recommended_tests:[],possible_conditions:[]}
}
module.exports={check,measurements,analyzePatientRisk}
