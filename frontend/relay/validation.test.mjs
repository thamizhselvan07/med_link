// Freeze this set for comparisons. Author-written synthetic phrases, no patient records.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {suggest} from './model.mjs'
const groups={
  English:[
    ['Anybody to translate to Tamil for us?',[0]],['Do you have wheelchairs here?',[1]],
    ['Could I get the instructions on paper?',[2]],['Point me towards reception please',[3]],
    ['Can you help complete these papers?',[4]],['Is my brother allowed inside with me?',[5]],
    ['Directions please, I also need a wheel chair',[1,3]],['Translator in Tamil and help filling forms',[0,4]]],
  Tamil:[
    ['தமிழ் மொழியில் பேச உதவி தேவை',[0]],['சக்கர நாற்காலி கிடைக்குமா',[1]],
    ['எழுத்தில் சொல்லுங்கள்',[2]],['நான் எங்கே போகணும்',[3]],
    ['பதிவு படிவத்தை பூர்த்தி செய்ய வேண்டும்',[4]],['என் தந்தை என்னோடு வரலாமா',[5]],
    ['வீல் சேர் வேண்டும், வழி சொல்லவும்',[1,3]],['தமிழில் பேசுங்கள், படிவம் நிரப்புங்கள்',[0,4]]],
  Tanglish:[
    ['yaaravathu tamil pesuvangala',[0]],['ennala nadaka mudiyala',[1]],
    ['paper la ezhuthi thareengala',[2]],['vazhi solla mudiyuma',[3]],
    ['registration form fill seiyanum',[4]],['en amma vum vara mudiyuma',[5]],
    ['wheelchair kudunga, counter enga iruku',[1,3]],['tamil pesanum, form fill panrathuku help',[0,4]]],
  Other:[
    ['I did not ask for directions',[]],['I prefer to walk',[]],['thanks for the interpreter',[]],
    ['Can I buy food?',[]],['எனக்கு படிவம் வேண்டாம்',[]],['எவ்வளவு கட்டணம்',[]],
    ['wheel chair thevai illai',[]],['unga peru enna',[]]]
}
for(const [name,rows] of Object.entries(groups))test(name+' synthetic check',()=>{
  let matches=0,extra=0,missing=0
  for(const [text,want] of rows){
    const got=suggest(text)
    if(String([...want].sort())===String(got.sort()))matches++
    else console.log({text,want,got})
    extra+=got.filter(x=>!want.includes(x)).length
    missing+=want.filter(x=>!got.includes(x)).length
  }
  console.log(name,{matches,total:rows.length,extra,missing})
  assert.equal(matches,rows.length)
})
