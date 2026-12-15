const langKey='nexxam-lang-v1';
const themeKey='nexxam-theme-v1';
const loadLang=()=>{try{return localStorage.getItem(langKey)==='id'?'id':'en';}catch{return 'en';}};
const loadTheme=()=>{try{return localStorage.getItem(themeKey)==='dark'?'dark':'light';}catch{return 'light';}};
let currentLang=loadLang();
let currentTheme=loadTheme();
const isId=()=>currentLang==='id';
const L=(en,id)=>isId()?id:en;
const sections = {
  listening:{title:'Listening',time:30,detail:'4 recordings · 40 questions'},
  reading:{title:'Reading',time:60,detail:'3 passages · 40 questions'},
  writing:{title:'Writing',time:60,detail:'2 writing tasks'},
  speaking:{title:'Speaking',time:14,detail:'3 speaking parts'}
};
const sectionDetail=key=>({
  listening:L('4 recordings · 40 questions','4 rekaman · 40 soal'),
  reading:L('3 passages · 40 questions','3 teks bacaan · 40 soal'),
  writing:L('2 writing tasks','2 tugas Writing'),
  speaking:L('3 speaking parts','3 bagian Speaking')
})[key]||sections[key]?.detail||'';
const cefrIdNames={
  'A2 Elementary':'A2 Dasar',
  'B1 Intermediate':'B1 Menengah',
  'B2 Upper Intermediate':'B2 Menengah Atas',
  'C1 Advanced':'C1 Mahir',
  'C2 Proficient':'C2 Sangat Mahir'
};
const cefrIdLabels={
  Elementary:'Dasar',
  Intermediate:'Menengah',
  'Upper Intermediate':'Menengah Atas',
  Advanced:'Mahir',
  Proficient:'Sangat Mahir'
};
const criterionIdLabels={
  'Topic Relevance & Coherence':'Relevansi Topik & Koherensi',
  'Fluency and Coherence':'Kelancaran & Koherensi',
  'Idea Development':'Pengembangan Gagasan',
  'Vocabulary Fit':'Ketepatan Kosakata',
  'Lexical Resource':'Kekayaan Kosakata',
  'Grammatical Range and Accuracy':'Ragam & Ketepatan Tata Bahasa',
  'Task Achievement':'Pencapaian Tugas',
  'Task Response':'Respons Tugas',
  'Coherence and Cohesion':'Koherensi & Kohesi',
  Pronunciation:'Pelafalan'
};
const referralIdLabels={
  'Social media':'Media sosial',
  Website:'Situs web',
  'Friend or family':'Teman atau keluarga',
  Campus:'Kampus',
  Company:'Perusahaan',
  Other:'Lainnya'
};
const staticI18n={
  skip:()=>L('Skip to content','Langsung ke konten'),
  'nav.home':()=>L('Home','Beranda'),
  'nav.practice':()=>L('Practice','Latihan'),
  'nav.about':()=>L('About','Tentang'),
  'nav.aboutUs':()=>L('About us','Tentang kami'),
  'nav.support':()=>L('Support','Dukungan'),
  'nav.results':()=>L('Results','Hasil'),
  'nav.startPractice':()=>L('Start practice','Mulai latihan'),
  'nav.cancelExit':()=>L('Cancel & exit','Batalkan & keluar'),
  'footer.tagline':()=>L('Independent IELTS Academic practice','Latihan IELTS Academic independen'),
  'footer.guide':()=>L('IELTS scoring guide','Panduan penilaian IELTS')
};
let themeSwitchTimer=0;
function applyTheme(theme,animate=false){
  const next=theme==='dark'?'dark':'light';
  const changed=next!==currentTheme;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(animate&&changed&&!reduced){
    document.documentElement.classList.add('theme-switching');
    clearTimeout(themeSwitchTimer);
    themeSwitchTimer=setTimeout(()=>{document.documentElement.classList.remove('theme-switching');},380);
  }
  currentTheme=next;
  try{localStorage.setItem(themeKey,currentTheme);}catch{}
  if(currentTheme==='dark')document.documentElement.dataset.theme='dark';
  else delete document.documentElement.dataset.theme;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',currentTheme==='dark'?'#110f1a':'#f8f7fb');
  const toggle=document.getElementById('theme-toggle');
  if(toggle){
    const dark=currentTheme==='dark';
    toggle.setAttribute('aria-pressed',String(dark));
    const label=dark?L('Switch to light mode','Pindah ke mode terang'):L('Switch to dark mode','Pindah ke mode gelap');
    toggle.setAttribute('aria-label',label);
    toggle.setAttribute('title',label);
  }
}
function applyChromeI18n(){
  document.documentElement.lang=currentLang;
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const fn=staticI18n[el.dataset.i18n];
    if(fn)el.textContent=fn();
  });
  document.querySelectorAll('[data-set-lang]').forEach(btnEl=>{
    btnEl.setAttribute('aria-pressed',String(btnEl.dataset.setLang===currentLang));
  });
  const navEl=document.querySelector('.site-head nav');
  if(navEl)navEl.setAttribute('aria-label',L('Main navigation','Navigasi utama'));
  const footerNav=document.querySelector('.footer-links');
  if(footerNav)footerNav.setAttribute('aria-label',L('Footer navigation','Navigasi footer'));
  const langGroup=document.querySelector('.header-lang-switch');
  if(langGroup)langGroup.setAttribute('aria-label',L('Language switch','Pilihan bahasa'));
  const prefs=document.querySelector('.header-prefs');
  if(prefs)prefs.setAttribute('aria-label',L('Display preferences','Preferensi tampilan'));
  applyTheme(currentTheme);
}
function isLiveMediaActive(){
  const audio=document.getElementById('exam-audio');
  const playingAudio=route==='listening'&&audio&&!audio.paused&&!audio.ended;
  const stopBtn=document.getElementById('stop');
  const recordingSpeech=route==='speaking'&&stopBtn&&!stopBtn.hidden;
  return Boolean(playingAudio||recordingSpeech);
}
function setLanguage(next){
  const normalized=next==='id'?'id':'en';
  if(normalized===currentLang)return;
  currentLang=normalized;
  try{localStorage.setItem(langKey,currentLang);}catch{}
  applyChromeI18n();
  setHeader();
  if(isLiveMediaActive()){
    showLockNotice(L('Interface language updated. Exam passages and audio stay in English.','Bahasa tampilan sudah diganti. Soal, bacaan, dan audio ujian tetap pakai bahasa Inggris.'));
    return;
  }
  render();
}
const keys = Object.keys(sections);
const parts = {listening:listeningParts, reading:readingParts};
const bank = Object.fromEntries(Object.entries(parts).map(([key,list])=>[key,list.flatMap(part=>part.questions)]));
const currentPart = {listening:0, reading:0};
const page = document.querySelector('main');
const storageKey = 'bandroom-academic-full-v2';
const previousStorageKey = 'bandroom-academic-mini-v1';
const empty = () => ({answers:{listening:{},reading:{}}, essays:['',''], done:{}, timers:{}});
const fullKey = 'bandroom-full-attempt-v1';
function readFull(){
  try {
    const active=JSON.parse(sessionStorage.getItem(fullKey)??localStorage.getItem(fullKey));
    return active?.status==='running'||active?.status==='finished'?active:null;
  } catch { return null; }
}
let full = readFull();
let state = empty();
try {
  const current = JSON.parse(sessionStorage.getItem(storageKey) ?? localStorage.getItem(storageKey));
  if (current) state = current;
  else {
    const previous = JSON.parse(localStorage.getItem(previousStorageKey));
    if (previous) {
      state.essays = previous.essays;
    }
  }
} catch {}
function saveFull(){ try{sessionStorage.setItem(fullKey,JSON.stringify(full));}catch{} }
function save(){
  try {
    if(full && state===full.data) saveFull();
    else sessionStorage.setItem(storageKey,JSON.stringify(state));
  } catch {}
}
const correctAnswer=(question,answer)=>PracticeScoring.correct(question,answer);
if(state.listeningPart1 !== listeningParts[0].audio){
  listeningParts[0].questions.forEach((_,index)=>{delete state.answers.listening[index];});
  delete state.done.listening;
  delete state.timers.listening;
  state.listeningPart1 = listeningParts[0].audio;
  save();
}
if(state.listeningPart2 !== listeningParts[1].audio){
  // The induction date in question 19 changed with the new recording.
  delete state.answers.listening[18];
  if(state.done.listening) delete state.timers.listening;
  delete state.done.listening;
  state.listeningPart2 = listeningParts[1].audio;
  save();
}
if(state.listeningPart3 !== listeningParts[2].audio){
  // The pilot size in question 23 changed with the new recording.
  delete state.answers.listening[22];
  if(state.done.listening) delete state.timers.listening;
  delete state.done.listening;
  state.listeningPart3 = listeningParts[2].audio;
  save();
}
if(state.listeningPart4 !== listeningParts[3].audio){
  // Ask only for the old responses whose keys changed with the new lecture.
  for(const index of [31,32,33,35,37]){
    if(!correctAnswer(bank.listening[index],state.answers.listening[index])) delete state.answers.listening[index];
  }
  if(state.done.listening) delete state.timers.listening;
  delete state.done.listening;
  state.listeningPart4 = listeningParts[3].audio;
  save();
}

