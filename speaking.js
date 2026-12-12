const speakingPrompts=[
  {
    id:'p1-daily-routine',part:1,title:'Everyday routines',
    text:'What part of your daily routine do you enjoy most?',
    terms:['routine','weekday','weekend','habit','free time','morning','evening','work','schedule','relax'],
    concepts:[
      ['routine','schedule','habit','daily','everyday','every day','usually','normally'],
      ['morning','afternoon','evening','every night','wake','breakfast','coffee','tea','walk','exercise','read','commute','relax','cook','shower'],
      ['work','study','sleep','rest','calm','focused','energy','start my day']
    ]
  },
  {
    id:'p1-weekday-habits',part:1,title:'Everyday routines',
    text:'Have your weekday habits changed recently?',
    terms:['weekday','habit','changed','recently','routine','schedule','work','study'],
    concepts:[
      ['weekday','workday','monday','week','daily','habit','routine','schedule'],
      ['change','changed','different','shift','adjusted','before','used to','now','nowadays','recently','lately','these days'],
      ['work','study','office','remote','home','class','commute','sleep','wake','earlier','later']
    ]
  },
  {
    id:'p1-free-time',part:1,title:'Everyday routines',
    text:'How do you plan your free time?',
    terms:['plan','free time','schedule','weekend','hobby','relax'],
    concepts:[
      ['plan','organize','organise','schedule','decide','arrange','calendar','list','spontaneous'],
      ['free time','spare time','leisure','weekend','evening','off','after work','holiday'],
      ['relax','friends','family','sport','read','movie','travel','rest','hobby','hobbies','game','gym']
    ]
  },
  {
    id:'p1-weekend-going-out',part:1,title:'Everyday routines',
    text:'Do people in your area tend to go out at weekends?',
    terms:['people','area','go out','weekend','neighborhood','city'],
    concepts:[
      ['people','neighbors','neighbours','locals','residents','everyone','friends','families','young'],
      ['area','neighborhood','neighbourhood','city','town','place','community','street','district'],
      ['go out','visit','hang out','mall','cafe','restaurant','park','cinema','market','stay home','stay indoors'],
      ['weekend','weekends','saturday','sunday']
    ]
  },
  {
    id:'p1-do-more-often',part:1,title:'Everyday routines',
    text:'What would you like to do more often?',
    terms:['more often','regularly','hobby','time','wish','like'],
    concepts:[
      ['more often','frequently','regularly','more time','wish','want','hope','like to','would love','plan to'],
      ['hobby','exercise','sport','read','reading','travel','cook','sleep','family','friends','learn','practice','practise','walk','run','write']
    ]
  },
  {
    id:'p1-keep-new-habit',part:1,title:'Everyday routines',
    text:'Is it easy for you to keep a new habit?',
    terms:['easy','hard','keep','habit','routine','consistent'],
    concepts:[
      ['easy','hard','difficult','challenging','simple','tough','struggle'],
      ['keep','stick','maintain','continue','consistent','consistency','build','follow','quit'],
      ['habit','routine','new','goal','discipline','reminder','schedule','track']
    ]
  },
  {
    id:'p2-useful-skill',part:2,title:'A useful skill',preparationSeconds:60,
    terms:['skill','learn','practice','practise','useful','hobby','cook','drive','code','language'],
    concepts:[
      ['skill','ability','talent','cooking','cook','driving','drive','coding','programming','design','language','speaking','swimming','editing','sewing','repair','photography','baking','budgeting','excel','guitar','writing'],
      ['learn','learned','learnt','taught','practice','practised','course','youtube','tutorial','mentor','friend','family','outside school','self-taught','watch','watched'],
      ['use','apply','help','helpful','useful','benefit','work','daily','life','job','problem','save time','independent','emergency']
    ],
    instruction:'Prepare for one minute, then speak for up to two minutes.',
    text:'Describe a useful skill you learned outside school. Say what it was, how you learned it, when you use it, and why you still find it useful.'
  },
  {
    id:'p2-skill-followup',part:2,title:'Follow-up',
    terms:['skill','practice','practise','regularly','often','use','still'],
    concepts:[
      ['still','continue','now','today','these days','regularly','often','every week','daily','sometimes','rarely','stopped'],
      ['practise','practice','use','skill','do it','keep','improve','apply','sharp']
    ],
    text:'Do you still practise this skill regularly?'
  },
  {
    id:'p3-future-skills',part:3,title:'Learning and work',
    text:'What skills will employers value more in the future?',
    terms:['skills','employers','value','future','work','technology','communication'],
    concepts:[
      ['skill','skills','ability','competency','adaptability','communication','critical thinking','problem solving','teamwork','digital','ai','coding','data','leadership','creativity','empathy'],
      ['employer','employers','company','companies','business','hiring','manager','workplace','job','career','recruiter'],
      ['future','ahead','coming years','tomorrow','automation','technology','changing','evolving']
    ]
  },
  {
    id:'p3-company-training',part:3,title:'Learning and work',
    text:'Should companies pay for their employees’ training?',
    terms:['companies','pay','employees','training','work','invest','employer'],
    concepts:[
      ['company','companies','employer','employers','business','firm','organization','organisation'],
      ['pay','fund','sponsor','cover','invest','cost','budget','free','support','afford'],
      ['employee','employees','staff','worker','workers','team'],
      ['training','upskill','course','workshop','education','development','retention','loyalty','productivity','skill']
    ]
  },
  {
    id:'p3-short-online-videos',part:3,title:'Learning and work',
    text:'What are the advantages and disadvantages of learning from short online videos?',
    terms:['advantages','disadvantages','learning','short','online','videos'],
    concepts:[
      ['advantage','advantages','benefit','benefits','pro','pros','convenient','fast','quick','accessible','free','visual','easy'],
      ['disadvantage','disadvantages','drawback','drawbacks','con','cons','limit','shallow','distraction','misinformation','incomplete','depth','surface'],
      ['learn','learning','study','tutorial','short','online','video','videos','youtube','tiktok','reels','clip']
    ]
  },
  {
    id:'p3-rural-urban-training',part:3,title:'Learning and work',
    text:'How might access to training differ between rural and urban areas?',
    terms:['access','training','differ','rural','urban','areas','city','village'],
    concepts:[
      ['rural','village','villages','countryside','remote','small town','agricultural'],
      ['urban','city','cities','metropolitan','big city','town','downtown'],
      ['access','opportunity','opportunities','available','internet','broadband','center','centre','institute','commute','travel','cost','gap','differ','difference','in-person','online'],
      ['training','course','courses','workshop','education','skills','learning','vocational','program']
    ]
  }
];

