// Decimal fallback for a screen-to-screen handoff. No IDs, free text or URLs.
// First digit is the format version. Next three encode language and six flags.
function checkDigit(digits){
  return (10-[...digits].reduce((total,n,i)=>{
    const x=Number(n)*(i%2?1:2)
    return total+(x>9?x-9:x)
  },0)%10)%10
}
export function encode(ids,ta=false){
  if(!ids.length||ids.some(i=>!Number.isInteger(i)||i<0||i>5))throw Error('Invalid selection')
  const flags=ids.reduce((sum,i)=>sum|(1<<i),ta?64:0)
  const code='1'+String(flags).padStart(3,'0')
  return code+checkDigit(code)
}
export function decode(raw){
  if(typeof raw!=='string'||!/^1[0-9]{4}$/.test(raw)||Number(raw[4])!==checkDigit(raw.slice(0,4)))return null
  const flags=Number(raw.slice(1,4))
  if(flags>127||!(flags&63))return null
  return {ta:Boolean(flags&64),ids:[0,1,2,3,4,5].filter(i=>flags&(1<<i))}
}
