import {suggest} from './model.mjs'
const sets={
  English:[
    ['Could I have a translator for Tamil?',[0]],['Getting to the desk on foot is difficult',[1]],['Can I have printed directions in writing?',[2]],['Which corridor leads to reception?',[3]],['Please help me with the admission form',[4]],['May my parent come along?',[5]],
    ['Tamil interpreter and written instructions please',[0,2]],['Wheelchair, form assistance please',[1,4]]],
  Tamil:[
    ['தமிழ் பேசக்கூடியவர் உள்ளாரா',[0]],['எனக்கு வீல்சேர் வேண்டும்',[1]],['சொல்வதை எழுதித் தர முடியுமா',[2]],['எந்த பக்கம் போக வேண்டும்',[3]],['பாரத்தை நிரப்ப உதவுங்கள்',[4]],['என் அக்காவை அழைத்து வரலாமா',[5]],
    ['சக்கர நாற்காலி, படிவ உதவி',[1,4]],['தமிழில் பேசவும் மற்றும் எழுதி கொடுங்கள்',[0,2]]],
  Tanglish:[
    ['tamil pesura staff irukangala',[0]],['nadakka romba kashtama iruku',[1]],['eluthi kaatunga',[2]],['reception ku epdi poganum',[3]],['intha form fill panna mudila',[4]],['en appa kooda varalaama',[5]],
    ['tamil la pesunga and write pannunga',[0,2]],['wheelchair venum, amma kooda varanum',[1,5]]],
  Controls:[
    ['I don’t need a wheelchair',[]],['I do not want an interpreter',[]],['Wheelchair is not required',[]],['I speak Tamil and English fluently',[]],['where can I pay the bill',[]],['who is the doctor',[]],['can you call my family',[]],['already filled the forms',[]],
    ['எனக்கு வீல் சேர் தேவையில்லை',[]],['எழுத வேண்டியதில்லை',[]],['tamil translator thevai illa',[]],['wheelchair venda',[]],['no wheelchair, please write it down',[2]],['no interpreter but I need a wheelchair',[1]],['வேண்டாம்',[]],['Is there Wi-Fi?',[]]]
}
let failures=0
for(const [name,rows] of Object.entries(sets)){
  let exact=0,missing=0,extra=0
  for(const [text,expected] of rows){
    const actual=suggest(text)
    if(String(actual.sort())===String(expected.sort()))exact++
    else{failures++;console.log(text,expected,actual)}
    missing+=expected.filter(id=>!actual.includes(id)).length
    extra+=actual.filter(id=>!expected.includes(id)).length
  }
  console.log(name,{exact,total:rows.length,missing,extra})
}
console.log({failures})
if(failures)process.exitCode=1
