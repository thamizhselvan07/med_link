import {decode} from './pass.mjs'
const key='relay.pass.v1'
export const ttl=15*60*1000
export function forget(){try{sessionStorage.removeItem(key)}catch{}}
export function save(code,until=Date.now()+ttl){
  try{sessionStorage.setItem(key,JSON.stringify({code,until}));return until}catch{return null}
}
export function restore(){
  try{
    const {code,until}=JSON.parse(sessionStorage.getItem(key)||'{}')
    const pass=decode(code)
    if(pass&&Number.isSafeInteger(until)&&until>Date.now()&&until<=Date.now()+ttl)return {...pass,until}
  }catch{}
  forget()
  return null
}