delete state.ratings;
delete state.writingTaskSelfScores;
delete state.writingSubmitted;
delete state.writingTaskSubmitted;
delete state.done.writing;
delete state.done.speaking;
const practice=state;
const btn = (label, action, style='secondary') => '<button type="button" class="'+style+'" '+action+'>'+label+'</button>';
function partStart(key,index){
  return parts[key].slice(0,index).reduce((total,part)=>total+part.questions.length,0);
}
function countAnswers(key,start=0,end=bank[key].length){
  return Object.keys(state.answers[key]).filter(index=>Number(index)>=start&&Number(index)<end).length;
}
function showQuestion(key,question,i,done){
  const [prompt,options,answer,why]=question;
  const selection=state.answers[key][i];
  const hasOptions=typeof answer==='number';
  const expected=hasOptions?options[answer]:options[0];
  const feedback=hasOptions?why:answer;
  const instruction=!hasOptions&&why;
  const ok=done&&correctAnswer(question,selection);
  return `<fieldset lang="en" ${done?'disabled':''}><legend>${i+1}. ${prompt}</legend>
    ${hasOptions
    ?options.map((option,j)=>`<label class="option"><input type="radio" name="q${i}" data-answer="${i}" value="${j}" ${selection===j?'checked':''}> <span>${option}</span></label>`).join('')
    :`${instruction?`<p id="instruction-${i}" class="muted">${instruction}</p>`:''}<input class="short-answer" type="text" maxlength="100" autocomplete="off" spellcheck="false" data-answer="${i}" aria-label="${L('Answer','Jawaban')} ${i+1}" ${instruction?`aria-describedby="instruction-${i}"`:''}>`}
    ${done?`<div class="feedback ${ok?'correct':'incorrect'}"><div class="feedback-head"><span class="feedback-badge">${ok?L('✓ Correct','✓ Benar'):L('✕ Incorrect','✕ Kurang tepat')}</span><span class="feedback-expected">${L('Answer:','Jawaban:')} <strong>${expected}</strong></span></div><p class="feedback-why">${feedback}</p></div>`:''}
    </fieldset>`;
}
function showBookingForm(part,start,done){
  const [exampleLabel,exampleValue]=part.form.example;
  return `<p lang="en">Complete the form below. Write <strong>NO MORE THAN TWO WORDS AND/OR A NUMBER</strong> for each answer.</p>
    <table class="booking-form" lang="en">
      <thead><tr><th scope="col">Booking detail</th><th scope="col">Information</th></tr></thead>
      <tbody><tr><th scope="row">${exampleLabel}</th><td>${exampleValue}</td></tr>
      ${part.questions.map((question,index)=>{
        const [prompt,answers,clue]=question;
        const i=start+index;
        const prefix=part.form.prefixes[index];
        const ok=done&&correctAnswer(question,state.answers.listening[i]);
        return `<tr><th scope="row">${prompt}</th><td>
          <label class="booking-entry"><strong>${i+1}.</strong>${prefix?`<span>${prefix}</span>`:''}
          <input class="short-answer" type="text" maxlength="100" autocomplete="off" spellcheck="false" data-answer="${i}" aria-label="${i+1}. ${prompt}" ${done?'disabled':''}></label>
          ${done?`<div class="feedback ${ok?'correct':'incorrect'}"><div class="feedback-head"><span class="feedback-badge">${ok?L('✓ Correct','✓ Benar'):L('✕ Incorrect','✕ Kurang tepat')}</span><span class="feedback-expected">${L('Answer:','Jawaban:')} <strong>${answers[0]}</strong></span></div><p class="feedback-why" lang="en">${clue}</p></div>`:''}
          </td></tr>`;
      }).join('')}</tbody>
    </table>`;
}
const words=PracticeScoring.words;
const taskRoutes=['writing-task-1','writing-task-2'];
let taskMode=-1;
const speakingResponses=new Map();
const speakingAttemptId=()=>state===full?.data?full.id:'single';
const speakingEntries=()=>speakingResponses.get(speakingAttemptId())||[];
const writingCopy=[
  {
    label:'Task 1',minutes:20,
    prompt:'The table shows the percentage of commuters who used three modes of transport in a city in 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    table:'<table><thead><tr><th>Mode</th><th>2010</th><th>2020</th></tr></thead><tbody><tr><th>Car</th><td>62%</td><td>48%</td></tr><tr><th>Public transport</th><td>28%</td><td>34%</td></tr><tr><th>Cycling</th><td>10%</td><td>18%</td></tr></tbody></table>'
  },
  {
    label:'Task 2',minutes:40,
    prompt:'Some people believe that cities should make public transport free for everyone. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples.'
  }
];
const safeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const displayBand=value=>PracticeScoring.half(value).toFixed(1);
const historyKey='prepnest-result-history-v1';
let displayedResult;
const singleResults=new Map();
const attemptProfiles=new Map();
const referralSources=['Social media','Website','Friend or family','Campus','Company','Other'];
const singleAttemptName=()=>attemptProfiles.get(taskMode>=0?taskRoutes[taskMode]:route)?.name;
function storedResults(){
  try{
    const items=JSON.parse(localStorage.getItem(historyKey)||'[]');
    return Array.isArray(items)?items.filter(item=>item?.id&&Array.isArray(item.skills)):[];
  }catch{return [];}
}
function writeHistory(items){
  try{localStorage.setItem(historyKey,JSON.stringify(items));return true;}
  catch{return false;}
}
function trResultStr(str){
  if(!isId()||!str)return str;
  let out=String(str);
  Object.entries(cefrIdNames).forEach(([en,id])=>{out=out.replaceAll(en,id);});
  const exact={
    'Overall IELTS Band':'Band IELTS Keseluruhan',
    'Assessment status':'Status penilaian',
    'Quick Test estimate':'Estimasi Quick test',
    'Estimated IELTS Band':'Estimasi Band IELTS',
    'IELTS Band':'Band IELTS',
    'Insufficient evidence':'Belum cukup bukti',
    'Not assessed':'Tidak dinilai',
    'No answer':'Belum dijawab',
    'Recording or transcript unclear':'Rekaman atau transkrip kurang jelas',
    'Too short to evaluate':'Jawaban terlalu singkat untuk dinilai',
    'Based on 40-question objective scoring mapped to IELTS Band and CEFR.':'Berdasarkan skor objektif 40 soal yang dipetakan ke skala Band IELTS dan CEFR.',
    'System did not detect enough clear audio or text. Not scored as 0.':'Audio atau teks belum cukup jelas terbaca sistem, jadi tidak dihitung 0.',
    'Estimated IELTS Band and CEFR based on practice evaluation (practice estimate only).':'Estimasi Band IELTS dan CEFR berdasarkan hasil latihan (hanya perkiraan latihan).',
    'Insufficient evidence: no clear Speaking recording was captured.':'Belum cukup bukti: belum ada rekaman Speaking yang terdengar jelas.',
    'Insufficient evidence: recording or transcript could not be evaluated reliably.':'Belum cukup bukti: rekaman atau transkrip belum bisa dinilai dengan akurat.',
    'Estimated IELTS Band and CEFR from prompt relevance, structure, vocabulary fit, and grammar (practice estimate only).':'Estimasi Band IELTS dan CEFR dari relevansi topik, struktur, pilihan kata, dan grammar (hanya perkiraan latihan).',
    'Insufficient evidence: write at least 20 words to receive rubric feedback.':'Belum cukup bukti: tulis minimal 20 kata untuk mendapat evaluasi.',
    'Estimated IELTS Band and CEFR from your Quick Test section. Complete a 40-question set for a full benchmark.':'Estimasi Band IELTS dan CEFR dari sesi Quick test. Coba paket 40 soal untuk gambaran yang lebih lengkap.',
    'Estimated IELTS Band and CEFR from your completed items.':'Estimasi Band IELTS dan CEFR dari soal yang sudah kamu kerjakan.',
    'Try Speaking again in a quiet place with a working microphone so enough clear speech is captured.':'Coba rekam Speaking lagi di tempat yang lebih tenang agar suaramu terekam jelas.',
    'Answer the exact question first before adding personal stories, then back it up with a reason.':'Langsung jawab inti pertanyaannya dulu sebelum bercerita, lalu tambahkan alasan.',
    'Keep all parts of your answer focused on what the question asks and add a concrete example.':'Jaga agar jawabanmu tetap nyambung dengan pertanyaan dan beri contoh nyata.',
    'Try answering all three Speaking parts with direct reasons and real examples.':'Coba jawab ketiga bagian Speaking dengan alasan yang jelas dan contoh nyata.',
    'Maintain direct topic relevance and expand Part 3 answers with comparisons and examples.':'Jaga relevansi topik dan kembangkan jawaban Part 3 dengan perbandingan serta contoh.',
    'Use each paragraph to develop one main idea with a reason, comparison, or example.':'Gunakan tiap paragraf untuk satu ide utama yang didukung alasan, perbandingan, atau contoh.',
    'Address the exact prompt requirements and include relevant supporting details.':'Jawab sesuai poin yang diminta di soal dan tambahkan detail pendukung yang relevan.',
    'This practice test does not assess pronunciation.':'Latihan ini tidak menilai pelafalan (pronunciation).',
    'Submit an answer to get feedback here.':'Kirim jawaban dulu untuk melihat masukan di sini.',
    'Recording or transcript was not clear enough to evaluate this category.':'Rekaman atau transkrip belum cukup jelas untuk menilai aspek ini.',
    'Answer the question directly, then connect ideas with reasons or examples.':'Jawab pertanyaannya langsung, lalu sambungkan dengan alasan atau contoh.',
    'Answer the question directly, then explain your point or give an example.':'Jawab pertanyaannya langsung, lalu jelaskan poinmu atau beri contoh.',
    'Expand beyond repeating the question with specific reasons and personal or real-world examples.':'Jangan hanya mengulang pertanyaan, kembangkan dengan alasan spesifik dan contoh nyata.',
    'Choose words and synonyms that match the prompt context rather than generic difficult words.':'Pilih kosakata dan sinonim yang pas dengan konteks, daripada kata sulit yang kurang cocok.',
    'Choose words that fit your point and vary wording where it helps.':'Pilih kata yang sesuai poinmu dan variasikan seperlunya.',
    'Check V1/V2/V3 verb forms for the time context and link ideas cleanly.':'Perhatikan bentuk kata kerja (V1/V2/V3) sesuai konteks waktunya dan hubungkan kalimat dengan rapi.',
    'Summarize the main trends and compare the most important figures.':'Ringkas tren utamanya dan bandingkan angka-angka yang paling menonjol.',
    'State your position and support it with a reason and an example.':'Sampaikan posisimu dengan jelas lalu dukung dengan alasan dan contoh.',
    'Give each paragraph a main point and connect it to the next.':'Beri satu ide pokok di tiap paragraf dan hubungkan ke paragraf berikutnya.',
    'on-topic':'sesuai topik',
    'partially on-topic':'sebagian sesuai topik',
    'off-topic':'di luar topik',
    'insufficient evidence':'belum cukup bukti'
  };
  if(exact[out])return exact[out];
  out=out.replace(/Estimated IELTS Band/g,'Estimasi Band IELTS')
    .replace(/Estimated band/g,'Estimasi band')
    .replace(/IELTS Band/g,'Band IELTS')
    .replace(/Insufficient evidence/g,'Belum cukup bukti')
    .replace(/on-topic/g,'sesuai topik')
    .replace(/partially on-topic/g,'sebagian sesuai topik')
    .replace(/off-topic/g,'di luar topik');
  return out;
}
function trResultType(type){
  if(!isId()||!type)return type;
  if(type==='Full Test')return 'Full test';
  if(type==='Quick Test')return 'Quick test';
  return type.replace('Single Skill','Latihan per bagian');
}
function assessmentDetails(groups){
  if(!groups.length)return '';
  return `<details class="result-details"><summary>${L('View assessment details','Lihat detail penilaian')}</summary>
    ${groups.map(group=>`${group.title?`<h3>${safeText(group.title)}</h3>`:''}
      <dl>${group.items.map(item=>`<div><dt>${safeText(isId()?(criterionIdLabels[item.label]||item.label):item.label)} <strong>${safeText(trResultStr(item.status))}</strong></dt>
        <dd>${safeText(trResultStr(item.note))}</dd></div>`).join('')}</dl>`).join('')}</details>`;
}
function writingDraft(index){
  return taskMode<0?state.essays[index]:state.writingTaskDrafts?.[index]||'';
}
async function writingAssessmentAsync(data,mode,taskIndices=mode<0?[0,1]:[mode]){
  const drafts=taskIndices.map(index=>({index,text:mode<0?data.essays[index]:data.writingTaskDrafts?.[index]||''}));
  const scorable=drafts.filter(item=>PracticeScoring.words(item.text)>=PracticeScoring.config.minimumSample);
  let sims=null;
  if(scorable.length){
    sims=await SpeakingPractice.scoreSimilarity(scorable.map(item=>({
      prompt:writingCopy[item.index]?.prompt||'',
      answer:item.text
    })));
  }
  let simCursor=0;
  const tasks=drafts.map(({index,text})=>{
    const enough=PracticeScoring.words(text)>=PracticeScoring.config.minimumSample;
    const sim=enough&&Array.isArray(sims)?sims[simCursor++]:null;
    return {index,...PracticeScoring.writing(text,index,sim)};
  });
  return {tasks,band:taskIndices.length===2?PracticeScoring.writingBand(tasks.map(task=>task.score)):tasks[0]?.score??null};
}
function writingAssessment(data,mode,taskIndices=mode<0?[0,1]:[mode]){
  const tasks=taskIndices.map(index=>({index,...PracticeScoring.writing(
    mode<0?data.essays[index]:data.writingTaskDrafts?.[index]||'',index)}));
  return {tasks,band:taskIndices.length===2?PracticeScoring.writingBand(tasks.map(task=>task.score)):tasks[0]?.score??null};
}
async function assessmentAsync(data,key,mode,id,modeCfg=testConfigs.full){
  if(bank[key]){
    const qList=modeCfg.parts[key].map(idx=>parts[key][idx]).flatMap(part=>part.questions);
    return {key,...PracticeScoring.objective(key,qList,data.answers[key])};
  }
  if(key==='writing')return {key,...await writingAssessmentAsync(data,mode,mode<0?modeCfg.writingTasks:[mode])};
  const rawResponses=[...(speakingResponses.get(id)||[])];
  const promptById=new Map((modeCfg.speakingPrompts||[]).filter(p=>p?.id).map(p=>[p.id,p]));
  const scorableIdx=[];
  const pairs=[];
  rawResponses.forEach((entry,idx)=>{
    if(entry?.text&&entry.confirmed&&!entry.disputed&&entry.quality!=='limited'){
      const p=(entry.questionId&&promptById.get(entry.questionId))||modeCfg.speakingPrompts[idx];
      if(p?.text){
        scorableIdx.push(idx);
        pairs.push({prompt:p.text,answer:entry.text});
      }
    }
  });
  if(pairs.length){
    const sims=await SpeakingPractice.scoreSimilarity(pairs);
    if(Array.isArray(sims)){
      scorableIdx.forEach((idx,sIdx)=>{
        if(Number.isFinite(sims[sIdx]))rawResponses[idx]={...rawResponses[idx],semanticScore:sims[sIdx]};
      });
    }
  }
  const result=PracticeScoring.speaking(rawResponses,modeCfg.speakingPrompts);
  speakingResponses.delete(id);
  return {key,...result,band:result.score};
}
function assessment(data,key,mode,id,modeCfg=testConfigs.full){
  if(bank[key]){
    const qList=modeCfg.parts[key].map(idx=>parts[key][idx]).flatMap(part=>part.questions);
    return {key,...PracticeScoring.objective(key,qList,data.answers[key])};
  }
  if(key==='writing')return {key,...writingAssessment(data,mode,mode<0?modeCfg.writingTasks:[mode])};
  const result=PracticeScoring.speaking(speakingResponses.get(id)||[],modeCfg.speakingPrompts);
  speakingResponses.delete(id);
  return {key,...result,band:result.score};
}
function resultSnapshot({id=crypto.randomUUID(),name='',type,skills,retake}){
  return {id,name,date:new Date().toISOString(),type,skills,retake,
    version:PracticeScoring.config.version,questionVersion:PracticeScoring.config.questionVersion,
    overall:type==='Full Test'?PracticeScoring.overall(skills.map(skill=>skill.band)):null};
}
function publishDevDiagnostics(result){
  if(!result?.skills)return;
  const speakingSkill=result.skills.find(s=>s.key==='speaking'&&s.devDiagnostics);
  if(!speakingSkill)return;
  const payload={resultId:result.id,type:result.type,date:result.date,speaking:speakingSkill.devDiagnostics};
  try{
    window.__NEXXAM_DEV_DIAGNOSTICS__=payload;
    console.info('[nexxam:dev-diagnostics]',payload);
  }catch{}
}
function nexxamScorePlaque(view){
  const scoreHtml=view.estimatedBand
    ?`<strong class="plaque-score" data-band-target="${view.estimatedBand}">${view.estimatedBand}</strong>`
    :`<strong class="plaque-score">${safeText(trResultStr(view.heroValue))}</strong>`;
  const subHtml=safeText(trResultStr(view.heroUnit||''));
  const basisHtml=view.heroBasis?`<span class="plaque-basis">${safeText(trResultStr(view.heroBasis))}</span>`:'';
  return `<div class="certificate-plaque" aria-label="${L('Overall result summary','Ringkasan hasil keseluruhan')}">
    <svg class="plaque-waves" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M22 36 C48 16, 78 44, 108 14" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
      <path d="M18 62 C48 42, 78 70, 112 40" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
      <path d="M22 88 C50 68, 82 94, 114 66" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
    </svg>
    <span class="plaque-kicker">${safeText(trResultStr(view.heroKicker||'Practice result'))}</span>
    ${scoreHtml}
    <span class="plaque-cefr">${subHtml}</span>
    ${basisHtml}
  </div>`;
}
const relevanceLabelMap={'on-topic':'On-topic','partially on-topic':'Partially on-topic','off-topic':'Off-topic','insufficient evidence':'Insufficient evidence'};
const relevanceIdMap={'on-topic':'Sesuai topik','partially on-topic':'Sebagian sesuai topik','off-topic':'Di luar topik','insufficient evidence':'Belum cukup bukti'};
const relevanceClassMap={'on-topic':'is-on-topic','partially on-topic':'is-partial','off-topic':'is-off-topic','insufficient evidence':'is-insufficient'};
function overview(result){
  if(!result)return `<header class="page-head"><h1>${L('Result Overview','Ringkasan Hasil')}</h1></header><section class="panel"><p>${L('No result is open.','Belum ada hasil yang dibuka.')}</p>${btn(L('Results history','Riwayat hasil'),'data-go="results"')}${btn(L('Practice','Latihan'),'data-go="practice"','primary')}</section>`;
  const saved=storedResults().some(item=>item.id===result.id);
  const view=ResultPresentation.overview(result);
  const speakingRetake=view.skills.some(skill=>skill.key==='speaking'&&!skill.band);
  const cefrScale=[
    {range:'< 4.0',code:'A2',label:'Elementary'},
    {range:'4.0–5.0',code:'B1',label:'Intermediate'},
    {range:'5.5–6.5',code:'B2',label:'Upper Intermediate'},
    {range:'7.0–8.0',code:'C1',label:'Advanced'},
    {range:'8.5–9.0',code:'C2',label:'Proficient'}
  ];
  const achievedCode=view.overallCefr?.code||null;
  const formattedDate=new Date(result.date).toLocaleDateString(isId()?'id-ID':'en-GB',{day:'2-digit',month:'short',year:'numeric'});
  publishDevDiagnostics(result);
  const summaryCard=(view.primaryQuote||view.primaryTip)?`<section class="result-evidence-card stagger-item" style="--stagger:1" aria-label="${L('Key response evidence and next step','Cuplikan jawaban utama dan langkah berikutnya')}">
    ${view.primaryQuote?`<div class="result-evidence-row"><span class="result-evidence-label">${L('Response evidence','Cuplikan jawaban')} · Part ${view.primaryQuote.part} · ${safeText((isId()?relevanceIdMap:relevanceLabelMap)[view.primaryQuote.status]||view.primaryQuote.status)}</span><p class="evidence-quote">“${safeText(view.primaryQuote.quote)}”</p></div>`:''}
    ${view.primaryTip?`<div class="result-evidence-row"><span class="result-evidence-label">${L('What to practise next','Fokus latihan berikutnya')}</span><p class="evidence-tip">${safeText(trResultStr(view.primaryTip))}</p></div>`:''}
  </section>`:'';
  return `<section class="certificate-sheet stagger-item" style="--stagger:0" aria-label="${L('Test result summary','Ringkasan hasil tes')}">
      <div class="certificate-hero">
        <div class="certificate-proclamation">
          <div class="certificate-brand-row"><img src="nexxam-symbol.webp" alt="" width="32" height="32"><span>nexxam</span></div>
          <p class="eyebrow">${L('IELTS Academic Practice · Prediction Assessment','Latihan IELTS Academic · Estimasi Skor')}</p>
          <h1>${safeText(result.name||L('Participant','Peserta'))}</h1>
          <p class="certificate-subtitle">${L('has completed the','telah menyelesaikan sesi')} <strong>${safeText(trResultType(result.type))}</strong>${L(' assessment:',':')}</p>
          <ul class="certificate-completed" aria-label="${L('Completed sections','Bagian yang diselesaikan')}">
            ${view.skills.map(skill=>`<li class="${skill.barPercent>0?'':'is-incomplete'}"><span class="check-mark" aria-hidden="true">${skill.barPercent>0?'✓':'-'}</span>${safeText(skill.title)}</li>`).join('')}
          </ul>
          <p class="certificate-meta">${L('Issued','Diterbitkan')} ${safeText(formattedDate)} · ${L('Reference','Referensi')} ${safeText(view.certificateCode)}</p>
        </div>
        ${nexxamScorePlaque(view)}
      </div>
      <div class="certificate-band-section">
        <div class="cefr-block">
          <h2>${view.overallCefr?L('IELTS Band &amp; CEFR Reference','Referensi Band IELTS &amp; CEFR'):L('Skill Score Breakdown','Rincian Skor per Bagian')}</h2>
          <div class="cefr-grid" role="table" aria-label="${L('IELTS Band to CEFR equivalence','Kesetaraan Band IELTS dan CEFR')}">
            <div class="cefr-label" role="rowheader">IELTS Band</div>
            ${cefrScale.map(t=>`<div class="cefr-cell ${achievedCode&&t.code===achievedCode?'is-active':''}" role="cell">${t.range}</div>`).join('')}
            <div class="cefr-label" role="rowheader">${L('CEFR Level','Level CEFR')}</div>
            ${cefrScale.map(t=>`<div class="cefr-cell ${achievedCode&&t.code===achievedCode?'is-active':''}" role="cell"><strong>${t.code}</strong><span>${isId()?(cefrIdLabels[t.label]||t.label):t.label}</span></div>`).join('')}
          </div>
        </div>
        <div class="skill-bars-card ${view.skills.length===1?'is-single':''}">
          ${view.skills.map((skill,idx)=>{
            const pct=Math.max(0,Math.min(100,skill.barPercent));
            const valueHtml=skill.isInsufficient
              ?safeText(trResultStr(skill.barValue))
              :`Band <span data-band-target="${skill.bandValue}">${safeText(skill.barValue)}</span>`;
            return `<article class="skill-bar-item stagger-item" data-bar-idx="${idx%4}" style="--stagger:${idx+1}">
              <div class="skill-bar-head">
                <h3>${safeText(skill.title)}</h3>
                <span class="skill-bar-value ${skill.isInsufficient?'is-status':''}">${valueHtml}</span>
              </div>
              <div class="skill-bar-track" aria-hidden="true">
                <div class="skill-bar-fill" style="width:${pct}%" data-bar-target="${pct}"></div>
              </div>
              <div class="skill-bar-foot">
                <span class="skill-bar-sub">${safeText(trResultStr(skill.cefr?skill.cefr.name:skill.barSublabel))}</span>
              </div>
            </article>`;
          }).join('')}
        </div>
      </div>
    </section>
    ${summaryCard}
    <section class="result-toolbar stagger-item" style="--stagger:2" aria-label="${L('Result actions','Tindakan hasil')}">
      <div class="result-toolbar-main">
        <div class="result-toolbar-primary">
          ${btn(L('Download Certificate PDF','Unduh Sertifikat PDF'),'data-result-action="pdf"','primary')}
          ${speakingRetake?btn(L('Retake Speaking','Ulangi Speaking'),'data-result-action="retake-speaking"','secondary'):btn(L('Practice again','Latihan lagi'),'data-result-action="retake"','secondary')}
        </div>
        <details class="result-more-menu" id="result-more-menu">
          <summary class="secondary result-more-trigger">${L('More','Lainnya')} <span class="more-caret" aria-hidden="true">▾</span></summary>
          <div class="result-more-popover" role="menu" aria-label="${L('More result actions','Opsi hasil lainnya')}">
            ${speakingRetake&&view.full?`<button type="button" class="result-more-item" role="menuitem" data-result-action="retake">${L('Practice again · ','Latihan lagi · ')+safeText(trResultType(result.type))}</button>`:''}
            <button type="button" class="result-more-item" role="menuitem" data-result-action="${saved?'remove':'save'}">${saved?L('Remove saved result','Hapus dari tersimpan'):L('Save result','Simpan hasil')}</button>
            <button type="button" class="result-more-item" role="menuitem" data-result-action="share">${L('Share','Bagikan')}</button>
            <button type="button" class="result-more-item" role="menuitem" data-result-action="copy">${L('Copy summary','Salin ringkasan')}</button>
            <button type="button" class="result-more-item" role="menuitem" data-go="results">${L('Results history','Riwayat hasil')}</button>
            <button type="button" class="result-more-item" role="menuitem" data-go="home">${L('Home','Beranda')}</button>
          </div>
        </details>
      </div>
      <p id="result-status" class="result-inline-status" role="status">${saved?L('Saved in this browser.','Tersimpan di browser ini.'):''}</p>
    </section>
    <details class="panel evaluation-drawer stagger-item" style="--stagger:3">
      <summary>${L('Show detailed evaluation','Lihat evaluasi lengkap')}</summary>
      <div class="evaluation-body">
        ${view.feedback.length?`<div class="result-feedback"><h3>${L('What to practise next','Fokus latihan berikutnya')}</h3>
          <ul>${view.feedback.map(skill=>`<li>${view.full?`<strong>${skill.title}.</strong> `:''}${safeText(trResultStr(skill.feedback))}</li>`).join('')}</ul></div>`:''}
        <div class="result-grid overview-grid">${view.skills.map(skill=>{
          const review=skill.hasReview&&(result.id===full?.id?'review-'+skill.key:
            practice.done[skill.key]&&singleResults.get(skill.key)?.id===result.id?skill.key:'');
          const perQuestionHtml=skill.questionStatuses?.length
            ?`<details class="result-details"><summary>${L('Per-question relevance','Relevansi per soal')}</summary><ul class="question-status-list">${skill.questionStatuses.map(q=>`<li class="question-status-row"><div class="question-status-head"><strong>Q${q.index} · Part ${q.part}</strong><span class="relevance-tag ${relevanceClassMap[q.relevanceStatus]||'is-insufficient'}">${safeText((isId()?relevanceIdMap:relevanceLabelMap)[q.relevanceStatus]||q.relevanceStatus)}</span></div>${q.quote?`<p class="question-status-quote">“${safeText(q.quote)}”</p>`:''}</li>`).join('')}</ul></details>`:'';
          return `<section class="panel result result-skill">
            <h3>${skill.title}</h3>
            <div class="skill-score">${skill.isInsufficient?`<strong>${safeText(trResultStr(skill.barValue))}</strong>`:`<strong>Band ${safeText(skill.barValue)}</strong>`}<span>${safeText(trResultStr(skill.cefr?skill.cefr.name:skill.status))}</span></div>
            ${skill.caption?`<p class="result-caption">${safeText(trResultStr(skill.caption))}</p>`:''}
            ${perQuestionHtml}
            ${assessmentDetails(skill.details)}
            ${review?btn(L('Review answers','Lihat pembahasan'),'data-go="'+review+'"','quiet-button'):''}
          </section>`;
        }).join('')}</div>
      </div>
    </details>
    <section class="panel result-bottom-next stagger-item" style="--stagger:4" aria-label="${L('Next step','Langkah berikutnya')}">
      <div class="result-bottom-copy">
        <p class="eyebrow">${L('All done','Selesai')}</p>
        <h2>${L('Ready for your next test?','Mau lanjut latihan berikutnya?')}</h2>
        <p class="muted">${L('Head back to the Practice hub to choose another Full test, Quick test, or single skill.','Kembali ke halaman Latihan untuk pilih Full test, Quick test, atau skill lainnya.')}</p>
      </div>
      <div class="result-bottom-actions">
        ${btn(L('Next · Choose test','Lanjut · Pilih tes')+' <span class="cta-arrow" aria-hidden="true">→</span>','data-go="practice"','primary home-cta')}
      </div>
    </section>`;
}
function results(){
  const items=storedResults();
  return `<header class="page-head"><h1>${L('Results history','Riwayat hasil')}</h1><p>${L('Saved results are available on this browser and device. Clearing browser data can remove them.','Hasil yang disimpan hanya ada di browser dan perangkat ini. Membersihkan data browser bisa menghapus riwayat.')}</p></header>
    <div class="actions">${displayedResult?btn(L('Open latest result','Buka hasil terbaru'),'data-go="overview"','primary'):''}
    ${btn(L('Go to practice','Ke halaman latihan'),'data-go="practice"')}
    ${items.length?btn(L('Clear history','Hapus semua riwayat'),'data-result-action="clear"'):''}</div>
    ${items.length?`<ul class="panel history-list">${items.map(item=>`<li><span><strong>${safeText(trResultType(item.type))}</strong> · ${safeText(new Date(item.date).toLocaleString(isId()?'id-ID':'en-GB'))}${item.name?' · '+safeText(item.name):''}</span>
    ${btn(L('Open','Buka'),'data-result-id="'+safeText(item.id)+'"')}${btn(L('Delete','Hapus'),'data-delete-id="'+safeText(item.id)+'"')}</li>`).join('')}</ul>`:`<p>${L('No saved results yet.','Belum ada hasil yang tersimpan.')}</p>`}
    <p id="result-status" role="status"></p>`;
}
async function resultAction(action){
  if(action==='clear'){
    const ok=await askWebConfirm({
      title:L('Clear results history?','Hapus semua riwayat hasil?'),
      message:L('All saved results on this browser will be deleted.','Semua hasil yang tersimpan di browser ini bakal ikut terhapus.'),
      confirmLabel:L('Yes, clear all','Ya, hapus semua'),
      cancelLabel:L('Cancel','Batal'),
      danger:true
    });
    if(ok&&writeHistory([]))render();
    return;
  }
  if(!displayedResult)return;
  const result=displayedResult;
  const announce=message=>{const el=document.getElementById('result-status');if(el)el.textContent=message;};
  if(action==='retake'||action==='retake-speaking'){
    startRetake(action==='retake-speaking'?'speaking':result.retake);
  }else if(action==='save'||action==='remove'){
    const items=storedResults().filter(item=>item.id!==result.id);
    if(action==='save')items.unshift(result);
    if(writeHistory(items)){render();if(action==='remove')announce(L('Saved result removed.','Hasil tersimpan dihapus.'));}
    else announce(L('This browser could not update saved results.','Browser ini gagal memperbarui hasil tersimpan.'));
  }else if(action==='decline'){
    announce(L('This result will stay open for this session.','Hasil ini tetap terbuka selama sesi ini.'));
  }else{
    ResultExport.run(action,result,announce);
  }
}
const agreedTargets=new Set();
function askWebConfirm({title=L('Are you sure?','Yakin ingin melanjutkan?'),message='',confirmLabel=L('Confirm','Konfirmasi'),cancelLabel=L('Cancel','Batal'),danger=false}={}){
  const dialog=document.getElementById('confirm-modal');
  if(!dialog||typeof dialog.showModal!=='function')return Promise.resolve(true);
  document.getElementById('confirm-title').textContent=title;
  document.getElementById('confirm-message').textContent=message;
  const cancelBtn=document.getElementById('confirm-cancel');
  const acceptBtn=document.getElementById('confirm-accept');
  cancelBtn.textContent=cancelLabel;
  acceptBtn.textContent=confirmLabel;
  acceptBtn.classList.toggle('is-danger',!!danger);
  return new Promise(resolve=>{
    let settled=false;
    const done=val=>{
      if(settled)return;
      settled=true;
      cancelBtn.onclick=null;
      acceptBtn.onclick=null;
      dialog.oncancel=null;
      dialog.onclick=null;
      if(dialog.open)dialog.close();
      resolve(val);
    };
    cancelBtn.onclick=()=>done(false);
    acceptBtn.onclick=()=>done(true);
    dialog.oncancel=e=>{e.preventDefault();done(false);};
    dialog.onclick=e=>{if(e.target===dialog)done(false);};
    dialog.showModal();
    cancelBtn.focus();
  });
}
function sessionMinutesFor(next){
  if(next==='full')return 164;
  if(next==='quick')return 50;
  if(next==='writing-task-1')return writingCopy[0].minutes;
  if(next==='writing-task-2')return writingCopy[1].minutes;
  return sections[next]?.time||30;
}
function startForm(next){
  const isQuick=next==='quick',isFull=next==='full';
  const totalMin=sessionMinutesFor(next);
  const label=isQuick?L('Quick Test','Quick test'):isFull?L('Full Test','Full test'):taskMode>=0?'Writing · Task '+(taskMode+1):sections[route].title;
  const durationCopy=isFull?L('2 hours 44 minutes (164 minutes)','2 jam 44 menit (164 menit)'):`${totalMin} ${L('minutes','menit')}`;
  const breakdown=isFull?L('Listening 30m · Reading 60m · Writing 60m · Speaking 14m','Listening 30 mnt · Reading 60 mnt · Writing 60 mnt · Speaking 14 mnt'):
    isQuick?L('Listening 10m · Reading 15m · Writing 20m · Speaking 5m','Listening 10 mnt · Reading 15 mnt · Writing 20 mnt · Speaking 5 mnt'):
    taskMode>=0?writingCopy[taskMode].label+' · '+writingCopy[taskMode].minutes+' '+L('minutes','menit'):
    sectionDetail(route);
  const writingSwitch=['writing','writing-task-1','writing-task-2'].includes(next)
    ?`<nav class="parts exam-parts" aria-label="${L('Writing practice modes','Mode latihan Writing')}">${[
      [L('Full Writing · 60 min','Full Writing · 60 mnt'),'writing',-1],['Task 1 · 20 '+L('min','mnt'),'writing-task-1',0],['Task 2 · 40 '+L('min','mnt'),'writing-task-2',1]
    ].map(([tLabel,path,mode])=>btn(tLabel,'data-go="'+path+'" '+(mode===taskMode?'aria-current="page"':''))).join('')}</nav>`:'';
  const agreed=agreedTargets.has(next);

  if(!agreed){
    return `<header class="page-head stagger-item" style="--stagger:0"><p class="eyebrow">${L('Step 1 of 2 · Before You Begin','Langkah 1 dari 2 · Sebelum Mulai')}</p><h1>${label}</h1><p>${breakdown}</p></header>
      ${writingSwitch}
      <section class="panel start-form panel-reveal" aria-label="${L('Session rules and timing notice','Aturan sesi dan ketentuan waktu')}">
        <div class="start-briefing">
          <div class="start-briefing-badge"><strong>${durationCopy}</strong><span>${L('Timed session','Sesi berbatas waktu')}</span></div>
          <div class="start-warning-box" role="note">
            <p class="start-warning-title">${L('Please read before starting','Baca sebentar sebelum mulai')}</p>
            <ul>
              <li>${L(`This ${isFull||isQuick?'test':'practice'} runs on a strict <strong>${durationCopy}</strong> timer once started.`,`${isFull||isQuick?'Tes':'Latihan'} ini berjalan dengan timer <strong>${durationCopy}</strong> secara penuh setelah dimulai.`)}</li>
              <li>${L('Header navigation (Home, Practice, Results, Back/Forward) will be <strong>locked</strong> until you finish or choose <strong>Cancel &amp; exit</strong>.','Navigasi atas (Beranda, Latihan, Hasil, serta tombol kembali) akan <strong>dikunci</strong> sampai selesai atau kamu memilih <strong>Batalkan &amp; keluar</strong>.')}</li>
              <li>${L('Speaking transcripts reflect your spoken voice directly and cannot be manually edited.','Transkrip Speaking merekam suaramu secara langsung dan tidak bisa diedit manual.')}</li>
            </ul>
          </div>
        </div>
        <div class="actions start-actions">
          <button type="button" class="primary" data-agree="${next}">${L('I agree &amp; continue','Setuju &amp; lanjutkan')}</button>
          ${btn(L('Back to practice','Kembali ke latihan'),'data-go="practice"','quiet-button')}
        </div>
      </section>`;
  }

  return `<header class="page-head stagger-item" style="--stagger:0"><p class="eyebrow">${L('Step 2 of 2 · Candidate Details','Langkah 2 dari 2 · Data Peserta')}</p><h1>${label}</h1><p>${durationCopy} · ${L('Navigation locks once you start','Navigasi dikunci begitu kamu mulai')}</p></header>
    <form id="attempt-start" class="panel start-form panel-reveal" data-next="${next}">
      <div class="bio-grid">
        <div><label for="attempt-name">${L('Candidate name','Nama peserta')}</label>
          <input id="attempt-name" name="participant" maxlength="80" autocomplete="name" required placeholder="${L('Full name for your result','Nama lengkap untuk hasilmu')}"></div>
        <div><label for="attempt-referral">${L('How did you hear about nexxam?','Dari mana kamu tahu nexxam?')}</label>
          <select id="attempt-referral" name="referral" required>
            <option value="">${L('Select an option','Pilih salah satu')}</option>
            ${referralSources.map(source=>`<option value="${source}">${isId()?(referralIdLabels[source]||source):source}</option>`).join('')}
          </select></div>
        <div><label for="attempt-phone">${L('Phone number','Nomor telepon')} <span class="muted">${L('Optional','Opsional')}</span></label>
          <input id="attempt-phone" name="phone" type="tel" autocomplete="tel" maxlength="32" placeholder="+62 ..."></div>
        <div><label for="attempt-social">${L('Social media','Media sosial')} <span class="muted">${L('Optional','Opsional')}</span></label>
          <input id="attempt-social" name="social" maxlength="160" placeholder="${L('@username or link','@username atau tautan')}"></div>
        <div id="attempt-organization-field" hidden><label for="attempt-organization">${L('Campus or company name','Nama kampus atau perusahaan')} <span class="muted">${L('Optional','Opsional')}</span></label>
          <input id="attempt-organization" name="organization" autocomplete="organization" maxlength="120" disabled placeholder="${L('University or organization','Universitas atau organisasi')}"></div>
      </div>
      <p class="muted form-note">${L('Only your name appears on your Result Overview and Certificate PDF. Other details stay local to this tab.','Hanya namamu yang muncul di Ringkasan Hasil dan Sertifikat PDF. Data lain tersimpan lokal di tab ini saja.')}</p>
      <div class="actions start-actions">
        <button class="primary" type="submit">${isQuick?L('Start quick test','Mulai Quick test'):isFull?L('Start full test','Mulai Full test'):L('Start timed practice','Mulai latihan')}</button>
        <button type="button" class="quiet-button" data-unagree="${next}">${L('Back to rules','Kembali ke aturan')}</button>
      </div>
    </form>`;
}
const testConfigs={
  full:{
    label:'Full Test',
    navLabel:'Full test',
    inProgress:'Full test in progress',
    times:{listening:30,reading:60,writing:60,speaking:14},
    details:{listening:'4 recordings · 40 questions',reading:'3 passages · 40 questions',writing:'2 writing tasks',speaking:'3 speaking parts'},
    parts:{listening:[0,1,2,3],reading:[0,1,2]},
    writingTasks:[0,1],
    speakingPrompts
  },
  quick:{
    label:'Quick Test',
    navLabel:'Quick test',
    inProgress:'Quick test in progress',
    times:{listening:10,reading:15,writing:20,speaking:5},
    details:{listening:'1 recording · 10 questions',reading:'1 passage · 13 questions',writing:'Task 1 · 150 words min',speaking:'3 speaking parts · 5 prompts'},
    parts:{listening:[0],reading:[0]},
    writingTasks:[0],
    speakingPrompts:[
      speakingPrompts[0],
      speakingPrompts[1],
      {...speakingPrompts[6],preparationSeconds:30,instruction:'Prepare for 30 seconds, then speak for 1–2 minutes.'},
      speakingPrompts[8],
      speakingPrompts[9]
    ]
  }
};
const configNavLabel=mode=>mode==='quick'?L('Quick test','Quick test'):L('Full test','Full test');
const configInProgress=mode=>mode==='quick'?L('Quick test in progress','Quick test sedang berlangsung'):L('Full test sedang berlangsung');
const configSkillDetail=(mode,key)=>{
  if(mode==='quick'){
    return ({
      listening:L('1 recording · 10 questions','1 rekaman · 10 soal'),
      reading:L('1 passage · 13 questions','1 bacaan · 13 soal'),
      writing:L('Task 1 · 150 words min','Task 1 · min. 150 kata'),
      speaking:L('3 speaking parts · 5 prompts','3 bagian Speaking · 5 pertanyaan')
    })[key]||'';
  }
  return sectionDetail(key);
};
let route='home', fullView=false, quickView=false, reviewingFull=false, activeSingleLock=null;
let writingDoneStep=false;
let draft=empty();

