const { check } = require('./ai/riskModel')
const { day } = require('./demo')
const halfHour = 30 * 60 * 1000
const active = a => ['booked','pending'].includes(a.status)
const future = (t,clock) => t > clock && t <= clock + 90 * 86400000

// Office hours are 09:00–17:00 in India. Persist UTC instants.
function slots(rows, doctor, patient, date, clock = Date.now()) {
  check(/^\d{4}-\d{2}-\d{2}$/.test(date), 'Choose a date')
  const start = Date.parse(date + 'T09:00:00+05:30')
  check(Number.isFinite(start) && day(start) === date, 'Invalid date')
  const busy = new Set(rows.filter(a => active(a) && (a.doctor_id === doctor || a.patient_id === patient))
    .map(a => Date.parse(a.slot_time)))
  return Array.from({length:16}, (_,i) => start + i * halfHour)
    .filter(time => future(time,clock) && !busy.has(time))
    .map(time => new Date(time).toISOString())
}

function reserve(rows, doctor, patient, input) {
  const time = typeof input === 'string' ? Date.parse(input) : NaN
  check(future(time,Date.now()) && time % halfHour === 0, 'Choose a future half-hour slot within 90 days')
  const iso = new Date(time).toISOString()
  check(slots(rows,doctor,patient,day(time)).includes(iso), 'Time unavailable. Choose another slot.',409)
  return iso
}
module.exports = {active,slots,reserve}
