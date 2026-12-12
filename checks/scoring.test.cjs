const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const dir=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const {scoring,prompts,listening,reading}=vm.runInNewContext(
  ['scoring.js','speaking.js','listening.js','reading.js'].map(read).join('\n')+
  '\n({scoring:PracticeScoring,prompts:speakingPrompts,listening:listeningParts,reading:readingParts})'
);
for(const [key,parts] of Object.entries({listening,reading})){
  const questions=parts.flatMap(part=>part.questions);
  const answer=question=>typeof question[2]==='number'?question[2]:question[1][0];
  const answers=Object.fromEntries(questions.slice(0,30).map((question,index)=>[index,answer(question)]));
  const result=scoring.objective(key,questions,answers);
  assert.equal(result.points,30);
  assert.equal(result.total,40);
  assert.equal(result.assessed,40);
  assert.equal(result.band,7);
  assert.equal(result.estimatedBand,7);
  assert.equal(result.cefr?.code,'C1');
  const subset=scoring.objective(key,questions.slice(0,10),answers);
  assert.equal(subset.band,null);
  assert.ok(Number.isFinite(subset.estimatedBand));
  assert.ok(subset.cefr?.code);
  assert.equal(scoring.objective(key,[null,...questions.slice(1)],answers).assessed,39);
}
const item=['Time',['8:30','8.30'],'Accepted alternatives'];
assert.equal(scoring.correct(item,'  8:30  '),true);
assert.equal(scoring.correct(item,'8:30 am'),false);
assert.equal(scoring.writingBand([6,7.5]),7);
assert.equal(scoring.writingBand([6,null]),null);
assert.equal(scoring.overall([6.5,6.5,5,7]),6.5);
assert.equal(scoring.overall([6,6,7,8]),7);
assert.equal(scoring.overall([6,7,8,null]),null);
assert.equal(scoring.writing('',0).criteria[0].status,'No response');
assert.equal(scoring.writing('Short answer.',1).criteria[0].status,'Insufficient evidence');
const writing=scoring.writing('Overall, car use fell from 62% to 48%, whereas public transport rose to 34%. Cycling accounted for 18% in 2020, and the car was still the most common transport mode.',0);
assert.ok(writing.criteria[0].checks.some(check=>check.matched));
assert.equal(writing.score,null);
assert.ok(Number.isFinite(writing.practiceBand));
assert.ok(writing.cefr?.code);
assert.match(writing.criteria[0].status,/^Band \d\.\d · /);
assert.equal(scoring.words("we’re twenty-one 62%"),3);
assert.equal(prompts.length,12);
assert.equal(prompts[6].part,2);
assert.equal(prompts[8].part,3);
const rate=16000;
const fixture=new Float32Array(8*rate);
fixture.fill(.08,rate,3*rate);
fixture.fill(.08,5*rate,7*rate);
const signal=scoring.audio(fixture,rate);
assert.equal(signal.reliable,true);
assert.equal(signal.span,6);
assert.equal(signal.speech,4);
assert.equal(signal.longPauses,1);
assert.equal(signal.internalSilence,2);
assert.equal(scoring.audio(new Float32Array(rate),rate).detected,false);
assert.equal(scoring.audio(new Float32Array(rate).fill(.03),rate).reliable,false);
const answer=scoring.response('Um I usually enjoy coffee before work and I walk to the station to take the train.',signal,1,{confirmed:true,questionId:prompts[0].id});
const speaking=scoring.speaking([answer,{reason:'Transcription unavailable'}],prompts);
assert.equal(speaking.score,null);
assert.ok(Number.isFinite(speaking.practiceScore));
assert.ok(Number.isFinite(speaking.practiceBand));
assert.ok(speaking.cefr?.code);
assert.equal(speaking.practiceLabel,'Estimated IELTS Band');
assert.match(speaking.criteria[0].status,/^Band \d\.\d · /);
assert.equal(speaking.criteria[4].status,'Not assessed');
assert.equal(speaking.responses[0].relevanceStatus,'on-topic');
assert.ok(speaking.responses[0].quote.includes('usually enjoy coffee'));
assert.equal(speaking.responses[1].status,'Transcription unavailable');
assert.equal(speaking.responses[1].relevanceStatus,'insufficient evidence');
assert.equal(scoring.config.asr.standard,'onnx-community/whisper-base');
assert.equal(scoring.transcriptQuality('hello',signal),'usable');
assert.equal(scoring.transcriptQuality('hello', {...signal,reliable:false}),'limited');
assert.equal(scoring.audio(new Float32Array(rate).fill(1),rate).clipped,true);
assert.equal(signal.startSample,rate);
assert.equal(signal.endSample,7*rate);
const weak=scoring.response('The phrase in this transcript is long enough but noisy.',signal,1,{quality:'limited',recordingSeconds:8,confirmed:true});
const weakReport=scoring.speaking([weak],prompts);
assert.equal(weakReport.responses[0].status,'Limited audio or transcript evidence');
assert.equal(weakReport.responses[0].relevanceStatus,'insufficient evidence');
assert.equal(weakReport.practiceLabel,'Insufficient evidence');
assert.equal(weakReport.practiceScore,null);
assert.equal(weakReport.practiceBand,null);
assert.equal(weakReport.criteria[3].status,'Insufficient evidence');
console.log('nexxam scoring checks passed');