let audioCleanup=null, heroGradientCleanup=null;
let hasRendered=false, lastNavKey='home', scoreAnimRaf=0, lockToastTimer=0;
const topRoutes=['home','practice','about','support','results'];
function navWeight(path){
  if(path==='home'||!path)return 0;
  if(path==='practice')return 1;
  if(path==='about')return 2;
  if(path==='support')return 3;
  if(['results','overview','full-results'].includes(path)||path.startsWith('review-'))return 4;
  return 5;
}
function locked(){return full?.status==='running';}
function lockedRoute(){return full?.mode==='quick'?'quick':'full';}
function examView(){return fullView||quickView;}
function examMode(){return quickView?'quick':fullView?'full':reviewingFull?(full?.mode||'full'):null;}
function attemptLockRoute(){
  if(locked())return lockedRoute();
  const mode=examMode();
  if(examView()&&mode&&attemptProfiles.has(mode))return mode;
  return activeSingleLock;
}
function showLockNotice(message=L('Navigation is locked during your active session. Use Cancel & exit in the header to leave.','Navigasi dikunci selama sesi berlangsung. Pakai tombol Batalkan & keluar di atas kalau mau berhenti.')){
  const el=document.getElementById('lock-toast');
  if(!el)return;
  el.textContent=message;
  el.hidden=false;
  clearTimeout(lockToastTimer);
  lockToastTimer=setTimeout(()=>{el.hidden=true;},3600);
}
function currentTestConfig(){return testConfigs[examMode()||'full'];}
function activeParts(key){
  const cfg=examMode()?currentTestConfig():null;
  return cfg?cfg.parts[key].map(idx=>parts[key][idx]):parts[key];
}
function activeBank(key){
  return activeParts(key).flatMap(part=>part.questions);
}
function activePrompts(){
  return examMode()?currentTestConfig().speakingPrompts:speakingPrompts;
}
function sectionMinutes(key){
  if(key==='writing'&&taskMode>=0)return writingCopy[taskMode].minutes;
  return examMode()?currentTestConfig().times[key]:sections[key].time;
}
function go(to){
  const lockTarget=attemptLockRoute();
  if(lockTarget){
    if(to!==lockTarget){
      showLockNotice();
      if(location.hash.slice(1)!==lockTarget)location.hash=lockTarget;
      return;
    }
  }
  if(location.hash.slice(1)===to) render();
  else location.hash=to;
}
function modeLabel(){
  const mode=examMode();
  return mode?configNavLabel(mode):L('Single skill','Latihan per bagian');
}
const homeSamplePassage={
  title:'Urban heat and shaded streets',
  paragraphs:[
    ['A','During summer afternoons, dark asphalt can raise street-level temperatures several degrees above nearby parks. To test a low-cost remedy, one city installed canvas canopies above three busy bus corridors and tracked pedestrian use across six weeks.'],
    ['B','Shopkeepers along the shaded blocks reported steadier midday foot traffic, noting that pedestrians lingered near storefronts instead of crossing quickly to the cooler side of the street. Maintenance crews did, however, have to lower the fabric whenever gusts exceeded forty kilometres an hour.']
  ],
  questions:[
    {
      prompt:'The municipality installed street canopies after running a city-wide temperature survey.',
      options:['True','False','Not Given'],
      answer:2,
      why:'Paragraph A explains that canopies were tested on three bus corridors, with no mention of a city-wide temperature survey.'
    },
    {
      prompt:'Why did shopkeepers welcome the shaded walkways?',
      options:[
        'Pedestrians stayed longer on the shaded side during midday heat.',
        'The city reduced business rates for participating streets.',
        'Canopies sheltered delivery vans from summer rain.'
      ],
      answer:0,
      why:'Paragraph B states that pedestrians lingered near storefronts instead of crossing quickly to the cooler side.'
    }
  ]
};
const sampleQuizState={index:0,choice:null,checked:false};
let sampleResultTab='full';
let heroSkillTab='listening';
const heroSkillMeta={
  listening:{
    title:'Listening',
    meta:()=>L('30 min · 4 recordings · 40 questions','30 mnt · 4 rekaman · 40 soal'),
    summary:()=>L('Single-replay audio player, booking forms, multiple choice, and post-test transcripts.','Pemutar audio dengan batas satu kali replay, isian formulir, pilihan ganda, dan transkrip setelah selesai.')
  },
  reading:{
    title:'Reading',
    meta:()=>L('60 min · 3 passages · 40 questions','60 mnt · 3 bacaan · 40 soal'),
    summary:()=>L('Dual-pane academic passages with adjustable text size and instant Band feedback.','Tampilan bacaan dan soal berdampingan dengan ukuran teks yang bisa diatur plus skor Band instan.')
  },
  writing:{
    title:'Writing',
    meta:()=>L('60 min · Task 1 & Task 2','60 mnt · Task 1 & Task 2'),
    summary:()=>L('150-word data summaries and 250-word essays with live word targets and criteria feedback.','Ringkasan data 150 kata dan esai 250 kata lengkap dengan penghitung kata langsung dan evaluasi.')
  },
  speaking:{
    title:'Speaking',
    meta:()=>L('14 min · Parts 1, 2 & 3','14 mnt · Parts 1, 2 & 3'),
    summary:()=>L('Cue-card prep timers, live browser Dictate, and per-question relevance checks.','Timer persiapan cue-card, dikte suara langsung di browser, dan cek relevansi tiap jawaban.')
  }
};
function renderHeroSkillPreview(){
  const info=heroSkillMeta[heroSkillTab]||heroSkillMeta.listening;
  return `<div class="hero-skill-preview-copy">
      <div class="hero-skill-preview-head">
        <strong>${info.title}</strong>
        <span aria-hidden="true">·</span>
        <span>${info.meta()}</span>
      </div>
      <p>${info.summary()}</p>
    </div>
    <button type="button" class="secondary hero-skill-go" data-go="${heroSkillTab}">${L('Practise','Latihan')} ${info.title} <span aria-hidden="true">→</span></button>`;
}
const readingPrefsKey='nexxam-reading-prefs-v1';
function loadReadingPrefs(){
  try{
    const parsed=JSON.parse(sessionStorage.getItem(readingPrefsKey)||'{}');
    return {
      layout:['split','wide','stacked'].includes(parsed.layout)?parsed.layout:'split',
      scale:['sm','md','lg'].includes(parsed.scale)?parsed.scale:'md'
    };
  }catch{return {layout:'split',scale:'md'};}
}
const readingPrefs=loadReadingPrefs();
function saveReadingPrefs(){
  try{sessionStorage.setItem(readingPrefsKey,JSON.stringify(readingPrefs));}catch{}
}
function renderSampleQuestionCard(){
  const q=homeSamplePassage.questions[sampleQuizState.index];
  const hasChoice=typeof sampleQuizState.choice==='number';
  const ok=sampleQuizState.checked&&sampleQuizState.choice===q.answer;
  return `<div class="sample-q-head">
      <span class="sample-q-kicker">${L(`Question ${sampleQuizState.index+1} of ${homeSamplePassage.questions.length} · No sign-up required`,`Soal ${sampleQuizState.index+1} dari ${homeSamplePassage.questions.length} · Tanpa login`)}</span>
      <button type="button" class="quiet-button sample-switch-btn" data-sample-switch="next">${L('Try another question','Coba soal lainnya')}</button>
    </div>
    <fieldset class="sample-fieldset" lang="en">
      <legend>${safeText(q.prompt)}</legend>
      ${q.options.map((opt,idx)=>`<label class="option">
        <input type="radio" name="home-sample-q" data-sample-option="${idx}" value="${idx}" ${sampleQuizState.choice===idx?'checked':''}>
        <span>${safeText(opt)}</span>
      </label>`).join('')}
    </fieldset>
    <div class="sample-q-actions">
      <div class="sample-q-btns">
        <button type="button" class="primary" data-sample-check="1" ${hasChoice?'':'disabled'}>${L('Check answer','Cek jawaban')}</button>
        <button type="button" class="secondary" data-sample-reset="1">${L('Reset','Reset')}</button>
      </div>
      <button type="button" class="quiet-button sample-q-link" data-go="reading">${L('Practise Reading','Latihan Reading')} <span aria-hidden="true">→</span></button>
    </div>
    ${sampleQuizState.checked?`<div class="feedback ${ok?'correct':'incorrect'}" role="status">
      <div class="feedback-head">
        <span class="feedback-badge">${ok?L('✓ Correct','✓ Benar'):L('✕ Incorrect','✕ Kurang tepat')}</span>
        <span class="feedback-expected">${L('Answer:','Jawaban:')} <strong>${safeText(q.options[q.answer])}</strong></span>
      </div>
      <p class="feedback-why" lang="en">${safeText(q.why)}</p>
    </div>`:''}`;
}
function renderSampleResultPreview(){
  if(sampleResultTab==='speaking'){
    const criteria=[
      {label:L('Topic Relevance & Coherence','Relevansi Topik & Koherensi'),value:'Band 7.0',pct:78,note:L('C1 Advanced · Stays focused on the question.','C1 Mahir · Jawaban tetap fokus pada pertanyaan.')},
      {label:L('Idea Development','Pengembangan Gagasan'),value:'Band 6.5',pct:72,note:L('B2 Upper Intermediate · Adds a clear workplace example.','B2 Menengah Atas · Menyertakan contoh kerja yang pas.')},
      {label:L('Vocabulary Fit','Ketepatan Kosakata'),value:'Band 6.5',pct:72,note:L('B2 Upper Intermediate · Uses natural topic vocabulary.','B2 Menengah Atas · Pilihan kosakata terdengar natural.')},
      {label:L('Grammatical Range & Accuracy','Ragam & Ketepatan Tata Bahasa'),value:'Band 6.0',pct:67,note:L('B2 Upper Intermediate · Clear tense contrast with minor slips.','B2 Menengah Atas · Penggunaan tense cukup jelas meski ada sedikit selip.')}
    ];
    return `<div class="sample-result-card">
      <div class="sample-result-top">
        <div>
          <p class="sample-result-label">${L('Sample result · Speaking','Contoh hasil · Speaking')}</p>
          <h3>${L('Speaking · Estimated IELTS Band','Speaking · Estimasi Band IELTS')}</h3>
          <p class="muted">${L('A quick look at how Speaking criteria and feedback appear after you finish.','Gambaran singkat tampilan kriteria dan masukan Speaking setelah kamu selesai.')}</p>
        </div>
        <div class="certificate-plaque sample-plaque" aria-label="${L('Sample Speaking estimate','Contoh estimasi Speaking')}">
          <svg class="plaque-waves" viewBox="0 0 120 120" aria-hidden="true">
            <path d="M22 36 C48 16, 78 44, 108 14" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
            <path d="M18 62 C48 42, 78 70, 112 40" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
            <path d="M22 88 C50 68, 82 94, 114 66" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
          </svg>
          <span class="plaque-kicker">${L('Sample result','Contoh hasil')}</span>
          <strong class="plaque-score">6.5</strong>
          <span class="plaque-cefr">${L('B2 Upper Intermediate · Estimated IELTS Band','B2 Menengah Atas · Estimasi Band IELTS')}</span>
        </div>
      </div>
      <div class="skill-bars-card">
        ${criteria.map((item,idx)=>`<article class="skill-bar-item" data-bar-idx="${idx}">
          <div class="skill-bar-head"><h3>${item.label}</h3><span class="skill-bar-value">${item.value}</span></div>
          <div class="skill-bar-track" aria-hidden="true"><div class="skill-bar-fill" style="width:${item.pct}%"></div></div>
          <div class="skill-bar-foot"><span class="skill-bar-sub">${item.note}</span></div>
        </article>`).join('')}
      </div>
    </div>`;
  }
  const sampleSkills=[
    {title:'Listening',value:'Band 7.5',pct:83,sub:L('C1 Advanced · IELTS Band','C1 Mahir · Band IELTS')},
    {title:'Reading',value:'Band 7.0',pct:78,sub:L('C1 Advanced · IELTS Band','C1 Mahir · Band IELTS')},
    {title:'Writing',value:'Band 6.5',pct:72,sub:L('B2 Upper Intermediate · Estimated band','B2 Menengah Atas · Estimasi band')},
    {title:'Speaking',value:'Band 6.5',pct:72,sub:L('B2 Upper Intermediate · On-topic','B2 Menengah Atas · Sesuai topik')}
  ];
  return `<div class="sample-result-card">
    <div class="sample-result-top">
      <div>
        <p class="sample-result-label">${L('Sample result · Illustrative Full Test preview','Contoh hasil · Pratinjau Full test')}</p>
        <h3>${L('Full Test · Certificate &amp; Skill Breakdown','Full test · Sertifikat &amp; Rincian Skill')}</h3>
        <p class="muted">${L('Explore a sample result to see how your IELTS practice band and estimated CEFR level might look across all four skills. Take a closer look at the feedback or download the certificate.','Lihat contoh hasil untuk membayangkan perkiraan Band IELTS dan level CEFR kamu di keempat skill sebelum mulai tes.')}</p>
      </div>
      <div class="certificate-plaque sample-plaque" aria-label="${L('Sample Full Test estimate','Contoh estimasi Full test')}">
        <svg class="plaque-waves" viewBox="0 0 120 120" aria-hidden="true">
          <path d="M22 36 C48 16, 78 44, 108 14" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
          <path d="M18 62 C48 42, 78 70, 112 40" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
          <path d="M22 88 C50 68, 82 94, 114 66" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="6" stroke-linecap="round"/>
        </svg>
        <span class="plaque-kicker">${L('Sample result','Contoh hasil')}</span>
        <strong class="plaque-score">7.0</strong>
        <span class="plaque-cefr">${L('C1 Advanced · IELTS Band','C1 Mahir · Band IELTS')}</span>
      </div>
    </div>
    <div class="skill-bars-card">
      ${sampleSkills.map((skill,idx)=>`<article class="skill-bar-item" data-bar-idx="${idx}">
        <div class="skill-bar-head"><h3>${skill.title}</h3><span class="skill-bar-value">${skill.value}</span></div>
        <div class="skill-bar-track" aria-hidden="true"><div class="skill-bar-fill" style="width:${skill.pct}%"></div></div>
        <div class="skill-bar-foot"><span class="skill-bar-sub">${skill.sub}</span></div>
      </article>`).join('')}
    </div>
  </div>`;
}
function attachHeroInteractiveGradient(){
  if(heroGradientCleanup){heroGradientCleanup();heroGradientCleanup=null;}
  const hero=document.getElementById('home-hero');
  if(!hero)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let targetX=78,targetY=18,curX=78,curY=18,hovering=false,raf=0,active=true;
  const apply=(x,y,boost=0)=>{
    hero.style.setProperty('--gx',x.toFixed(2)+'%');
    hero.style.setProperty('--gy',y.toFixed(2)+'%');
    hero.style.setProperty('--gx2',Math.max(10,Math.min(48,46-(x-50)*0.45)).toFixed(2)+'%');
    hero.style.setProperty('--gy2',Math.max(48,Math.min(86,78-(y-25)*0.4)).toFixed(2)+'%');
    hero.style.setProperty('--hero-boost',boost.toFixed(3));
  };
  apply(78,18,0);
  if(reduced)return;
  const onMove=e=>{
    const rect=hero.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const px=((e.clientX-rect.left)/rect.width)*100;
    const py=((e.clientY-rect.top)/rect.height)*100;
    targetX=Math.max(12,Math.min(94,px*0.68+26));
    targetY=Math.max(8,Math.min(82,py*0.68+6));
    hovering=true;
  };
  const onLeave=()=>{hovering=false;};
  let boostVal=0;
  const tick=now=>{
    if(!active)return;
    const t=(now||0)*0.0008;
    if(!hovering){
      targetX=78+Math.sin(t)*9;
      targetY=18+Math.cos(t*0.85)*7;
    }
    curX+=(targetX-curX)*0.085;
    curY+=(targetY-curY)*0.085;
    boostVal+=((hovering?1:0)-boostVal)*0.08;
    apply(curX,curY,boostVal);
    raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick);
  hero.addEventListener('pointermove',onMove);
  hero.addEventListener('pointerleave',onLeave);
  heroGradientCleanup=()=>{
    active=false;
    if(raf)cancelAnimationFrame(raf);
    hero.removeEventListener('pointermove',onMove);
    hero.removeEventListener('pointerleave',onLeave);
  };
}
function home(){
  return `<section class="home-hero-centered" id="home-hero" aria-labelledby="home-heading">
    <div class="hero-content">
      <div class="hero-brand-lockup stagger-item" style="--stagger:0">
        <img src="nexxam-symbol.webp" alt="" width="34" height="34">
        <span>nexxam</span>
      </div>
      <h1 id="home-heading" class="stagger-item" style="--stagger:1">${L('Your <span class="brand-next">next</span> step<br class="hero-break"> starts with <em>practice.</em>','Mau <span class="brand-next">mulai</span> dari mana?<br class="hero-break"> Coba satu <em>latihan dulu.</em>')}</h1>
      <div class="home-cta-group stagger-item" style="--stagger:2">
        <button type="button" class="primary home-cta" data-go="full">${L('Start full test','Mulai Full test')} <span class="cta-arrow" aria-hidden="true">→</span></button>
        <button type="button" class="secondary home-quick-cta" data-go="quick">${L('Quick test · 50 min','Quick test · 50 mnt')}</button>
      </div>
      <p class="home-test-time stagger-item" style="--stagger:3">${L('2 h 44 min full test · 50 min quick test · 4 single skills · No account required','2 jam 44 mnt Full test · 50 mnt Quick test · 4 skill terpisah · Tanpa daftar akun')}</p>
    </div>
  </section>

  <section class="home-section home-skills-section stagger-item" style="--stagger:1" aria-labelledby="skills-dock-heading">
    <div class="home-section-head">
      <div>
        <p class="eyebrow">${L('Practice by section','Latihan per bagian')}</p>
        <h2 id="skills-dock-heading">${L('Explore all 4 IELTS skills','Pilih dari 4 skill IELTS')}</h2>
      </div>
      <p class="muted">${L('Focus on one section at a time or preview how each module works.','Fokus di satu bagian dulu atau lihat cara kerja tiap modul.')}</p>
    </div>
    <div class="hero-skill-dock">
      <div class="hero-skill-tabs" role="tablist" aria-label="${L('Choose a practice skill','Pilih bagian latihan')}">
        ${keys.map(key=>`<button type="button" role="tab" aria-selected="${heroSkillTab===key}" class="${heroSkillTab===key?'is-active':''}" data-hero-skill="${key}">${sections[key].title}</button>`).join('')}
      </div>
      <div class="hero-skill-panel" id="hero-skill-panel" role="tabpanel">
        ${renderHeroSkillPreview()}
      </div>
    </div>
  </section>

  <section class="home-section home-sample stagger-item" style="--stagger:2" aria-labelledby="sample-q-heading">
    <div class="home-section-head">
      <div>
        <p class="eyebrow">${L('Try a sample','Coba contoh soal')}</p>
        <h2 id="sample-q-heading">${L('Real Reading question preview','Intip contoh soal Reading asli')}</h2>
      </div>
    </div>
    <div class="home-sample-grid">
      <article class="panel home-sample-passage" lang="en">
        <p class="sample-passage-meta">${L('Demo excerpt','Cuplikan bacaan')}</p>
        <h3>${safeText(homeSamplePassage.title)}</h3>
        ${homeSamplePassage.paragraphs.map(([letter,para])=>`<p><b>${letter}.</b> ${safeText(para)}</p>`).join('')}
      </article>
      <div class="panel home-sample-work" id="home-sample-work">
        ${renderSampleQuestionCard()}
      </div>
    </div>
  </section>

  <section class="home-section home-result-preview" aria-labelledby="sample-result-heading">
    <div class="home-section-head">
      <div>
        <p class="eyebrow">${L('Sample result','Contoh hasil')}</p>
        <h2 id="sample-result-heading">${L('IELTS Band &amp; CEFR summary','Ringkasan Band IELTS &amp; CEFR')}</h2>
      </div>
      <div class="segmented-control" role="tablist" aria-label="${L('Sample result view','Tampilan contoh hasil')}">
        <button type="button" role="tab" aria-selected="${sampleResultTab==='full'}" class="${sampleResultTab==='full'?'is-active':''}" data-sample-result="full">${L('Full Test sample','Contoh Full test')}</button>
        <button type="button" role="tab" aria-selected="${sampleResultTab==='speaking'}" class="${sampleResultTab==='speaking'?'is-active':''}" data-sample-result="speaking">${L('Speaking rubric sample','Contoh rubrik Speaking')}</button>
      </div>
    </div>
    <div id="home-sample-result-body">${renderSampleResultPreview()}</div>
  </section>`;
}
function aboutPage(){
  return `<section class="about-hero panel stagger-item" style="--stagger:0" aria-labelledby="about-heading">
    <div class="about-brand-lockup">
      <img src="nexxam-symbol.webp" alt="nexxam logo" width="44" height="44">
      <div>
        <p class="eyebrow">${L('About nexxam','Tentang nexxam')}</p>
        <span class="about-wordmark">nexxam</span>
      </div>
    </div>
    <h1 id="about-heading">${L('Independent IELTS Academic practice built around realism and honest feedback.','Latihan IELTS Academic independen dengan simulasi nyata dan umpan balik yang jujur.')}</h1>
    <p class="about-lead">${L('nexxam gives candidates a focused place to practise Listening, Reading, Writing, and Speaking under timed exam discipline, without account walls, artificial inflation, or distracting clutter.','nexxam memberi ruang fokus untuk latihan Listening, Reading, Writing, dan Speaking sesuai tempo ujian asli, tanpa perlu bikin akun atau distraksi yang mengganggu.')}</p>
    <div class="actions">
      <button type="button" class="primary home-cta" data-go="practice">${L('Start practising','Mulai latihan')} <span class="cta-arrow" aria-hidden="true">→</span></button>
      <button type="button" class="secondary" data-go="home">${L('Try the homepage sample','Coba contoh di beranda')}</button>
    </div>
  </section>

  <section class="about-section stagger-item" style="--stagger:1" aria-labelledby="about-who-heading">
    <div class="home-section-head">
      <div>
        <p class="eyebrow">${L('Who it helps','Untuk siapa')}</p>
        <h2 id="about-who-heading">${L('Structured for three everyday preparation goals','Dirancang untuk tiga gaya persiapan')}</h2>
      </div>
      <p class="muted">${L('Every format uses the same focused interface and runs directly in your browser.','Setiap mode memakai tampilan bersih yang sama dan berjalan langsung di browser.')}</p>
    </div>
    <div class="about-three-grid">
      <article class="panel about-card">
        <p class="about-card-meta">${L('Full Test · 2 hours 44 minutes','Full test · 2 jam 44 menit')}</p>
        <h3>${L('Endurance benchmarks','Simulasi penuh dari awal')}</h3>
        <p>${L('For university and scholarship applicants who want one continuous four-section sitting before booking an official test.','Buat pendaftar kuliah atau beasiswa yang ingin mengukur fokus selama empat sesi penuh sebelum tes resmi.')}</p>
      </article>
      <article class="panel about-card">
        <p class="about-card-meta">${L('Quick Test · 50 minutes','Quick test · 50 menit')}</p>
        <h3>${L('Condensed four-skill checks','Cek cepat keempat skill')}</h3>
        <p>${L('For busy learners checking pacing across Listening, Reading, Writing Task 1, and Speaking Parts 1 to 3 in under an hour.','Pas untuk latihan di tengah jadwal padat, mencakup Listening, Reading, Writing Task 1, dan Speaking Parts 1 sampai 3.')}</p>
      </article>
      <article class="panel about-card">
        <p class="about-card-meta">${L('Single Skill · 14 to 60 minutes','Per bagian · 14 hingga 60 menit')}</p>
        <h3>${L('Targeted skill drills','Latihan terfokus per skill')}</h3>
        <p>${L('For candidates focusing on one area at a time, including dedicated Writing Task 1 or Task 2 timed practice.','Untuk memperdalam satu skill saja, termasuk latihan khusus Writing Task 1 atau Task 2 berbatas waktu.')}</p>
      </article>
    </div>
  </section>

  <section class="about-section stagger-item" style="--stagger:2" aria-labelledby="about-method-heading">
    <div class="home-section-head">
      <div>
        <p class="eyebrow">${L('Four-skill methodology','Cara kerja tiap modul')}</p>
        <h2 id="about-method-heading">${L('How nexxam designs each section','Bagaimana tiap skill disiapkan di nexxam')}</h2>
      </div>
      <p class="muted">${L('Each module mirrors real task constraints rather than passive flashcards.','Setiap modul mengikuti format soal IELTS asli, bukan sekadar kuis hafalan.')}</p>
    </div>
    <div class="about-method-grid">
      <article class="panel about-method-card">
        <h3>01. Listening</h3>
        <p>${L('4 recordings and 40 questions covering form completion and multiple choice, with a single-replay audio guard and post-test transcripts.','4 rekaman dan 40 soal isian formulir serta pilihan ganda, lengkap dengan batas satu kali putar ulang dan transkrip setelah selesai.')}</p>
      </article>
      <article class="panel about-method-card">
        <h3>02. Reading</h3>
        <p>${L('3 academic passages and 40 questions (matching paragraphs, True/False/Not Given, one-word completion) in an adjustable dual-pane reader.','3 teks akademik dan 40 soal (mencocokkan paragraf, True/False/Not Given, isian satu kata) dalam tampilan dua panel yang bisa diatur.')}</p>
      </article>
      <article class="panel about-method-card">
        <h3>03. Writing</h3>
        <p>${L('Task 1 data-table summaries (150 words) and Task 2 argument essays (250 words) checked for prompt relevance, organization, vocabulary fit, and grammar.','Ringkasan tabel data Task 1 (150 kata) dan esai argumen Task 2 (250 kata) yang dievaluasi relevansi, struktur, kosakata, dan grammarnya.')}</p>
      </article>
      <article class="panel about-method-card">
        <h3>04. Speaking</h3>
        <p>${L('Parts 1 to 3 with cue-card preparation countdowns, live browser Dictate plus local speech fallback, read-only transcripts, and prompt-aware evaluation.','Part 1 hingga 3 dengan timer persiapan cue-card, dikte langsung di browser, transkrip tetap, serta penilaian yang sesuai pertanyaan.')}</p>
      </article>
    </div>
  </section>

  <section class="panel about-transparency stagger-item" style="--stagger:3" aria-labelledby="about-trust-heading">
    <div>
      <p class="eyebrow">${L('Assessment principles','Prinsip penilaian')}</p>
      <h2 id="about-trust-heading">${L('Clear boundaries on scores, evidence, and privacy','Transparan soal skor, bukti jawaban, dan privasi')}</h2>
    </div>
    <ul class="about-principles-list">
      <li><strong>${L('Unified IELTS Band &amp; CEFR scale:','Skala Band IELTS &amp; CEFR terpadu:')}</strong> ${L('All four skills and practice criteria report estimates on the IELTS Band scale mapped to CEFR (A2 to C2) so results remain consistent across Full Test, Quick Test, and Single Skill practice.','Keempat skill menampilkan estimasi di skala Band IELTS dan level CEFR (A2 sampai C2) supaya tetap konsisten di Full test, Quick test, maupun latihan terpisah.')}</li>
      <li><strong>${L('No inflated grades on silent or off-topic replies:','Tanpa skor semu untuk jawaban kosong atau melenceng:')}</strong> ${L('Unclear recordings report <em>Insufficient evidence</em> instead of guessing a score, Pronunciation stays honestly marked <em>Not assessed</em>, and off-topic English cannot earn high relevance or development marks.','Rekaman yang kurang jelas ditandai <em>Belum cukup bukti</em>, pelafalan tetap ditandai <em>Tidak dinilai</em>, dan jawaban di luar topik tidak akan diberi nilai relevansi tinggi.')}</li>
      <li><strong>${L('Browser-local privacy:','Privasi lokal di browser:')}</strong> ${L('Your candidate name is used only on your Result Overview and exported Landscape PDF. Saved history stays inside this browser until you remove it.','Namamu hanya dipakai di Ringkasan Hasil dan Sertifikat PDF. Riwayat tersimpan tetap di browser ini sampai kamu menghapusnya sendiri.')}</li>
    </ul>
  </section>`;
}
function supportPage(){
  return `<section class="support-page stagger-item" style="--stagger:0" aria-labelledby="support-heading">
    <article class="panel support-page-card">
      <div class="support-copy">
        <p class="eyebrow">${L('Support us','Dukung kami')}</p>
        <h1 id="support-heading">${L('Help grow nexxam further','Bantu kembangkan nexxam lebih jauh')}</h1>
        <p>${L('Help us develop this web app further by sending your support via the QR code beside this message. Every form of support helps us maintain and improve nexxam for learners everywhere.','Bantu pengembangan web ini lebih jauh dengan memberikan dukungan lewat kode QR di samping. Dukungan apa pun sangat berarti untuk menjaga dan terus menyempurnakan nexxam.')}</p>
        <div class="actions">
          ${btn(L('Start practice','Mulai latihan'),'data-go="practice"','primary')}
          ${btn(L('Back to home','Kembali ke beranda'),'data-go="home"','secondary')}
        </div>
      </div>
      <figure class="support-qr-card">
        <img src="public/assets/aistudio/f7a87a20-1ee5-42a1-9c9c-c3da666da632_13f99b54.png" alt="${L('QR code to support nexxam development','Kode QR untuk mendukung pengembangan nexxam')}" width="216" height="216">
        <figcaption>${L('Scan QR to support development','Scan QR untuk mendukung pengembangan')}</figcaption>
      </figure>
    </article>
  </section>`;
}
function practicePage(){
  const quickTimes=testConfigs.quick.times;
  return `<header class="intro stagger-item" style="--stagger:0"><p class="eyebrow">IELTS Academic</p><h1>${L('Practice','Latihan')}</h1></header>
  <div class="mode-grid">
    <section class="mode-card spotlight-surface stagger-item" style="--stagger:1"><div><p class="eyebrow">${L('Full test','Full test')}</p><h2>${L('All four skills.','Keempat skill sekaligus.')}</h2><p>${L('One continuous, timed test. Each section locks when you move on.','Satu tes berbatas waktu tanpa jeda. Tiap bagian otomatis terkunci begitu kamu lanjut.')}</p>${btn(L('Open full test','Buka Full test')+' <span class="cta-arrow" aria-hidden="true">→</span>','data-go="full"','primary home-cta')}</div>
    <div class="duration"><strong>2<span>${L('h','j')}</span> 44<span>${L('m','m')}</span></strong><div class="duration-bar" aria-hidden="true">${keys.map(k=>'<i style="flex:'+sections[k].time+'"></i>').join('')}</div>
    <div class="duration-list">${keys.map((k,i)=>'<button type="button" data-skill="'+i+'" data-go="'+k+'">'+sections[k].title+' <b>'+sections[k].time+' '+L('min','mnt')+'</b></button>').join('')}</div></div></section>
    <section class="mode-card mode-card-quick spotlight-surface stagger-item" style="--stagger:2"><div><p class="eyebrow">${L('Quick test','Quick test')}</p><h2>${L('50-minute check.','Simulasi 50 menit.')}</h2><p>${L('Condensed timed mock across all four skills for faster daily practice.','Simulasi ringkas untuk keempat skill agar latihan harian terasa lebih ringan.')}</p>${btn(L('Start quick test','Mulai Quick test')+' <span class="cta-arrow" aria-hidden="true">→</span>','data-go="quick"','primary')}</div>
    <div class="duration"><strong>50<span>${L('m','m')}</span></strong><div class="duration-bar" aria-hidden="true">${keys.map(k=>'<i style="flex:'+quickTimes[k]+'"></i>').join('')}</div>
    <div class="duration-list">${keys.map((k,i)=>'<button type="button" data-skill="'+i+'" data-go="quick">'+sections[k].title+' <b>'+quickTimes[k]+' '+L('min','mnt')+'</b></button>').join('')}</div></div></section>
  </div>
  <section><div class="section-head stagger-item" style="--stagger:2"><h2>${L('Single skills','Latihan per skill')}</h2><p>${L('Choose one section to practise.','Pilih satu skill untuk latihan terfokus.')}</p></div><div class="skills">${keys.map((k,i)=>`<button class="skill-card spotlight-surface stagger-item" style="--stagger:${i+2}" data-go="${k}" data-skill-index="${i}"><span class="skill-time">${sections[k].time} ${L('min','mnt')}</span><strong>${sections[k].title}</strong><span class="skill-card-foot"><span>${sectionDetail(k)}</span><span class="skill-card-arrow" aria-hidden="true">→</span></span></button>`).join('')}</div></section>`;
}
function header(key){
  const back=attemptLockRoute()?'':btn(reviewingFull?L('Results overview','Ringkasan hasil'):L('Back to practice','Kembali ke latihan'),reviewingFull?'data-go="overview"':'data-go="practice"','text-button exam-back');
  const showClock=taskMode>=0||!state.done[key];
  const cfg=examMode()?currentTestConfig():null;
  const detail=key==='writing'&&taskMode>=0?writingCopy[taskMode].label+' · '+writingCopy[taskMode].minutes+' '+L('minutes','menit'):
    (cfg?configSkillDetail(examMode(),key):sectionDetail(key))+' · '+sectionMinutes(key)+' '+L('minutes','menit');
  return `<header class="exam-header">${back}
    <div class="exam-header-row"><div><p class="eyebrow">${modeLabel()}${examView()?` · ${L('Section','Bagian')} `+(keys.indexOf(key)+1)+` ${L('of','dari')} 4`:''}</p>
    <h1>${sections[key].title}</h1><p class="exam-description">${detail}</p></div>
    ${showClock?`<div class="clock-box exam-clock"><span>${L('Section time','Sisa waktu')}</span><strong id="clock">--:--</strong></div>`:''}</div>
    ${examView()?`<ol class="exam-steps" aria-label="${configNavLabel(examMode())} ${L('progress','progres')}">${keys.map(step=>`<li ${step===key?'aria-current="step"':''}>${sections[step].title}</li>`).join('')}</ol>`:''}</header>`;
}
function partNav(key){
  const index=currentPart[key];
  const list=activeParts(key);
  if(examView()) return `<p class="part-indicator">${L('Part','Bagian')} ${index+1} ${L('of','dari')} ${list.length}</p>`;
  return `<nav class="parts exam-parts" aria-label="${L('Choose a part','Pilih bagian')}">`+list.map((p,i)=>btn((key==='reading'?L('Passage ','Bacaan '):L('Part ','Bagian '))+(i+1),'data-part="'+i+'" '+(i===index?'aria-current="step"':''))).join('')+'</nav>';
}
function navigation(key,done){
  const list=activeParts(key);
  const i=currentPart[key],last=i===list.length-1;
  if(done) return '<div class="actions">'+btn(L('Results','Hasil'),reviewingFull?'data-go="overview"':'data-objective-result="'+key+'"')+(reviewingFull?'':btn(L('Retake skill','Ulangi bagian ini'),'data-reset="'+key+'"'))+'</div>';
  const label=examView()?L('Continue to ','Lanjut ke ')+sections[keys[keys.indexOf(key)+1]].title:L('Submit ','Kirim jawaban ')+sections[key].title;
  return '<div class="actions">'+(last?btn(label,'data-finish="'+key+'"','primary'):btn(key==='reading'?L('Next passage','Bacaan berikutnya'):L('Next part','Bagian berikutnya'),'data-part="'+(i+1)+'"','primary'))+'</div>';
}
function questionPane(key){
  const list=activeParts(key),qTotal=activeBank(key).length;
  const i=currentPart[key],p=list[i],start=partStart(key,i),done=!!state.done[key];
  const answered=countAnswers(key,0,qTotal),pct=qTotal?Math.round(answered/qTotal*100):0;
  const questions=p.form?showBookingForm(p,start,done):p.questions.map((q,j)=>showQuestion(key,q,start+j,done)).join('');
  return `<div class="exam-panel-heading"><h2>${L('Questions','Soal')} ${start+1}–${start+p.questions.length}</h2><p class="muted" id="answered">${answered} ${L('of','dari')} ${qTotal} ${L('answered','terjawab')}</p><div class="progress-track" aria-hidden="true"><div class="progress-fill ${answered===qTotal?'is-complete':''}" id="answered-bar" style="width:${pct}%"></div></div></div>${questions}${navigation(key,done)}`;
}
function fillInputs(){
  page.querySelectorAll('.short-answer').forEach(el=>{el.value=state.answers[route][el.dataset.answer]??'';});
  page.querySelectorAll('[data-essay]').forEach(el=>{el.value=writingDraft(+el.dataset.essay);});
}
function listeningTrack(){
  state.tracks??={};
  return state.tracks[currentPart.listening]??={started:false,replayed:false,ended:false,position:0};
}
function eqBars(){
  const peaks=[.5,.82,.65,.95,.72,.88,.58,.92,.78,.62,.96,.74,.85,.6,.9,.68,.8,.52];
  return peaks.map((peak,i)=>`<i style="--bar:${i};--peak:${peak}"></i>`).join('');
}
function listening(){
  const list=activeParts('listening');
  const i=currentPart.listening,p=list[i],done=!!state.done.listening;
  const started=done||listeningTrack().started;
  const intro=examView()&&!locked()?`<p class="notice test-instructions">${quickView
    ?L('Allow up to 50 minutes. The quick test starts when you select Play recording. You may proceed before the timer expires. Previous parts and sections lock as you move on.','Siapkan waktu sampai 50 menit. Quick test dimulai saat kamu klik Putar rekaman, dan kamu boleh lanjut kapan saja sebelum waktu habis. Bagian sebelumnya otomatis terkunci begitu berpindah.')
    :L('Allow up to 2 hours 44 minutes. The full test starts when you select Play recording. You may proceed before the timer expires. Previous parts and sections lock as you move on.','Siapkan waktu sekitar 2 jam 44 menit. Full test dimulai saat kamu klik Putar rekaman, dan kamu boleh lanjut kapan saja sebelum waktu habis. Bagian sebelumnya otomatis terkunci begitu berpindah.')}</p>`:'';
  const transcript=done&&p.lines?`<details lang="en"><summary>${L('Read transcript','Baca transkrip')}</summary>${p.lines.map(([speaker,line])=>'<p><strong>'+speaker+'</strong> '+line+'</p>').join('')}</details>`:'';
  return header('listening')+intro+partNav('listening')+
    `<div class="split exam-layout listening-split"><section class="panel sticky exam-source"><p class="eyebrow">${L('Recording','Rekaman')} ${i+1} ${L('of','dari')} ${list.length}</p><h2 lang="en">${p.title}</h2>
    ${p.form?'<p lang="en">'+p.form.introduction+'</p>':''}
    ${done?`<p class="muted">${L('Review your answers and explanations.','Cek jawaban dan pembahasannya di samping.')}</p>`:`<p id="play-warning" class="notice" ${started?'hidden':''}>${L('Select <strong>Play recording</strong> to reveal the questions and start the audio. You can replay it once.','Klik <strong>Putar rekaman</strong> untuk memunculkan soal dan memutar audio. Rekaman cuma bisa diputar ulang sekali.')}</p><audio id="exam-audio" preload="metadata" src="${p.audio}"></audio>
    <div class="player-deck" id="player-deck">
      <div class="player-head"><div class="audio-eq" aria-hidden="true">${eqBars()}</div><span class="audio-time" id="audio-time">0:00 / --:--</span></div>
      <div class="audio-progress" aria-hidden="true"><div class="audio-progress-fill" id="audio-progress-fill"></div></div>
      <div class="player"><div class="actions"><button id="play-audio" class="primary" aria-describedby="play-warning">${L('Play recording','Putar rekaman')}</button><button id="replay-audio" class="secondary" hidden>${L('Replay from start','Putar ulang dari awal')}</button></div><p id="audio-status" role="status"></p></div>
    </div>`}
    ${transcript}</section><section class="panel exam-work" id="questions-pane">${started?questionPane('listening'):`<div class="waiting"><div class="waiting-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg></div><h2>${L('Ready when you are','Siap dimulai')}</h2><p>${L('Start the recording to open the questions.','Putar rekaman untuk membuka daftar soal.')}</p></div>${!examView()||locked()?navigation('listening',false):''}`}</section></div>`;
}
function reading(){
  const list=activeParts('reading');
  const p=list[currentPart.reading];
  const scaleLabels={sm:L('Compact','Ringkas'),md:L('Standard','Standar'),lg:L('Comfort','Nyaman')};
  return header('reading')+partNav('reading')+
    `<div class="reading-toolbar" role="region" aria-label="${L('Reading view controls','Pengaturan tampilan bacaan')}">
      <div class="segmented-control" role="group" aria-label="${L('Reading pane layout','Tata letak panel bacaan')}">
        ${[['split',L('Split view','Dua panel')],['wide',L('Wide passage','Bacaan lebar')],['stacked',L('Stacked','Susun ke bawah')]].map(([id,label])=>`<button type="button" class="${readingPrefs.layout===id?'is-active':''}" data-reading-layout="${id}" aria-pressed="${readingPrefs.layout===id}">${label}</button>`).join('')}
      </div>
      <div class="reading-toolbar-right">
        <div class="reading-scale-group" role="group" aria-label="${L('Passage text size','Ukuran teks bacaan')}">
          <span class="reading-scale-caption">${L('Text','Teks')}</span>
          <button type="button" class="secondary reading-scale-btn" data-reading-scale="down" aria-label="${L('Decrease passage text size','Perkecil teks bacaan')}" ${readingPrefs.scale==='sm'?'disabled':''}>A-</button>
          <span class="reading-scale-label" id="reading-scale-label">${scaleLabels[readingPrefs.scale]}</span>
          <button type="button" class="secondary reading-scale-btn" data-reading-scale="up" aria-label="${L('Increase passage text size','Perbesar teks bacaan')}" ${readingPrefs.scale==='lg'?'disabled':''}>A+</button>
        </div>
        <button type="button" class="quiet-button reading-mobile-jump" data-reading-jump="questions">${L('Jump to questions ↓','Ke daftar soal ↓')}</button>
      </div>
    </div>
    <div id="reading-workspace" class="reading-workspace reading-layout" data-layout="${readingPrefs.layout}" data-scale="${readingPrefs.scale}">
      <section class="panel exam-source reading-passage" id="reading-passage" aria-label="${L('Reading passage','Teks bacaan')}" lang="en">
        <p class="eyebrow">${L('Passage','Bacaan')} ${currentPart.reading+1} ${L('of','dari')} ${list.length}</p>
        <h2>${p.title}</h2>
        <div class="reading-prose">${p.paragraphs.map(([letter,para])=>'<p><b>'+letter+'.</b> '+para+'</p>').join('')}</div>
      </section>
      <section class="panel exam-work reading-questions" id="reading-questions" aria-label="${L('Reading questions','Daftar soal Reading')}">
        <div class="reading-questions-jump"><button type="button" class="quiet-button reading-mobile-jump" data-reading-jump="passage">${L('↑ Back to passage','↑ Kembali ke bacaan')}</button></div>
        ${questionPane('reading')}
      </section>
    </div>`;
}

