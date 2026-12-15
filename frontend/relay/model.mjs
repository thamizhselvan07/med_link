// Bit positions in version 1 of the pass. Never reorder these labels.
export const needs = [
  ["Tamil interpreter","தமிழ் மொழிபெயர்ப்பாளர்","Please help me speak with someone in Tamil.","தமிழில் பேச உதவுங்கள்."],
  ["Wheelchair","சக்கர நாற்காலி","I need a wheelchair.","எனக்குச் சக்கர நாற்காலி வேண்டும்."],
  ["Written instructions","எழுத்து வழி தகவல்","Please write down the instructions.","வழிமுறைகளை எழுதிக் கொடுங்கள்."],
  ["Directions","வழிகாட்டல்","Please show me where to go.","எங்கே செல்ல வேண்டும் என்று காட்டுங்கள்."],
  ["Form assistance","படிவ உதவி","Please help me fill out this form.","இந்தப் படிவத்தை நிரப்ப உதவுங்கள்."],
  ["Companion","துணை நபர்","I would like my companion to stay with me.","என் துணைவர் என்னுடன் இருக்க விரும்புகிறேன்."]
]

// Synthetic utterances for a small example-based classifier. No patient data.
const corpus = [
  ['understand only tamil', 'tamil speaker', 'தமிழ் உதவி', 'தமிழ் தெரிந்தவர்', 'tamil la sollu','tamil interpreter','need tamil translation','speak in tamil','can someone translate','I only know Tamil','தமிழில் பேசுங்கள்','தமிழ் மட்டும் தெரியும்','மொழிபெயர்ப்பாளர் வேண்டும்','தமிழ் பேசும் நபர்','tamil la pesunga','tamil mattum theriyum','tamizh pesanum'],
  ['trouble getting around', 'difficult to walk', 'unable to stand', 'நடக்க கஷ்டம்', 'nadaka kashtam','need wheelchair','wheel chair please','hard to walk','cannot walk far','need help walking','சக்கர நாற்காலி','நடக்க முடியவில்லை','நடப்பது கடினம்','வீல் சேர் வேண்டும்','nadakka mudiyala','wheelchair venum','sakkara naarkali'],
  ['jot it down', 'send it in text', 'எழுதி தருங்கள்', 'எழுதி தாருங்கள்', 'ezhuthi thanga','write it down','please give written instructions','cannot hear you','hard of hearing','show me in writing','எழுதி கொடுங்கள்','எழுதிக் காட்டுங்கள்','காது கேட்கவில்லை','எழுத்தில் வேண்டும்','ezhuthi kudunga','kaadhu kekala','write panni kudunga'],
  ['find front desk', 'how to reach reception', 'வரவேற்பு எங்கே', 'எப்படி செல்வது', 'epdi porathu','where is the counter','which way to go','directions please','I am lost','where is reception','show me the way','எங்கே செல்ல வேண்டும்','வழி காட்டுங்கள்','எங்கு போவது','பிரிவு எங்கே','enga poganum','vazhi kaatunga','counter enga'],
  ['fill out paperwork', 'registration desk assistance', 'படிவம் பூர்த்தி', 'விண்ணப்பம் உதவி', 'form elutha help','fill the form','need registration help','paperwork assistance','help with documents','complete this form','படிவம் நிரப்ப உதவி','பதிவு செய்ய உதவி','விண்ணப்பம் நிரப்ப','படிவத்தை நிரப்புங்கள்','form fill pannunga','padivam nirappa','registration help venum'],
  ['my sister with me', 'brother stay here', 'bring a relative', 'அப்பா கூட வர', 'appa kooda vara','bring my companion','let my family stay','caregiver with me','my mother should come inside','take someone with me','துணைக்கு ஒருவர் வேண்டும்','அம்மா உடன் வர வேண்டும்','என்னுடன் உறவினர்','துணைவர் உள்ளே வரலாமா','amma kooda varanum','thunaikku oruthar','family kooda venum'],
  // A competing background class lets the matcher decline unrelated requests.
  ['thank you','thanks','நன்றி','how long to wait','what is the waiting time','can walk normally','walking fine','already have my own wheelchair','already have one','I am fine','what are opening hours','when is it open','how much does it cost','எவ்வளவு நேரம்','எனக்கு உதவி தேவையில்லை','evlo neram','enakku theriyum']
]
const stop=new Set('i the and a an in it to for need please me my can help with you is this want venum வேண்டும் உதவி'.split(' '))
function features(text) {
  const grams=new Set()
  for(const w of text.toLowerCase().normalize('NFC').split(/[^\p{L}\p{M}]+/u)){
    if(!w||stop.has(w)) continue
    const token='^'+w+'$'
    for(const n of [3,4]) for(let i=0;i+n<=token.length;i++) grams.add(token.slice(i,i+n))
  }
  return grams
}
const samples=corpus.flatMap((items,label)=>items.map(text=>({label,grams:features(text)})))
const df=new Map()
for(const {grams} of samples)for(const g of grams)df.set(g,(df.get(g)||0)+1)
const weight=g=>Math.log((1+samples.length)/(1+(df.get(g)||0)))+1
function vector(features){
  const v=new Map()
  let norm=0
  for(const g of features)if(df.has(g)){const w=weight(g);v.set(g,w);norm+=w*w}
  for(const [g,w] of v)v.set(g,w/Math.sqrt(norm))
  return v
}
const vectors=samples.map(({label,grams})=>({label,v:vector(grams)}))
export const trainingSize=samples.length
export function suggest(text) {
  const found=new Set()
  for(const part of text.slice(0,240).normalize('NFC').toLowerCase().split(/[,;.!?&+\n]|\band\b|மற்றும்|\bapram\b/u)){
    if(/\b(no|not|never|without|dont|don't|vendam|venam|vendaam)\b|வேண்டாம்|தேவையில்லை|வேணாம்/u.test(part))continue
    const v=vector(features(part))
    if(v.size<4)continue
    const scores=corpus.map(()=>0)
    for(const {label,v:sample} of vectors){
      let score=0,shared=0
      for(const [g,w] of v)if(sample.has(g)){score+=w*sample.get(g);shared++}
      if(shared>=4)scores[label]=Math.max(scores[label],score)
    }
    const [best,runner]=scores.map((s,i)=>({s,i})).sort((a,b)=>b.s-a.s)
    if(best.i<needs.length && best.s>=0.44 && best.s-runner.s>=0.09)found.add(best.i)
  }
  return [...found]
}