const {presentation}=vm.runInNewContext(
  ['scoring.js','result-presentation.js','result-export.js'].map(read).join('\n')+
  '\n({presentation:ResultPresentation})',{TextEncoder}
);
const mixed='Um, I, I did went to the station, and I have went before yesterday I go home without punctuation';
const raw=scoring.response(mixed,signal,1,{confirmed:true,segments:[{start:0,end:5}]});
assert.equal(raw.text,mixed);
assert.equal(raw.fillers,1);
assert.equal(raw.repetitions,1);
const mixedRes=scoring.speaking([raw],prompts);
const gramCrit=mixedRes.criteria.find(c=>c.label==='Grammatical Range and Accuracy');
assert.ok(gramCrit.flags.some(f=>/did/.test(f.reason)&&/did went/i.test(f.example)));
assert.ok(gramCrit.flags.some(f=>/V3/.test(f.reason)&&/have went/i.test(f.example)));
assert.ok(gramCrit.flags.some(f=>/V2/.test(f.reason)&&/yesterday I go/i.test(f.example)));

const unchecked=scoring.speaking([{...raw,confirmed:false}],prompts);
assert.equal(unchecked.practiceLabel,'Insufficient evidence');
assert.equal(unchecked.practiceScore,null);

const hidden='Responses used for timing|Audio energy|model@debug|example@example.com|Timing excludes|devDiagnostics|semanticScore';
const result={type:'Full Test',overall:null,skills:[
  {key:'speaking',band:null,...weakReport,models:['model@debug']},
  {key:'writing',band:null,tasks:[{index:0,...writing}]},
  {key:'reading',band:7,total:40,points:30}
]};
const view=presentation.overview(result);
assert.equal(view.skills[0].status,'Insufficient evidence');
assert.equal(view.skills[0].barValue,'Insufficient evidence');
assert.match(view.skills[0].feedback,/quiet place/);
assert.equal(view.skills[2].band,'7.0');
assert.equal(view.feedback.length,2);
assert.doesNotMatch(JSON.stringify(view),new RegExp(hidden,'i'));
assert.equal(view.skills[0].details[0].items.find(item=>item.label==='Pronunciation').status,'Not assessed');

// Quick Test & Speaking overview must expose IELTS Band + CEFR only (no %, no /10, no em dash)
const quickSubset=scoring.objective('listening',listening.flatMap(p=>p.questions).slice(0,10),{0:listening[0].questions[0][1][0]});
const quickView=presentation.overview({
  type:'Quick Test',
  date:new Date().toISOString(),
  skills:[
    {key:'listening',...quickSubset},
    {key:'writing',band:null,tasks:[{index:0,...writing}]},
    {key:'speaking',band:null,...speaking}
  ]
});
assert.match(quickView.heroValue,/^\d\.\d$/);
assert.ok(quickView.overallCefr?.code);
for(const v of [quickView,view]){
  const scoreStrings=[v.heroValue,v.heroUnit,v.heroKicker,v.scoreLabel,...v.skills.flatMap(s=>[s.barValue,s.barSublabel,s.status,...s.details.flatMap(d=>d.items.map(i=>i.status))])].join(' | ');
  assert.doesNotMatch(scoreStrings,/\/ 10|—|%/);
}
assert.doesNotMatch(JSON.stringify(quickView),/\/ 10|—/);
assert.doesNotMatch(JSON.stringify(view),/\/ 10|—/);
console.log('nexxam public result and Band/CEFR checks passed');

assert.equal(scoring.audio(new Float32Array(rate),rate).hasAudio,false);
const sustained=scoring.audio(new Float32Array(rate).fill(.04),rate);
assert.equal(sustained.hasAudio,true);
assert.equal(sustained.reliable,false);
const disputed=scoring.speaking([{...raw,disputed:true}],prompts);
assert.equal(disputed.evidence,'unclear');
assert.equal(disputed.practiceScore,null);
assert.equal(disputed.responses[0].status,'Limited audio or transcript evidence');