function activeWritingTasks(){
  return examMode()?currentTestConfig().writingTasks:(taskMode<0?[0,1]:[taskMode]);
}
function writingTaskPos(indices){
  if(indices.length<=1)return 0;
  const raw=examView()?(locked()?full.part:0):(state.positions?.writing||0);
  return Math.max(0,Math.min(indices.length-1,Number(raw)||0));
}
function writingDoneCardHtml(index,count,minimum,hasNext){
  const met=count>=minimum;
  if(writingDoneStep){
    const nextAction=hasNext
      ?btn(L('Continue to Task 2','Lanjut ke Task 2')+' <span class="cta-arrow" aria-hidden="true">→</span>','id="writing-next-btn" data-writing-next="1"','primary home-cta')
      :btn((examView()?L('Continue to Speaking','Lanjut ke Speaking'):L('Submit & view results','Kirim & lihat hasil'))+' <span class="cta-arrow" aria-hidden="true">→</span>','id="writing-next-btn" data-finish="writing"','primary home-cta');
    return `<div class="writing-done-state panel-reveal" role="status">
        <p class="writing-done-badge"><span aria-hidden="true">✓</span> ${L(`Task ${index+1} done`,`Task ${index+1} selesai`)}</p>
        <p class="writing-done-count">${count} / ${minimum} ${L('words written','kata tertulis')}${met?'':` · ${L('below suggested minimum','di bawah target minimal')}`}</p>
        <p class="muted">${hasNext
          ?L('Your Task 1 response is saved. Continue to Task 2 when you are ready.','Jawaban Task 1 sudah tersimpan. Lanjut ke Task 2 kalau sudah siap.')
          :(examView()?L('Your Writing section is saved. Continue to Speaking when ready.','Bagian Writing sudah tersimpan. Lanjut ke Speaking kalau sudah siap.'):L('Your Writing task is ready to score. Open Result Overview when ready.','Tulisanmu siap dinilai. Buka Ringkasan Hasil kalau sudah siap.'))}</p>
      </div>
      <div class="actions writing-done-actions">
        ${nextAction}
        ${btn(L('Edit again','Edit lagi'),'data-writing-edit="1"','quiet-button')}
      </div>`;
  }
  return `<h2>${L(`Finish Task ${index+1}`,`Selesaikan Task ${index+1}`)}</h2>
    <p>${hasNext
      ?L('Finish writing this task, then click Done to move on to Task 2.','Selesaikan tulisan untuk task ini dulu, lalu klik Selesai untuk lanjut ke Task 2.')
      :(examView()?L('Click Done once you finish writing before continuing to Speaking.','Klik Selesai kalau kamu sudah beres menulis sebelum lanjut ke Speaking.'):L('Click Done once you finish writing to review and submit your work.','Klik Selesai kalau tulisanmu sudah beres sebelum dikirim.'))}</p>
    <div class="actions writing-done-actions">
      ${btn(L('Done','Selesai'),'id="writing-done-btn" data-writing-done="1"','primary')}
    </div>`;
}
function writing(){
  const indices=activeWritingTasks();
  const pos=writingTaskPos(indices);
  const index=indices[pos];
  const hasNext=pos<indices.length-1;
  const modes=(examView()||attemptLockRoute())?'':`<nav class="parts exam-parts" aria-label="${L('Writing practice modes','Mode latihan Writing')}">${[
    [L('Full Writing Test','Full Writing'),'writing',-1],['Task 1','writing-task-1',0],['Task 2','writing-task-2',1]
  ].map(([label,path,mode])=>btn(label,'data-go="'+path+'" '+(mode===taskMode?'aria-current="page"':''))).join('')}</nav>`;
  const taskStepper=indices.length>1
    ?(examView()
      ?`<p class="part-indicator">${L('Task','Task')} ${pos+1} ${L('of','dari')} ${indices.length}</p>`
      :`<nav class="parts exam-parts" aria-label="${L('Choose a writing task','Pilih task Writing')}">${indices.map((taskIdx,i)=>btn('Task '+(taskIdx+1),'data-writing-step="'+i+'" '+(i===pos?'aria-current="step"':''))).join('')}</nav>`)
    :'';
  const task=writingCopy[index];
  const minimum=PracticeScoring.config.minimumWords[index];
  const count=words(writingDraft(index));
  const pct=Math.min(100,Math.round(count/minimum*100));
  const met=count>=minimum;
  const field=`<section class="write-task panel exam-work ${writingDoneStep?'is-done-locked':''}">
    <div class="exam-panel-heading"><h2>${task.label}</h2><p class="muted">${task.minutes} ${L('min','mnt')} · ${minimum} ${L('words minimum','kata minimum')}</p></div>
    <div lang="en"><p>${task.prompt}</p>${task.table||''}</div>
    <div class="writing-editor-label"><label for="essay${index}">${L('Your response','Jawabanmu')}</label><small id="words${index}">${count} / ${minimum} ${L('words','kata')}</small></div>
    <div class="word-meter-wrap"><div class="progress-track" aria-hidden="true"><div class="progress-fill ${met?'is-complete':''}" id="word-bar${index}" style="width:${pct}%"></div></div><span class="word-meter-status ${met?'is-met':''}" id="word-status${index}">${met?L('✓ Target word count met','✓ Target jumlah kata terpenuhi'):L(`${minimum-count} words to target`,`Kurang ${minimum-count} kata lagi`)}</span></div>
    <textarea id="essay${index}" data-essay="${index}" maxlength="30000" lang="en" ${writingDoneStep?'readonly':''}></textarea>
    </section>`;
  return header('writing')+modes+taskStepper+`<div class="split exam-layout writing-layout"><div class="writing-tasks">${field}</div>
    <aside class="panel sticky exam-source" id="writing-done-card">${writingDoneCardHtml(index,count,minimum,hasNext)}</aside></div>`;
}
function speaking(){
  const promptsList=activePrompts();
  const index=speakingEntries().length;
  const prompt=promptsList[index];
  return header('speaking')+`<div class="speaking-stage">
    <section class="panel speaking-question exam-source">
      <div class="speaking-progress-label"><p class="eyebrow">Part ${prompt.part} · ${prompt.title}</p>
      <p class="muted">${L('Question','Pertanyaan')} ${index+1} ${L('of','dari')} ${promptsList.length}</p></div>
      <progress class="speaking-progress" max="${promptsList.length}" value="${index+1}" aria-label="${L('Speaking question progress','Progres pertanyaan Speaking')}"></progress>
      <h2 lang="en">${prompt.text}</h2>
      ${prompt.preparationSeconds?`<p class="cue-instructions" lang="en">${prompt.instruction}</p>`:
        `<p class="cue-instructions">${L('Read the prompt above, then record your spoken answer below.','Baca pertanyaannya di atas, lalu rekam jawabanmu di bawah.')}</p>`}
    </section>
    <section class="panel response-state speaking-dock exam-work" aria-label="${L('Your speaking response','Rekaman jawaban Speaking')}">
      <p id="speaking-expired" class="notice" role="status" hidden>${L('Speaking time is up. You can finish with the recording you already made.','Waktu Speaking sudah habis. Kamu tetap bisa menyelesaikan sesi dengan rekaman yang sudah ada.')}</p>
      <div id="speaking-preparation" class="speaking-preparation" hidden>
        <span>${L('Preparation time','Waktu persiapan')}</span><strong id="preparation-clock" role="timer" aria-label="${L('Preparation time remaining','Sisa waktu persiapan')}">${displayTime(prompt.preparationSeconds||60)}</strong>
        <div class="progress-track prep-track" aria-hidden="true"><div class="progress-fill" id="prep-progress-fill" style="width:100%"></div></div>
        <div class="actions">${btn(L('Start preparation','Mulai persiapan'),'id="prepare-response"','secondary')}</div>
      </div>
      <div class="speaking-dock-bar">
        <div class="speaking-dock-actions">
          ${btn(L('Start recording','Mulai rekam'),'id="record"','primary')}${btn(L('Stop recording','Hentikan rekaman'),'id="stop" hidden','primary')}
          ${btn(L('Try again','Coba lagi'),'id="asr-retry" hidden')}
          ${btn(L('Skip question','Lewati soal'),'id="skip-response"','quiet-button')}
        </div>
        <div class="speaking-dock-status">
          <span id="record-status" role="status"></span>
          <progress id="response-progress" aria-label="${L('Saving your recording','Menyimpan rekamanmu')}" hidden></progress>
          <span id="speaking-mic-hint" class="speaking-mic-hint" hidden></span>
        </div>
        <div id="speaking-record-bar" class="speaking-record-bar" hidden>
          <span class="record-live-dot" aria-hidden="true"></span>
          <canvas id="speaking-waveform" aria-hidden="true"></canvas>
          <span id="record-clock" role="timer" aria-label="${L('Recording duration','Durasi rekaman')}" hidden>0:00</span>
        </div>
      </div>
      <div id="speaking-live-dictate" class="speaking-live-dictate" hidden aria-live="polite"></div>
      <div id="speaking-device-warning" class="speaking-device-warning" role="alert" hidden>
        <p class="device-warning-head"><span aria-hidden="true">▲</span> ${L('Device recording check','Cek mikrofon perangkat')}</p>
        <p class="device-warning-copy">${L('We might have issues, or you might have issues with your device’s recording setup. No clear speech was detected after 3 attempts.','Sepertinya ada kendala di pengaturan mikrofonmu. Belum ada suara yang terdengar jelas setelah 3 kali coba.')}</p>
        <ul>
          <li>${L('Make sure your microphone is not muted on your headset or operating system.','Pastikan mikrofon tidak ke-mute di headset atau pengaturan perangkat.')}</li>
          <li>${L('Verify the right input microphone is selected in your browser site permissions.','Cek apakah mikrofon yang benar sudah dipilih di izin browser.')}</li>
          <li>${L('Speak closer to the microphone, try another headset or browser, or skip this question to continue.','Coba bicara lebih dekat ke mikrofon, ganti headset atau browser, atau lewati soal ini dulu.')}</li>
        </ul>
      </div>
      <div id="speaking-playback-wrap" class="speaking-playback-wrap" hidden>
        <span class="playback-label">${L('Your recording','Rekamanmu')}</span>
        <audio id="speaking-playback" controls preload="metadata"></audio>
      </div>
      <section id="response-review" class="panel-reveal" hidden>
        <div class="transcript-review-head">
          <h3>${L('Spoken transcript','Transkrip lisan')}</h3>
          <p class="muted" id="transcript-guidance"></p>
        </div>
        <div id="speaking-transcript" class="transcript-readonly" dir="auto" aria-label="${L('Spoken transcript','Transkrip lisan')}"></div>
        <div class="transcript-review-foot">
          <div class="actions">${btn(L('Retake','Rekam ulang'),'id="retake-response" hidden')}${btn(L('Submit','Kirim'),'id="submit-response"','primary')}</div>
        </div>
      </section>
    </section>
  </div>`;
}
function speakingDeadline(){
  return locked()&&keys[full.step]==='speaking'?full.deadline:state.timers.speaking;
}
function commitSpeaking(response,timeUp){
  if(route!=='speaking')return;
  const promptsList=activePrompts();
  const id=speakingAttemptId();
  const entries=speakingEntries();
  const prompt=promptsList[entries.length];
  if(!prompt)return;
  const entry={...response,questionId:prompt.id,prompt:prompt.text,part:prompt.part};
  entries.push(response.text?PracticeScoring.response(response.text,response.signal,prompt.part,entry):entry);
  speakingResponses.set(id,entries);
  if(timeUp||Date.now()>=speakingDeadline()||entries.length===promptsList.length)finish('speaking');
  else render();
}
function expireSpeaking(){
  if(!SpeakingPractice.expire())finish('speaking');
}
function displayTime(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
async function advanceFullAsync(at){
  const mode=full.mode||'full',cfg=testConfigs[mode];
  const key=keys[full.step];
  full.reports??=keys.slice(0,full.step).map(previous=>assessment(full.data,previous,-1,full.id,cfg));
  full.reports.push(await assessmentAsync(full.data,key,-1,full.id,cfg));
  full.data.done[key]={complete:true};
  if(key==='writing')full.data.essays=['',''];
  full.step++;
  if(full.step===keys.length){
    full.status='finished';
    full.deadline=null;
    displayedResult=resultSnapshot({id:full.id,name:full.name,type:cfg.label,skills:full.reports,retake:mode});
    delete full.reports;
    delete full.name;
    attemptProfiles.delete(mode);
    agreedTargets.delete(mode);
  }else{
    full.deadline=at+cfg.times[keys[full.step]]*60000;
    full.part=0;
  }
  saveFull();
}
function advanceFull(at){
  const mode=full.mode||'full',cfg=testConfigs[mode];
  const key=keys[full.step];
  full.reports??=keys.slice(0,full.step).map(previous=>assessment(full.data,previous,-1,full.id,cfg));
  full.reports.push(assessment(full.data,key,-1,full.id,cfg));
  full.data.done[key]={complete:true};
  if(key==='writing')full.data.essays=['',''];
  full.step++;
  if(full.step===keys.length){
    full.status='finished';
    full.deadline=null;
    displayedResult=resultSnapshot({id:full.id,name:full.name,type:cfg.label,skills:full.reports,retake:mode});
    delete full.reports;
    delete full.name;
    attemptProfiles.delete(mode);
    agreedTargets.delete(mode);
  }else{
    full.deadline=at+cfg.times[keys[full.step]]*60000;
    full.part=0;
  }
  saveFull();
}
function catchUp(){
  let advanced=false;
  while(locked()&&Date.now()>=full.deadline){advanceFull(full.deadline);advanced=true;}
  return advanced;
}
function updateClock(){
  if(locked()&&Date.now()>=full.deadline&&route!=='speaking'){render();return;}
  const el=document.getElementById('clock');
  if(!el||!sections[route]) return;
  const writingSingle=route==='writing'&&taskMode>=0;
  const deadline=locked()?full.deadline:state.timers[writingSingle?taskRoutes[taskMode]:route];
  const seconds=deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):sectionMinutes(route)*60;
  el.textContent=displayTime(seconds);
  if(route==='speaking'&&deadline&&seconds===0)expireSpeaking();
}
function synchronizeRoute(){
  const lockTarget=attemptLockRoute();
  if(lockTarget&&location.hash!=='#'+lockTarget){
    history.replaceState(null,'','#'+lockTarget);
    showLockNotice();
  }
}
function updateNavIndicator(){
  const nav=document.querySelector('.site-head nav');
  const indicator=nav?.querySelector('.nav-indicator');
  const activeBtn=nav?.querySelector('button[aria-current="page"]');
  if(!nav||!indicator)return;
  if(nav.hidden||!activeBtn){
    indicator.style.opacity='0';
    return;
  }
  nav.classList.add('has-indicator');
  indicator.style.width=activeBtn.offsetWidth+'px';
  indicator.style.transform=`translateX(${activeBtn.offsetLeft}px)`;
  indicator.style.opacity='1';
}
function animateScores(){
  if(scoreAnimRaf)cancelAnimationFrame(scoreAnimRaf);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const nodes=[...page.querySelectorAll('[data-band-target]')];
  const bars=[...page.querySelectorAll('[data-bar-target]')];
  if(reduced||(!nodes.length&&!bars.length))return;
  const targets=nodes.map(el=>Number(el.dataset.bandTarget));
  const barTargets=bars.map(el=>Number(el.dataset.barTarget));
  bars.forEach(el=>{el.style.width='0%';});
  const started=performance.now(),duration=520;
  const tick=now=>{
    const t=Math.min(1,(now-started)/duration);
    const eased=1-Math.pow(1-t,3);
    nodes.forEach((el,i)=>{
      const val=(targets[i]*eased);
      el.textContent=(t<1?val:targets[i]).toFixed(1);
    });
    bars.forEach((el,i)=>{
      el.style.width=(barTargets[i]*eased).toFixed(1)+'%';
    });
    if(t<1)scoreAnimRaf=requestAnimationFrame(tick);
  };
  scoreAnimRaf=requestAnimationFrame(tick);
}
function commitRender(dir){
  if(audioCleanup) audioCleanup();
  if(heroGradientCleanup){heroGradientCleanup();heroGradientCleanup=null;}
  const previousRoute=route, prevTaskMode=taskMode, prevExamView=examView();
  const expired=catchUp();
  if(expired&&full.status==='finished') history.replaceState(null,'','#overview');
  synchronizeRoute();
  const path=location.hash.slice(1)||'home';
  fullView=path==='full';
  quickView=path==='quick';
  if(locked()){
    fullView=full.mode!=='quick';
    quickView=full.mode==='quick';
  }
  taskMode=taskRoutes.indexOf(path);
  reviewingFull=path.startsWith('review-')&&full?.status==='finished'&&!!bank[path.slice(7)];
  if(examView()){
    state=locked()?full.data:draft;
    route=locked()?keys[full.step]:'listening';
  }else if(reviewingFull&&bank[path.slice(7)]){
    state=full.data;
    route=path.slice(7);
  }else{
    state=practice;
    route=taskMode>=0?'writing':keys.includes(path)||['practice','about','support','results','overview','full-results'].includes(path)?(path==='full-results'?'overview':path):'home';
  }
  if(route!==previousRoute||taskMode!==prevTaskMode||examView()!==prevExamView)writingDoneStep=false;
  if(previousRoute==='speaking'&&route!=='speaking'){
    SpeakingPractice.shutdown();
    for(const entries of speakingResponses.values())for(const entry of entries)delete entry.audio;
  }else SpeakingPractice.detach();
  if(bank[route]) currentPart[route]=examView()?(locked()?full.part:0):(state.positions?.[route]||0);
  const mode=examMode();
  const timerKey=taskMode>=0?path:route;
  const needsStart=(examView()&&!locked()&&!attemptProfiles.has(mode))||
    (!examView()&&!reviewingFull&&sections[route]&&!state.done[route]&&!attemptProfiles.has(taskMode>=0?path:route));
  if(needsStart)writingDoneStep=false;
  if(!needsStart&&!examView()&&!reviewingFull&&sections[route]&&route!=='listening'&&(!state.done[route]||taskMode>=0)&&!state.timers[timerKey]){
    state.timers[timerKey]=Date.now()+(taskMode<0?sections[route].time:writingCopy[taskMode].minutes)*60000;
    save();
  }
  setHeader();
  page.innerHTML=needsStart?startForm(examView()?mode:timerKey):
    route==='home'?home():route==='about'?aboutPage():route==='support'?supportPage():route==='practice'?practicePage():route==='overview'?overview(displayedResult):
    route==='results'?results():route==='listening'?listening():route==='reading'?reading():route==='writing'?writing():speaking();
  fillInputs();
  if(document.getElementById('home-hero'))attachHeroInteractiveGradient();
  if(document.getElementById('exam-audio'))attachPlayer();
  if(route==='writing'&&!needsStart)SpeakingPractice.warmupSemantic();
  if(document.getElementById('record')){
    const promptsList=activePrompts();
    const index=speakingEntries().length;
    SpeakingPractice.attach(commitSpeaking,index===promptsList.length-1,promptsList[index].preparationSeconds,askWebConfirm);
  }
  updateClock();
  animateScores();
  if(!document.startViewTransition){
    page.classList.remove('is-entering');
    void page.offsetWidth;
    page.dataset.dir=dir;
    page.classList.add('is-entering');
  }
  page.focus({preventScroll:true});window.scrollTo(0,0);
}
let activeViewTransition=null;
function render(){
  const lockTarget=attemptLockRoute();
  if(route==='speaking'&&lockTarget&&location.hash!=='#'+lockTarget){
    synchronizeRoute();
    return;
  }
  const nextPath=location.hash.slice(1)||'home';
  const prevWeight=navWeight(lastNavKey),nextWeight=navWeight(nextPath);
  const dir=nextPath===lastNavKey?'fade':nextWeight>prevWeight?'forward':nextWeight<prevWeight?'back':'fade';
  lastNavKey=nextPath;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(!hasRendered||reduced||!document.startViewTransition||document.hidden){
    hasRendered=true;
    commitRender(dir);
    return;
  }
  try{
    activeViewTransition?.skipTransition?.();
    document.documentElement.dataset.transition=dir;
    const transition=document.startViewTransition(()=>commitRender(dir));
    activeViewTransition=transition;
    transition.ready?.catch(()=>{});
    transition.updateCallbackDone?.catch(()=>{});
    transition.finished?.catch(()=>{}).finally(()=>{
      if(activeViewTransition===transition)activeViewTransition=null;
    });
  }catch{
    activeViewTransition=null;
    commitRender(dir);
  }
}
function setHeader(){
  const active = ['results','overview'].includes(route) || reviewingFull ? 'results' : route==='about' ? 'about' : route==='support' ? 'support' : route==='home' ? 'home' : 'practice';
  document.querySelectorAll('.site-head nav button').forEach(button=>{
    if(button.dataset.go===active)button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  const lockTarget=attemptLockRoute();
  const isLocked=!!lockTarget;
  document.querySelector('.brand').disabled=isLocked;
  document.querySelector('.site-head nav').hidden=isLocked;
  const ctaWrap=document.getElementById('header-cta-wrap');
  if(ctaWrap)ctaWrap.hidden=isLocked;
  const controls=document.getElementById('exam-head-controls');
  const labelEl=document.getElementById('exam-label');
  if(controls)controls.hidden=!isLocked;
  if(isLocked&&labelEl){
    if(locked()||examView())labelEl.textContent=configInProgress(full?.mode||examMode()||'full');
    else labelEl.textContent=(taskMode>=0?'Writing · Task '+(taskMode+1):sections[route]?.title||L('Practice','Latihan'))+L(' in progress',' sedang berlangsung');
  }
  updateNavIndicator();
  requestAnimationFrame(updateNavIndicator);
}
async function cancelAttempt(){
  const ok=await askWebConfirm({
    title:L('Cancel this timed session?','Batalkan sesi latihan ini?'),
    message:L('Unsubmitted responses in this session will be discarded and you will return to Practice.','Jawaban yang belum dikirim bakal dihapus dan kamu akan kembali ke halaman Latihan.'),
    confirmLabel:L('Yes, cancel & exit','Ya, batalkan & keluar'),
    cancelLabel:L('Keep working','Lanjut mengerjakan'),
    danger:true
  });
  if(!ok)return;
  writingDoneStep=false;
  if(audioCleanup)audioCleanup();
  SpeakingPractice.shutdown();
  const singleTarget=activeSingleLock;
  activeSingleLock=null;
  agreedTargets.clear();
  if(locked()||examView()){
    full=null;
    draft=empty();
    attemptProfiles.delete('full');
    attemptProfiles.delete('quick');
    try{sessionStorage.removeItem(fullKey);localStorage.removeItem(fullKey);}catch{}
  }
  if(singleTarget){
    attemptProfiles.delete(singleTarget);
    delete practice.timers[singleTarget];
    if(taskRoutes.includes(singleTarget)){
      if(practice.writingTaskDrafts)delete practice.writingTaskDrafts[taskRoutes.indexOf(singleTarget)];
    }else{
      if(bank[singleTarget])practice.answers[singleTarget]={};
      if(singleTarget==='listening')delete practice.tracks;
      if(singleTarget==='writing'){
        practice.essays=['',''];
        if(practice.positions)delete practice.positions.writing;
      }
      if(singleTarget==='speaking')speakingResponses.delete('single');
    }
    try{sessionStorage.setItem(storageKey,JSON.stringify(practice));}catch{}
  }
  const toast=document.getElementById('lock-toast');
  if(toast)toast.hidden=true;
  history.replaceState(null,'','#practice');
  render();
}
let finishing=false;
async function finish(key){
  if(finishing||route!==key||state.done[key]||(key!=='speaking'&&expiredSection()))return;
  finishing=true;
  const finishBtn=page.querySelector('[data-finish="'+key+'"],#submit-response');
  if(finishBtn)finishBtn.disabled=true;
  try{
    writingDoneStep=false;
    if(locked()){
      await advanceFullAsync(Date.now());
      history.replaceState(null,'',locked()?'#'+lockedRoute():'#overview');
    }else{
      const next=taskMode>=0?taskRoutes[taskMode]:key;
      const type=taskMode>=0?'Writing · Task '+(taskMode+1):'Single Skill · '+sections[key].title;
      displayedResult=resultSnapshot({name:singleAttemptName(),type,
        skills:[await assessmentAsync(state,key,taskMode,'single')],retake:next});
      if(bank[key]){state.done[key]={complete:true};singleResults.set(key,displayedResult);}
      if(key==='writing'){
        if(taskMode<0){
          state.essays=['',''];
          if(state.positions)delete state.positions.writing;
        }else if(state.writingTaskDrafts)delete state.writingTaskDrafts[taskMode];
      }
      attemptProfiles.delete(next);
      agreedTargets.delete(next);
      activeSingleLock=null;
      delete state.timers[next];
      save();
      history.replaceState(null,'','#overview');
    }
    render();
  }finally{
    finishing=false;
  }
}
function startRetake(next){
  if(attemptLockRoute()||!['full','quick',...keys,...taskRoutes].includes(next))return;
  writingDoneStep=false;
  attemptProfiles.delete(next);
  agreedTargets.delete(next);
  activeSingleLock=null;
  if(next==='full'||next==='quick'){
    draft=empty();
  }else if(taskRoutes.includes(next)){
    if(practice.writingTaskDrafts)delete practice.writingTaskDrafts[taskRoutes.indexOf(next)];
    delete practice.timers[next];
  }else{
    delete practice.done[next];
    delete practice.timers[next];
    if(bank[next]){practice.answers[next]={};singleResults.delete(next);}
    if(practice.positions)delete practice.positions[next];
    if(next==='listening')practice.tracks={};
    if(next==='writing')practice.essays=['',''];
    if(next==='speaking')speakingResponses.delete('single');
  }
  try{sessionStorage.setItem(storageKey,JSON.stringify(practice));}catch{}
  go(next);
}

function selectPart(index){
  const list=activeParts(route);
  if(!list?.[index]||index===currentPart[route]) return;
  if(examView()){
    if(!locked()||index!==full.part+1||expiredSection())return;
    full.part=index;
  }else{
    state.positions??={};state.positions[route]=index;
  }
  save();render();
}
function expiredSection(){
  if(locked()&&route!=='speaking'&&full.deadline<=Date.now()){render();return true;}
  return false;
}
function attachPlayer(){
  const audio=document.querySelector('#exam-audio'), play=document.querySelector('#play-audio');
  const replay=document.querySelector('#replay-audio'),status=document.querySelector('#audio-status');
  const deck=document.querySelector('#player-deck'),timeLabel=document.querySelector('#audio-time'),progressFill=document.querySelector('#audio-progress-fill');
  const track=listeningTrack(),attempt=state;
  let active=true,ready=false,busy=false,lastSave=0;
  function syncVisual(){
    if(!deck)return;
    const playing=!audio.paused&&!audio.ended;
    deck.classList.toggle('is-playing',playing);
    deck.classList.toggle('is-ended',!!track.ended);
    const cur=Number.isFinite(audio.currentTime)?Math.floor(audio.currentTime):Math.floor(track.position||0);
    const dur=Number.isFinite(audio.duration)&&audio.duration>0?Math.floor(audio.duration):0;
    if(timeLabel)timeLabel.textContent=displayTime(cur)+' / '+(dur?displayTime(dur):'--:--');
    if(progressFill)progressFill.style.width=(dur?Math.min(100,(audio.currentTime/audio.duration)*100):0)+'%';
  }
  function controls(message){
    play.hidden=track.ended||(!audio.paused&&!busy);
    play.disabled=busy;
    play.textContent=track.started?L('Resume recording','Lanjutkan rekaman'):L('Play recording','Putar rekaman');
    replay.hidden=!track.started;
    replay.disabled=busy||track.replayed;
    const playback=track.ended?L('Recording complete. ','Rekaman selesai. '):!audio.paused?L('Recording playing. ','Rekaman sedang diputar. '):'';
    status.textContent=message||(!track.started?'':playback+(track.replayed?L('Replay used.','Putar ulang sudah digunakan.'):L('One replay available.','Tersedia 1 kali putar ulang.')));
    syncVisual();
  }
  function checkpoint(force=false){
    syncVisual();
    if(!ready||!active||(!force&&Date.now()-lastSave<750)) return;
    if(attempt!==state||(!fullView&&attempt!==practice))return;
    if(track.position===audio.currentTime)return;
    track.position=audio.currentTime; lastSave=Date.now();save();
  }
  async function start(again){
    if(!active||busy||expiredSection()||(again?track.replayed:track.ended||!audio.paused))return;
    busy=true;ready=false;controls();
    const wasStarted=track.started;
    const previousPosition=track.position;
    if(again){track.replayed=true;track.position=0;save();}
    try{
      audio.currentTime=again?0:track.position;
      await audio.play();
      if(!active||expiredSection())return;
      if(examView()&&!locked()){
        const mode=quickView?'quick':'full',cfg=testConfigs[mode];
        full={id:crypto.randomUUID(),mode,status:'running',step:0,part:0,deadline:Date.now()+cfg.times.listening*60000,data:attempt,name:attemptProfiles.get(mode)?.name||''};
        setHeader();page.querySelector('.test-instructions')?.remove();
      }else if(!examView()&&!attempt.timers.listening){attempt.timers.listening=Date.now()+sections.listening.time*60000;}
      track.started=true;track.ended=false;

      track.position=audio.currentTime;ready=true;save();
      if(!wasStarted){
        document.getElementById('play-warning').hidden=true;
        const pane=document.querySelector('#questions-pane');
        pane.innerHTML=questionPane('listening');
        pane.classList.remove('panel-reveal');
        void pane.offsetWidth;
        pane.classList.add('panel-reveal');
        fillInputs();
      }
      busy=false;controls();updateClock();
    }catch{if(active){if(again){track.replayed=false;track.position=previousPosition;save();}busy=false;controls(L('The recording could not play. Try again.','Rekaman gagal diputar. Coba lagi.'));}}
  }
  play.onclick=()=>start(false);replay.onclick=()=>start(true);
  audio.onloadedmetadata=()=>syncVisual();
  audio.onplay=()=>syncVisual();
  audio.ontimeupdate=()=>checkpoint();audio.onpause=()=>{checkpoint(true);controls();};
  audio.onended=()=>{if(!ready)return;track.ended=true;track.position=audio.currentTime;save();controls();};
  const flush=()=>checkpoint(true);
  window.addEventListener('pagehide',flush);
  audioCleanup=()=>{checkpoint(true);active=false;audio.onloadedmetadata=audio.onplay=audio.onended=audio.ontimeupdate=audio.onpause=null;audio.pause();window.removeEventListener('pagehide',flush);audioCleanup=null;};
  controls();
}
function syncWritingDoneState(done){
  if(route!=='writing')return;
  writingDoneStep=done;
  const indices=activeWritingTasks();
  const pos=writingTaskPos(indices);
  const index=indices[pos];
  const hasNext=pos<indices.length-1;
  const count=words(writingDraft(index));
  const minimum=PracticeScoring.config.minimumWords[index];
  const card=document.getElementById('writing-done-card');
  const taskCard=page.querySelector('.write-task');
  const textarea=document.getElementById('essay'+index);
  if(taskCard)taskCard.classList.toggle('is-done-locked',done);
  if(textarea)textarea.readOnly=done;
  if(card)card.innerHTML=writingDoneCardHtml(index,count,minimum,hasNext);
  if(done){
    const nextBtn=document.getElementById('writing-next-btn');
    if(nextBtn)nextBtn.focus({preventScroll:false});
  }else if(textarea){
    textarea.focus();
  }
}
document.addEventListener('click',e=>{
  const moreMenu=document.getElementById('result-more-menu');
  if(moreMenu&&moreMenu.open&&!e.target.closest('#result-more-menu'))moreMenu.open=false;
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  if(moreMenu&&moreMenu.open&&button.closest('#result-more-menu'))moreMenu.open=false;
  const data=button.dataset;
  if(button.id==='theme-toggle'){applyTheme(currentTheme==='dark'?'light':'dark',true);return;}
  if(data.setLang){setLanguage(data.setLang);return;}
  if(expiredSection())return;
  if(['record','retake-response','prepare-response'].includes(button.id)&&Date.now()>=speakingDeadline()){
    expireSpeaking();
    return;
  }
  if(data.agree){agreedTargets.add(data.agree);render();return;}
  if(data.unagree){agreedTargets.delete(data.unagree);render();return;}
  if(data.writingDone){syncWritingDoneState(true);return;}
  if(data.writingEdit){syncWritingDoneState(false);return;}
  if(data.writingNext){
    const indices=activeWritingTasks();
    const nextPos=Math.min(indices.length-1,writingTaskPos(indices)+1);
    writingDoneStep=false;
    if(examView()){
      if(locked()){full.part=nextPos;saveFull();}
    }else{
      state.positions??={};
      state.positions.writing=nextPos;
      save();
    }
    render();
    return;
  }
  if(data.writingStep!==undefined){
    const indices=activeWritingTasks();
    const targetPos=Math.max(0,Math.min(indices.length-1,Number(data.writingStep)||0));
    if(examView()||targetPos===writingTaskPos(indices))return;
    writingDoneStep=false;
    state.positions??={};
    state.positions.writing=targetPos;
    save();
    render();
    return;
  }
  if(data.sampleCheck){
    if(typeof sampleQuizState.choice==='number'){
      sampleQuizState.checked=true;
      const box=document.getElementById('home-sample-work');
      if(box)box.innerHTML=renderSampleQuestionCard();
    }
    return;
  }
  if(data.sampleReset){
    sampleQuizState.choice=null;sampleQuizState.checked=false;
    const box=document.getElementById('home-sample-work');
    if(box)box.innerHTML=renderSampleQuestionCard();
    return;
  }
  if(data.sampleSwitch){
    sampleQuizState.index=(sampleQuizState.index+1)%homeSamplePassage.questions.length;
    sampleQuizState.choice=null;sampleQuizState.checked=false;
    const box=document.getElementById('home-sample-work');
    if(box)box.innerHTML=renderSampleQuestionCard();
    return;
  }
  if(data.heroSkill){
    if(heroSkillMeta[data.heroSkill]){
      heroSkillTab=data.heroSkill;
      page.querySelectorAll('[data-hero-skill]').forEach(tab=>{
        const active=tab.dataset.heroSkill===heroSkillTab;
        tab.classList.toggle('is-active',active);
        tab.setAttribute('aria-selected',String(active));
      });
      const panel=document.getElementById('hero-skill-panel');
      if(panel)panel.innerHTML=renderHeroSkillPreview();
    }
    return;
  }
  if(data.sampleResult){
    sampleResultTab=data.sampleResult==='speaking'?'speaking':'full';
    page.querySelectorAll('[data-sample-result]').forEach(tab=>{
      const active=tab.dataset.sampleResult===sampleResultTab;
      tab.classList.toggle('is-active',active);
      tab.setAttribute('aria-selected',String(active));
    });
    const body=document.getElementById('home-sample-result-body');
    if(body)body.innerHTML=renderSampleResultPreview();
    return;
  }
  if(data.readingLayout){
    readingPrefs.layout=data.readingLayout;
    saveReadingPrefs();
    const ws=document.getElementById('reading-workspace');
    if(ws)ws.dataset.layout=readingPrefs.layout;
    page.querySelectorAll('[data-reading-layout]').forEach(btnEl=>{
      const active=btnEl.dataset.readingLayout===readingPrefs.layout;
      btnEl.classList.toggle('is-active',active);
      btnEl.setAttribute('aria-pressed',String(active));
    });
    return;
  }
  if(data.readingScale){
    const order=['sm','md','lg'];
    const labels={sm:L('Compact','Ringkas'),md:L('Standard','Standar'),lg:L('Comfort','Nyaman')};
    const idx=order.indexOf(readingPrefs.scale);
    const nextIdx=Math.max(0,Math.min(order.length-1,idx+(data.readingScale==='up'?1:-1)));
    readingPrefs.scale=order[nextIdx];
    saveReadingPrefs();
    const ws=document.getElementById('reading-workspace');
    if(ws)ws.dataset.scale=readingPrefs.scale;
    const lbl=document.getElementById('reading-scale-label');
    if(lbl)lbl.textContent=labels[readingPrefs.scale];
    const downBtn=page.querySelector('[data-reading-scale="down"]');
    const upBtn=page.querySelector('[data-reading-scale="up"]');
    if(downBtn)downBtn.disabled=nextIdx===0;
    if(upBtn)upBtn.disabled=nextIdx===order.length-1;
    return;
  }
  if(data.readingJump){
    const target=document.getElementById(data.readingJump==='passage'?'reading-passage':'reading-questions');
    if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
    return;
  }
  if(data.go)go(data.go);
  else if(data.part!==undefined)selectPart(Number(data.part));
  else if(data.finish)finish(data.finish);
  else if(data.reset)startRetake(data.reset);
  else if(data.objectiveResult){
    const key=data.objectiveResult;
    displayedResult=singleResults.get(key)||resultSnapshot({type:'Single Skill · '+sections[key].title,skills:[assessment(state,key,-1,'single')],retake:key});
    singleResults.set(key,displayedResult);
    go('overview');
  }else if(data.resultAction)resultAction(data.resultAction);
  else if(data.resultId){
    displayedResult=storedResults().find(item=>item.id===data.resultId);
    go('overview');
  }else if(data.deleteId){
    if(writeHistory(storedResults().filter(item=>item.id!==data.deleteId)))render();
  }else if(button.id==='cancel-attempt')cancelAttempt();
  else if(button.id==='record')SpeakingPractice.record();
  else if(button.id==='stop')SpeakingPractice.stop();
  else if(button.id==='asr-retry')SpeakingPractice.retry();
  else if(button.id==='prepare-response')SpeakingPractice.prepare();
  else if(button.id==='submit-response')SpeakingPractice.advance();
  else if(button.id==='retake-response')SpeakingPractice.retake();
  else if(button.id==='skip-response')SpeakingPractice.advance(true);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const moreMenu=document.getElementById('result-more-menu');
    if(moreMenu&&moreMenu.open){
      moreMenu.open=false;
      moreMenu.querySelector('summary')?.focus();
    }
  }
});
page.addEventListener('submit',e=>{
  if(e.target.id!=='attempt-start')return;
  e.preventDefault();
  const form=e.target;
  const fields=new FormData(form);
  const name=fields.get('participant').trim();
  const referral=fields.get('referral');
  const nameInput=form.elements.participant;
  nameInput.setCustomValidity(name?'':L('Enter your name.','Tulis namamu dulu ya.'));
  if(!form.reportValidity()||!referralSources.includes(referral))return;
  const profile={name,referral,phone:fields.get('phone').trim(),social:fields.get('social').trim(),
    organization:(fields.get('organization')||'').trim()};
  const target=form.dataset.next;
  attemptProfiles.set(target,profile);
  if(!['full','quick'].includes(target))activeSingleLock=target;
  render();
});
page.addEventListener('change',e=>{
  if(e.target.dataset.sampleOption!==undefined){
    sampleQuizState.choice=Number(e.target.dataset.sampleOption);
    sampleQuizState.checked=false;
    const box=document.getElementById('home-sample-work');
    if(box)box.innerHTML=renderSampleQuestionCard();
    return;
  }
  if(e.target.id!=='attempt-referral')return;
  const label=document.getElementById('attempt-organization-field');
  const field=document.getElementById('attempt-organization');
  const relevant=['Campus','Company'].includes(e.target.value);
  label.hidden=!relevant;
  field.disabled=!relevant;
});
page.addEventListener('input',e=>{
  if(e.target.id==='attempt-name')e.target.setCustomValidity('');
  if(expiredSection())return;
  const el=e.target,{answer,essay}=el.dataset;
  if(answer!==undefined&&bank[route]&&!state.done[route]){
    if(route==='listening'&&!listeningTrack().started)return;
    if(el.value.trim())state.answers[route][answer]=el.type==='radio'?Number(el.value):el.value;
    else delete state.answers[route][answer];
    const total=activeBank(route).length,count=countAnswers(route,0,total);
    document.getElementById('answered').textContent=count+' '+L('of','dari')+' '+total+' '+L('answered','terjawab');
    const bar=document.getElementById('answered-bar');
    if(bar){
      bar.style.width=(total?Math.round(count/total*100):0)+'%';
      bar.classList.toggle('is-complete',count===total);
    }
  }else if(essay!==undefined&&!reviewingFull){
    if(taskMode<0)state.essays[essay]=el.value;
    else (state.writingTaskDrafts??={})[essay]=el.value;
    const count=words(el.value),minimum=PracticeScoring.config.minimumWords[essay];
    const pct=Math.min(100,Math.round(count/minimum*100)),met=count>=minimum;
    document.getElementById('words'+essay).textContent=count+' / '+minimum+' '+L('words','kata');
    const wbar=document.getElementById('word-bar'+essay);
    if(wbar){wbar.style.width=pct+'%';wbar.classList.toggle('is-complete',met);}
    const wstatus=document.getElementById('word-status'+essay);
    if(wstatus){wstatus.classList.toggle('is-met',met);wstatus.textContent=met?L('✓ Target word count met','✓ Target jumlah kata terpenuhi'):L(`${minimum-count} words to target`,`Kurang ${minimum-count} kata lagi`);}
  }else return;
  save();
});
page.addEventListener('pointermove',e=>{
  const surface=e.target.closest('.spotlight-surface');
  if(!surface)return;
  const rect=surface.getBoundingClientRect();
  surface.style.setProperty('--mx',(e.clientX-rect.left)+'px');
  surface.style.setProperty('--my',(e.clientY-rect.top)+'px');
  surface.style.setProperty('--spot','1');
});
page.addEventListener('pointerout',e=>{
  const surface=e.target.closest('.spotlight-surface');
  if(surface&&!surface.contains(e.relatedTarget))surface.style.setProperty('--spot','0');
});
const setPracticeSkill=(index)=>{
  page.querySelectorAll('.duration-bar').forEach(bar=>{
    if(index===null)bar.removeAttribute('data-active');
    else bar.dataset.active=String(index);
  });
  page.querySelectorAll('.duration-list [data-skill]').forEach(el=>el.classList.toggle('is-highlighted',Number(el.dataset.skill)===index));
};
page.addEventListener('pointerover',e=>{
  const item=e.target.closest('[data-skill-index],[data-skill]');
  if(item)setPracticeSkill(Number(item.dataset.skillIndex??item.dataset.skill));
});
page.addEventListener('pointerout',e=>{
  const item=e.target.closest('[data-skill-index],[data-skill]');
  if(item&&!item.contains(e.relatedTarget))setPracticeSkill(null);
});
page.addEventListener('focusin',e=>{
  const item=e.target.closest('[data-skill-index],[data-skill]');
  if(item)setPracticeSkill(Number(item.dataset.skillIndex??item.dataset.skill));
});
page.addEventListener('focusout',e=>{
  const item=e.target.closest('[data-skill-index],[data-skill]');
  if(item)setPracticeSkill(null);
});
window.addEventListener('resize',updateNavIndicator);
window.addEventListener('hashchange',render);
window.addEventListener('beforeunload',e=>{
  if(attemptLockRoute()){
    e.preventDefault();
    e.returnValue='';
  }
});
window.addEventListener('pagehide',()=>{
  SpeakingPractice.shutdown();
  speakingResponses.clear();
});
window.addEventListener('pageshow',e=>{if(e.persisted){full=readFull();render();}});
window.addEventListener('storage',e=>{
  if(e.key===historyKey&&['results','overview'].includes(route))render();
});
document.querySelector('.skip').onclick=e=>{e.preventDefault();page.focus();};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock();});
applyChromeI18n();
render();setInterval(updateClock,500);