const SpeakingPractice=(()=>{
  const settings=PracticeScoring.config.asr;
  let current,worker,requestSeq=0,consecutiveFailures=0,preparedModel='',preparedSemantic=false;
  const pending=new Map();
  const node=id=>document.getElementById(id);
  function tracks(stream){stream?.getTracks().forEach(track=>track.stop());}

  function clearAudioUrl(session){
    if(session?.audioUrl){
      try{URL.revokeObjectURL(session.audioUrl);}catch{}
      session.audioUrl='';
    }
  }
  function selectedModel(){
    return settings.localModel||'onnx-community/whisper-tiny';
  }
  function resetWorker(message='Audio processing interrupted'){
    if(worker){
      worker.terminate();
      worker=null;
    }
    preparedModel='';
    preparedSemantic=false;
    for(const entry of pending.values()){
      clearTimeout(entry.timer);
      entry.reject(new Error(message));
    }
    pending.clear();
  }
  function ensureWorker(){
    if(worker)return worker;
    worker=new Worker('transcription-worker.js?v=4',{type:'module'});
    worker.onmessage=({data})=>{
      if(!data||data.type==='progress')return;
      const entry=pending.get(data.id);
      if(!entry)return;
      clearTimeout(entry.timer);
      pending.delete(data.id);
      if(data.ok)entry.resolve(data);
      else entry.reject(new Error(data.error||'Could not finish processing'));
    };
    worker.onerror=()=>resetWorker('Could not finish saving recording');
    return worker;
  }
  function callWorker(payload,timeoutMs=settings.timeoutMs){
    return new Promise((resolve,reject)=>{
      const id=++requestSeq;
      let w;
      try{w=ensureWorker();}
      catch(err){reject(err);return;}
      const timer=setTimeout(()=>{
        pending.delete(id);
        reject(new Error('Processing timed out'));
      },timeoutMs);
      pending.set(id,{resolve,reject,timer});
      w.postMessage({id,...payload});
    });
  }
  function warmup(){
    const model=selectedModel();
    if(typeof Worker==='undefined')return;
    if(preparedModel!==model){
      preparedModel=model;
      callWorker({type:'prepare',model,revision:settings.revisions?.[model]||''},settings.timeoutMs)
        .catch(()=>{if(preparedModel===model)preparedModel='';});
    }
    warmupSemantic();
  }
  function warmupSemantic(){
    if(typeof Worker==='undefined'||preparedSemantic)return;
    preparedSemantic=true;
    callWorker({type:'prepare-semantic'},30000).catch(()=>{preparedSemantic=false;});
  }
  async function scoreSimilarity(pairs){
    if(typeof Worker==='undefined'||!Array.isArray(pairs)||!pairs.length)return null;
    try{
      const res=await callWorker({type:'similarity',pairs},9000);
      return Array.isArray(res?.scores)?res.scores:null;
    }catch{
      return null;
    }
  }

  function startDictation(session){
    const SR=typeof window!=='undefined'&&(window.SpeechRecognition||window.webkitSpeechRecognition);
    if(!SR)return;
    try{
      const rec=new SR();
      rec.continuous=true;
      rec.interimResults=true;
      rec.maxAlternatives=1;
      rec.lang='en-US';
      session.dictation={rec,finalText:'',interimText:'',accumulated:'',ended:false,donePromise:null};
      let resolveEnd;
      session.dictation.donePromise=new Promise(r=>{resolveEnd=r;});

      const renderLive=()=>{
        const box=node('speaking-live-dictate');
        if(!box||session!==current||session.stage!=='recording')return;
        const combined=[session.dictation.accumulated,session.dictation.finalText,session.dictation.interimText]
          .filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
        box.hidden=false;
        box.textContent=combined||'Speak now: your words appear here live…';
        box.classList.toggle('is-placeholder',!combined);
      };

      rec.onresult=event=>{
        if(!session.dictation)return;
        let finals='';
        let interims='';
        for(let i=0;i<event.results.length;i++){
          const res=event.results[i];
          const piece=(res[0]?.transcript||'').trim();
          if(!piece)continue;
          if(res.isFinal)finals+=(finals?' ':'')+piece;
          else interims+=(interims?' ':'')+piece;
        }
        session.dictation.finalText=finals;
        session.dictation.interimText=interims;
        renderLive();
      };
      rec.onerror=()=>{};
      rec.onend=()=>{
        if(!session.dictation)return;
        if(session.stage==='recording'&&!session.dictation.stopping){
          const kept=[session.dictation.finalText,session.dictation.interimText].filter(Boolean).join(' ').trim();
          if(kept){
            session.dictation.accumulated=[session.dictation.accumulated,kept].filter(Boolean).join(' ').trim();
            session.dictation.finalText='';
            session.dictation.interimText='';
          }
          try{rec.start();return;}catch{}
        }
        session.dictation.ended=true;
        resolveEnd();
      };
      rec.start();
      renderLive();
    }catch{
      session.dictation=null;
    }
  }
  async function stopDictation(session){
    const dict=session?.dictation;
    if(!dict)return '';
    dict.stopping=true;
    try{dict.rec.stop();}catch{}
    await Promise.race([
      dict.donePromise,
      new Promise(r=>setTimeout(r,450))
    ]);
    return [dict.accumulated,dict.finalText,dict.interimText].filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
  }

  function stopVisualizer(session){
    if(!session?.visualizer)return;
    const {raf,ctx,source}=session.visualizer;
    if(raf)cancelAnimationFrame(raf);
    try{source?.disconnect();}catch{}
    ctx?.close?.().catch(()=>{});
    session.visualizer=null;
  }
  function startVisualizer(session,stream){
    stopVisualizer(session);
    const canvas=node('speaking-waveform');
    const Context=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
    if(!canvas||!Context)return;
    try{
      const ctx=new Context();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      const source=ctx.createMediaStreamSource(stream);
      const analyser=ctx.createAnalyser();
      analyser.fftSize=128;
      analyser.smoothingTimeConstant=.7;
      source.connect(analyser);
      const freqData=new Uint8Array(analyser.frequencyBinCount);
      const timeData=new Uint8Array(analyser.fftSize);
      const draw=()=>{
        if(session!==current||session.stage!=='recording'){stopVisualizer(session);return;}
        const dpr=window.devicePixelRatio||1;
        const w=canvas.clientWidth||220,h=canvas.clientHeight||38;
        if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
          canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        }
        const g=canvas.getContext('2d');
        g.setTransform(dpr,0,0,dpr,0,0);
        g.clearRect(0,0,w,h);
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);
        let sumSq=0;
        for(let i=0;i<timeData.length;i++){
          const centered=(timeData[i]-128)/128;
          sumSq+=centered*centered;
        }
        const rms=Math.sqrt(sumSq/timeData.length);
        session.micPeak=Math.max(session.micPeak||0,rms);
        const hintEl=node('speaking-mic-hint');
        if(hintEl){
          const elapsed=(performance.now()-session.startedTick)/1000;
          if(session.micPeak>=0.008){
            hintEl.textContent='Voice detected';
            hintEl.dataset.state='active';
          }else if(elapsed>1.6){
            hintEl.textContent='Input level is very quiet. Speak closer to your mic';
            hintEl.dataset.state='low';
          }else{
            hintEl.textContent='Listening…';
            hintEl.dataset.state='idle';
          }
        }
        const bars=28,gap=3,barW=Math.max(2,(w-gap*(bars-1))/bars);
        const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        for(let i=0;i<bars;i++){
          const bin=freqData[Math.min(freqData.length-1,Math.floor(i*freqData.length/bars))];
          const boosted=Math.min(1,Math.max(bin/255,rms*3.6));
          const level=reduceMotion?.28:Math.max(.14,boosted);
          const barH=Math.max(4,level*(h-6));
          const x=i*(barW+gap),y=(h-barH)/2;
          g.fillStyle=level>.45?'#46296f':'#8b7bb2';
          g.beginPath();
          if(g.roundRect)g.roundRect(x,y,barW,barH,barW/2);
          else g.rect(x,y,barW,barH);
          g.fill();
        }
        session.visualizer.raf=requestAnimationFrame(draw);
      };
      session.visualizer={ctx,source,raf:requestAnimationFrame(draw)};
    }catch{}
  }

  function stop(){
    const session=current;
    if(session?.stage!=='recording')return;
    session.stoppedAt=Date.now();
    session.recordingSeconds=(performance.now()-session.startedTick)/1000;
    clearInterval(session.timer);
    stopVisualizer(session);
    set(session,'stopping','Saving your recording…');
    if(session.capture.state==='recording'){
      try{session.capture.requestData();}catch{}
      session.capture.stop();
    }
    tracks(session.stream);
  }
  function detach(){
    if(!current)return;
    const session=current;
    current=null;
    if(session.dictation){
      session.dictation.stopping=true;
      try{session.dictation.rec.abort?.();}catch{}
    }
    stopVisualizer(session);
    if(session.capture?.state==='recording'){
      try{session.capture.requestData();}catch{}
      session.capture.stop();
    }
    tracks(session.stream);
    clearInterval(session.timer);
    clearInterval(session.preparationTimer);
    clearAudioUrl(session);
    session.blob=null;
  }
  function shutdown(){
    detach();
    consecutiveFailures=0;
    resetWorker('Speaking session closed');
  }

  function recordFailure(session,failure,message){
    consecutiveFailures++;
    session.failure=failure;
    set(session,'error',message);
  }

  function refresh(session){
    if(session!==current||!node('record-status'))return;
    const {stage,expired}=session;
    const prepAvailable=session.preparationSeconds>0&&!session.preparationComplete;
    node('speaking-preparation').hidden=stage!=='idle'||!prepAvailable;
    node('prepare-response').hidden=!!session.preparationDeadline;
    node('record-status').textContent=session.message;
    node('record').hidden=expired||!['idle','error'].includes(stage);
    node('record').textContent=stage==='error'?'Record again':prepAvailable?'Record now':'Start recording';
    node('stop').hidden=stage!=='recording';
    node('record-clock').hidden=stage!=='recording';
    if(node('speaking-record-bar'))node('speaking-record-bar').hidden=stage!=='recording';
    const liveBox=node('speaking-live-dictate');
    if(liveBox&&stage!=='recording'){
      liveBox.hidden=true;
      liveBox.textContent='';
    }
    const micHint=node('speaking-mic-hint');
    if(micHint){
      micHint.hidden=stage!=='recording';
      if(stage!=='recording'){micHint.textContent='';micHint.dataset.state='idle';}
    }
    const progressEl=node('response-progress');
    if(progressEl){
      progressEl.hidden=!['stopping','processing'].includes(stage);
      progressEl.removeAttribute('value');
      progressEl.removeAttribute('max');
    }
    const playbackWrap=node('speaking-playback-wrap');
    const playback=node('speaking-playback');
    if(playbackWrap&&playback){
      const showPlayback=!!session.audioUrl&&['ready','error'].includes(stage);
      playbackWrap.hidden=!showPlayback;
      if(showPlayback&&playback.getAttribute('src')!==session.audioUrl){
        playback.src=session.audioUrl;
      }else if(!showPlayback&&playback.hasAttribute('src')){
        playback.pause();
        playback.removeAttribute('src');
        playback.load();
      }
    }
    const deviceWarning=node('speaking-device-warning');
    if(deviceWarning){
      deviceWarning.hidden=!(consecutiveFailures>=3&&['idle','error'].includes(stage));
    }
    node('response-review').hidden=stage!=='ready';
    const transcriptEl=node('speaking-transcript');
    if(transcriptEl){
      transcriptEl.textContent=session.text||'';
    }
    node('transcript-guidance').textContent=expired?'Listen back and review your answer before submitting.':
      'Verbatim spoken transcript (read-only). Submit to evaluate or retake.';
    node('retake-response').hidden=expired||stage!=='ready';
    const canSkip=['idle','error','ready'].includes(stage);
    node('skip-response').hidden=!canSkip;
    node('skip-response').textContent=expired?'Finish Speaking':'Skip question';
    node('speaking-expired').hidden=!expired;
    node('asr-retry').hidden=!(stage==='error'&&session.blob&&session.failure==='Transcription unavailable');
    node('submit-response').textContent=expired||session.last?'Submit and finish':'Submit';
  }
  function set(session,stage,message){Object.assign(session,{stage,message});refresh(session);}
  function attach(onSubmit,last,preparationSeconds=0,onConfirm=null){
    current={stage:'idle',message:'',onSubmit,onConfirm,last,preparationSeconds,audioUrl:'',micPeak:0};
    refresh(current);
    warmup();
  }
  function prepare(){
    const session=current;
    if(!session?.preparationSeconds||session.stage!=='idle'||session.preparationDeadline||session.preparationComplete)return;
    session.preparationDeadline=Date.now()+session.preparationSeconds*1000;
    const tick=()=>{
      const seconds=Math.max(0,Math.ceil((session.preparationDeadline-Date.now())/1000));
      node('preparation-clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      const prepFill=node('prep-progress-fill');
      if(prepFill)prepFill.style.width=Math.max(0,Math.min(100,(seconds/session.preparationSeconds)*100))+'%';
      if(seconds===0){
        clearInterval(session.preparationTimer);
        session.preparationComplete=true;
        set(session,'idle','Preparation complete. Start recording when ready.');
      }
    };
    session.preparationTimer=setInterval(tick,250);
    refresh(session);
    tick();
  }
  function expire(){
    const session=current;
    if(!session||(!session.expired&&!['recording','stopping','processing','ready'].includes(session.stage)))return false;
    if(session.expired)return true;
    session.expired=true;
    if(session.stage==='recording')stop();
    else refresh(session);
    return true;
  }

  async function openMicrophone(){
    const primary={audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:true,channelCount:1}};
    try{
      return await navigator.mediaDevices.getUserMedia(primary);
    }catch(error){
      if(error?.name==='NotAllowedError'||error?.name==='PermissionDeniedError')throw error;
      return navigator.mediaDevices.getUserMedia({audio:true});
    }
  }

  async function record(){
    const session=current;
    if(!session||session.expired||!['idle','error'].includes(session.stage))return;
    clearInterval(session.preparationTimer);
    clearAudioUrl(session);
    session.preparationComplete=true;
    Object.assign(session,{blob:null,text:'',segments:[],signal:null,failure:null,quality:null,attempt:null,micPeak:0,dictation:null});
    set(session,'requesting','Waiting for microphone permission…');
    let stream;
    try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
        recordFailure(session,'Recording unavailable','Microphone recording is unavailable in this browser.');
        return;
      }
      stream=await openMicrophone();
      if(session!==current){tracks(stream);return;}
      const mimeType=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus','audio/ogg']
        .find(type=>MediaRecorder.isTypeSupported?.(type));
      const capture=mimeType?new MediaRecorder(stream,{mimeType,audioBitsPerSecond:96000}):new MediaRecorder(stream);
      const chunks=[];
      session.stream=stream;
      session.capture=capture;
      capture.ondataavailable=event=>{if(event.data&&event.data.size>0)chunks.push(event.data);};
      capture.onstop=async()=>{
        tracks(stream);
        clearInterval(session.timer);
        stopVisualizer(session);
        const liveText=await stopDictation(session);
        if(session!==current||session.stage==='error')return;
        if(!session.stoppedAt){
          session.stoppedAt=Date.now();
          session.recordingSeconds=(performance.now()-session.startedTick)/1000;
        }
        session.blob=new Blob(chunks,{type:capture.mimeType||chunks[0]?.type||'audio/webm'});
        if(!session.blob.size){
          recordFailure(session,'Empty recording','No audio was captured. Try recording again.');
          return;
        }
        session.audioUrl=URL.createObjectURL(session.blob);
        session.liveText=liveText;
        process(session);
      };
      capture.onerror=()=>{
        clearInterval(session.timer);
        stopVisualizer(session);
        stopDictation(session);
        tracks(stream);
        recordFailure(session,'Recording interrupted','Recording stopped unexpectedly. Try recording again.');
      };
      capture.start(250);
      Object.assign(session,{startedAt:Date.now(),startedTick:performance.now(),stoppedAt:null,recordingSeconds:null});
      set(session,'recording','Recording…');
      startVisualizer(session,stream);
      startDictation(session);
      const clock=()=>{
        if(session!==current||session.stage!=='recording')return;
        const seconds=Math.floor((performance.now()-session.startedTick)/1000);
        node('record-clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
        if(seconds>=settings.maxRecordingSeconds)stop();
      };
      session.timer=setInterval(clock,250);
      clock();
    }catch(error){
      tracks(stream);
      if(session!==current)return;
      const denied=error?.name==='NotAllowedError'||error?.name==='PermissionDeniedError';
      recordFailure(
        session,
        denied?'Microphone access denied':'Microphone unavailable',
        denied
          ?'Microphone permission was denied. Allow it in your browser and try again.'
          :'The microphone is unavailable. Check your device and try again.'
      );
    }
  }

  async function decode(blob){
    const Context=window.AudioContext||window.webkitAudioContext;
    const context=new Context();
    try{
      const buffer=await context.decodeAudioData(await blob.arrayBuffer());
      const sampleRate=settings.sampleRate;
      const OfflineContext=window.OfflineAudioContext||window.webkitOfflineAudioContext;
      const offline=new OfflineContext(1,Math.max(1,Math.round(buffer.duration*sampleRate)),sampleRate);
      const source=offline.createBufferSource();
      source.buffer=buffer;
      source.connect(offline.destination);
      source.start();
      return (await offline.startRendering()).getChannelData(0);
    }finally{
      await context.close().catch(()=>{});
    }
  }
  function normalizeForAsr(samples){
    let peak=0;
    for(let i=0;i<samples.length;i++){
      const abs=Math.abs(samples[i]);
      if(abs>peak)peak=abs;
    }
    if(!peak||peak>=0.18)return samples;
    const gain=Math.min(12,0.75/peak);
    const boosted=new Float32Array(samples.length);
    for(let i=0;i<samples.length;i++)boosted[i]=Math.max(-1,Math.min(1,samples[i]*gain));
    return boosted;
  }

  async function process(session){
    if(!session?.blob||session.stage==='processing')return;
    set(session,'processing','Saving your recording…');
    const started=performance.now();
    const model=selectedModel();
    try{
      const samples=await decode(session.blob);
      if(session!==current)return;
      const signal=PracticeScoring.audio(samples,settings.sampleRate);
      session.signal=signal;
      const duration=samples.length/settings.sampleRate;
      const hasSound=!!signal?.hasAudio||session.micPeak>=0.008;
      if(!hasSound||duration<settings.minimumSpeechSeconds){
        recordFailure(
          session,
          'No clear audio detected',
          session.expired
            ?'The recording did not contain clear speech.'
            :'No clear audio was detected. Replay your clip below or record again closer to the mic.'
        );
        return;
      }

      let text=(session.liveText||'').trim();
      let segments=[];
      let usedModel='live-dictation';
      let timing={totalMs:Math.round(performance.now()-started)};

      if(!PracticeScoring.words(text)){
        const asrSamples=normalizeForAsr(samples);
        const result=await callWorker({
          type:'transcribe',
          samples:asrSamples,
          model,
          revision:settings.revisions?.[model]||'',
          language:''
        });
        if(session!==current)return;
        text=(result.text||'').trim();
        segments=result.segments||[];
        usedModel=model;
        timing={loadMs:result.loadMs,inferenceMs:result.inferenceMs,reused:result.reused,totalMs:Math.round(performance.now()-started)};
      }

      if(!PracticeScoring.words(text)){
        recordFailure(
          session,
          'No speech recognized',
          'No clear words were recognized in that recording. Replay your clip below or record again.'
        );
        return;
      }
      consecutiveFailures=0;
      // If mic captured genuine speech with live words, ensure reliable signal even during continuous speech
      const effectiveSignal=(signal&&!signal.reliable&&!signal.clipped&&signal.hasAudio&&PracticeScoring.words(text)>=4&&duration>=0.8)
        ?{...signal,reliable:true,span:Math.max(signal.span||0,duration*0.85),speech:Math.max(signal.speech||0,duration*0.75)}
        :signal;
      session.signal=effectiveSignal;
      const quality=PracticeScoring.transcriptQuality(text,effectiveSignal,duration);
      showTranscript(session,{text,segments,quality,timing,model:usedModel});
      node('submit-response')?.focus();
    }catch(error){
      if(session!==current)return;
      recordFailure(
        session,
        'Transcription unavailable',
        error?.message||'We couldn’t save the transcript right now. Try again or record a new answer.'
      );
    }
  }
  function showTranscript(session,attempt){
    session.attempt=attempt;
    Object.assign(session,attempt,{failure:null});
    set(session,'ready',attempt.quality==='limited'?
      'Audio timing was limited. Replay your recording or retake if needed.' :'');
  }
  function retry(){if(current?.stage==='error')process(current);}
  function retake(){
    const session=current;
    if(session?.stage!=='ready'||session.expired)return;
    clearAudioUrl(session);
    Object.assign(session,{blob:null,text:'',liveText:'',segments:[],signal:null,quality:null,timing:null,micPeak:0});
    set(session,'idle','');
    record();
  }
  async function advance(skip=false){
    const session=current;
    if(!session||(!skip&&session.stage!=='ready'))return;
    if(skip&&!['idle','error','ready'].includes(session.stage))return;
    if(skip&&!session.expired){
      const confirmed=session.onConfirm
        ?await session.onConfirm({
          title:'Skip this question?',
          message:'Are you sure you want to skip this question? No spoken response will be scored for it.',
          confirmLabel:'Yes, skip',
          cancelLabel:'Keep answering'
        })
        :true;
      if(!confirmed||session!==current)return;
    }
    if(skip)consecutiveFailures=0;
    const {blob,text,segments,signal,startedAt,stoppedAt,recordingSeconds,quality,timing,model:usedModel,failure,expired}=session;
    clearAudioUrl(session);
    session.stage='submitted';
    const metadata={audio:blob,startedAt,stoppedAt,recordingSeconds,ruleVersion:PracticeScoring.config.version};
    session.onSubmit(skip?{...metadata,reason:failure||'Skipped'}:
      {...metadata,text,segments,signal,quality,timing,model:usedModel,confirmed:true,disputed:false},!!expired);
  }
  return {attach,detach,shutdown,record,stop,retake,advance,expire,prepare,warmupSemantic,scoreSimilarity,retry};
})();
