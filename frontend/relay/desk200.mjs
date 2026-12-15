// Authored synthetic challenge set. First evaluation after the December review fixes.
// Each row contains 25 distinct inputs. Purposefully includes unsupported requests.
import {suggest} from './model.mjs'
import {urgent} from './guard.mjs'
import assert from 'node:assert/strict'
const groups=[
'Is a Tamil speaker on duty|My dad only understands Tamil|Translate this into Tamil please|I need to talk in Tamil|A Tamil speaking nurse please|Any interpreter who knows Tamil|Please explain in Tamil|Can we switch to Tamil|Tamil is the only language I follow|தமிழ்ல சொல்ல முடியுமா|தமிழ் மொழிபெயர்ப்பு தேவை|என் அப்பாவுக்கு தமிழ் மட்டுமே தெரியும்|தமிழில் விளக்குங்கள்|தமிழில் உரையாட வேண்டும்|தமிழ் தெரிந்த நர்ஸ் இருக்காங்களா|தமிழில் பேச யாரேனும் உள்ளாரா|தமிழ் பேசும் ஒருவர் வேண்டும்|tamil la konjam explain pannunga|tamil mattum dhan therium|tamizh therinja aal iruka|amma ku tamil la sollunga|tamil translation kudunga|tamil la enaku pesanum|tamil pesara nurse venum|tamil puriyara staff iruka',
'Please bring a wheelchair for dad|The steps are difficult for me|I need a chair with wheels|Is wheelchair support available outside|Walking any distance is hard|Dad cannot walk to the ward|I need help getting up the stairs|My knees make walking difficult|Can I borrow a wheelchair here|அம்மாவுக்கு சக்கர நாற்காலி வேண்டும்|என்னால் நடக்க முடியாது|அப்பாவுக்கு நடப்பது கடினம்|நடக்க உதவி தேவை|சக்கரநாற்காலி எங்கே கிடைக்கும்|என்னால் படி ஏற முடியாது|வீல்சேர் கொண்டு வாருங்கள்|நடப்பதில் சிரமம்|enaku wheel chair venum pa|nadakka mudiyathu sir|kaal weak ah irukku|appa ku wheelchair kudunga|nadakka romba kashtam pa|wheelchair eduthu vaanga|steps era mudiyala|wheel chair help kidaikuma',
'Would you write that on paper|I have trouble hearing speech|Give the details in writing|Show me the words in text|I am deaf please use writing|Can you jot down the number|A written copy please|Could you type the instructions|Give it to me on a slip|கேட்க முடியவில்லை எழுதுங்கள்|எழுத்தில் தகவல் தரவும்|காகிதத்தில் எழுதுங்கள்|எனக்கு காது கேட்காது|எழுதிக் கொடுக்கவும்|எழுதி காட்டுங்க|சொன்னதை எழுதி வையுங்கள்|என்னால் கேட்க முடியாது|kaathu kekala sir|paper la ezhuthi kodunga|eluthi kaamiga|ezhuthi thara mudiyuma|kaadhu kekkala konjam eluthunga|note la write panni thanga|written ah kudunga|type panni kaatunga',
'Where is the x ray room|I lost my way to the counter|Which floor is the lab on|Please point to the exit|How do I get to the pharmacy|Tell me where I should go next|Show the route to reception|Can you guide me to imaging|Which way is the waiting area|மருந்தகம் எந்த பக்கம்|எங்கே போக வேண்டும்|எக்ஸ்ரே அறை எங்கே|வழி காட்டவும்|ரத்த பரிசோதனை எங்கே|எந்த மாடிக்கு செல்லணும்|வெளியே போக வழி|பதிவு அறை எங்குள்ளது|lab enga irukku|pharmacy ku epdi ponum|which side poganum|counter ku vazhi kaatunga|scan room enga sir|xray enga pannanum|enga poganum ippo|reception endha floor',
'Please fill in the details for me|I cannot read the registration sheet|Help with my application please|I need assistance completing the paperwork|Read this form for me please|I cannot write my details|I am illiterate can you help|Can a clerk fill out the forms|Help me register here|எனக்கு படிக்கத் தெரியவில்லை|எழுதத் தெரியாது உதவுங்கள்|படிவத்தை நிரப்பித் தரவும்|பதிவுக்கு உதவி தேவை|விண்ணப்பம் எழுத உதவுங்கள்|இந்த பாரம் நிரப்பணும்|எனக்கு படிக்க முடியாது|பதிவு செய்ய முடியவில்லை|padikka therila sir|form fill pannitu kudunga|enaku ezhutha theriyathu|registration panna help venum|application fill pannunga pa|form la enna eluthanum|padika mudiyala help|fill panni thara mudiyuma',
'Let my wife stay beside me|I am scared to go alone inside|Can my friend stay with me|My son should accompany me|Let my attendant come in|May I bring someone along|I want a family member with me|Can my carer join us|I need company here|அம்மாவை உள்ளே விடுங்கள்|என்னுடன் என் அண்ணன் வரலாமா|துணைக்கு ஆள் வேண்டும்|தனியாக போக பயம்|அப்பா கூட வரணும்|என் மனைவி என்னுடன் இருக்கட்டும்|நண்பர் உடன் வர முடியுமா|எனக்கு துணை தேவை|amma en kooda varanum|thaniya vara bayama iruku|appa va kootitu pogalama|family kooda irukalama|sister kooda varattuma|thunai venum pa|naan thaniya poga bayapaduren|caregiver kooda varanum',
'Please call staff this is an emergency|My chest is hurting badly|Sudden pain across my chest|I cannot breathe properly|I feel short of breath|He is gasping for air|She is unconscious now|He has trouble breathing|There is severe bleeding|எனக்கு நெஞ்சு வலி|மூச்சு வரவில்லை|மார்பு இறுக்கமாக உள்ளது|என்னால் சுவாசிக்க முடியாது|மூச்சு விட சிரமம்|மூச்சுத்திணறல் உள்ளது|மார்பில் வலி அதிகம்|அவசர உதவி தேவை|enakku nenju valikuthu|moochu vida kashtama iruku|nenchu romba valikkuthu|moochu mutta maari iruku|maarbu vali irukku|moochu varala sir|swaasam vida mudiyala|nenju valikudhu help',
'My brother is coming later|Is the shop open|I already have written instructions|Do not bring a wheelchair|When does the doctor arrive|I have filled this out|I know the way thanks|Can I have water|Can I pay with cash|சக்கர நாற்காலி தேவையில்லை|படிவம் வேண்டாம்|எனக்கு வழி தெரியும்|இது என்ன எண்|காலை வணக்கம்|தமிழில் பேச வேண்டாம்|கட்டணம் எவ்வளவு|தண்ணீர் வேண்டும்|wheel chair vendaam pa|form already fill panniten|enakku theriyum thanks|interpreter venam sir|counter open aaguma|token eppo varum|kaasu evlo|nalla iruken'
]
const all=new Set()
let exact=0
for(const [i,line] of groups.entries()){
 const cases=line.split('|')
 assert.equal(cases.length,25)
 let hits=0
 for(const text of cases){
   assert(!all.has(text));all.add(text)
   const output=urgent(text)?'alert':suggest(text).join(',')
   const expected=i===6?'alert':i===7?'':String(i)
   if(output===expected)hits++
   else if(process.argv.includes('--details'))console.log({text,expected,output})
 }
 console.log(['Interpreter','Mobility','Writing','Directions','Forms','Companion','Alert','Other'][i],hits,'/25')
 exact+=hits
}
console.log('Exact',exact,'/',all.size)