// --- 3 Required Comparison Test Cases ---
// Case 1: Same transcript paired with two different questions
const sameText='I usually drink black coffee in the morning and take a quiet walk around the park before starting my work because it helps me stay calm and focused.';
const c1Match=scoring.speaking([scoring.response(sameText,signal,1,{confirmed:true,questionId:prompts[0].id})],[prompts[0]]);
const c1Mismatch=scoring.speaking([scoring.response(sameText,signal,3,{confirmed:true,questionId:prompts[11].id})],[prompts[11]]);
assert.equal(c1Match.responses[0].relevanceStatus,'on-topic');
assert.equal(c1Mismatch.responses[0].relevanceStatus,'off-topic');
assert.equal(c1Match.responses[0].grammarScore,c1Mismatch.responses[0].grammarScore,'Grammar score must stay consistent across prompts');

// Case 2: Same question (Part 3 Rural vs Urban) answered 3 ways: (A) short accurate, (B) long fluent off-topic, (C) developed with reasons & examples
const qRural=prompts[11];
const ansA='Rural areas often have fewer training centers and slower internet than big cities.';
const ansB='Yesterday I went to a seafood restaurant by the beach and bought a blue jacket because the weather was sunny and everyone enjoyed the live music concert at night.';
const ansC='Access to job training differs sharply between rural villages and urban cities. In big cities, workers can join specialized workshops and evening courses easily, whereas rural residents often face long travel distances and weak internet connections. For example, an engineer in a city can attend a weekend seminar in person, while someone in a remote village must rely on online videos.';
const resA=scoring.speaking([scoring.response(ansA,signal,3,{confirmed:true,questionId:qRural.id})],[qRural]);
const resB=scoring.speaking([scoring.response(ansB,signal,3,{confirmed:true,questionId:qRural.id})],[qRural]);
const resC=scoring.speaking([scoring.response(ansC,signal,3,{confirmed:true,questionId:qRural.id})],[qRural]);
assert.equal(resB.responses[0].relevanceStatus,'off-topic');
assert.equal(resC.responses[0].relevanceStatus,'on-topic');
assert.ok(resA.responses[0].relevanceScore>resB.responses[0].relevanceScore,'Short accurate beats off-topic on relevance');
assert.ok(resC.responses[0].ideaScore>resA.responses[0].ideaScore,'Developed answer beats short answer on idea development');
assert.ok(resC.practiceScore>resA.practiceScore&&resA.practiceScore>resB.practiceScore,'Practice score order must be C > A > B');
assert.ok(resB.practiceScore<=3.2,'Long fluent off-topic response must stay capped');

// Case 3: Empty recording / failed transcription -> Insufficient evidence (no 0 or guessed band)
const emptyFail=scoring.speaking([{part:1,skipped:true},{part:1,reason:'Transcription unavailable'}],[prompts[0],prompts[1]]);
const emptyView=presentation.overview({type:'Single Skill · Speaking',date:new Date().toISOString(),skills:[{key:'speaking',band:null,...emptyFail}]});
assert.equal(emptyFail.practiceScore,null);
assert.equal(emptyFail.practiceLabel,'Insufficient evidence');
assert.equal(emptyView.heroValue,'Insufficient evidence');
assert.equal(emptyView.skills[0].barValue,'Insufficient evidence');
assert.equal(emptyView.skills[0].isInsufficient,true);

// Multi-part isolation: 1 off-topic answer does not invalidate other on-topic answers
const multiRes=scoring.speaking([
  scoring.response(ansB,signal,1,{confirmed:true,questionId:prompts[0].id}),
  scoring.response(ansC,signal,3,{confirmed:true,questionId:prompts[11].id})
],[prompts[0],prompts[11]]);
assert.equal(multiRes.responses[0].relevanceStatus,'off-topic');
assert.equal(multiRes.responses[1].relevanceStatus,'on-topic');
assert.ok(multiRes.practiceScore>resB.practiceScore,'On-topic Part 3 answer still contributes to multi-part score');

// Zero em dashes across public web files
for(const fname of ['index.html','app.js','scoring.js','speaking.js','result-presentation.js','result-export.js','reading.js','listening.js']){
  const text=read(fname);
  assert.doesNotMatch(text,/—|&mdash;/,`Em dash found in ${fname}`);
}

console.log('Comparison Cases:', JSON.stringify({
  case1:{match:c1Match.responses[0],mismatch:c1Mismatch.responses[0]},
  case2:{A:resA.responses[0],B:resB.responses[0],C:resC.responses[0]},
  case3:{label:emptyFail.practiceLabel,hero:emptyView.heroValue}
}));

