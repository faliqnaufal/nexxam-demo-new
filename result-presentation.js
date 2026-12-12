// Only participant-facing fields pass into the result page, PDF and shared summary.
const ResultPresentation=(()=>{
  const titles={listening:'Listening',reading:'Reading',writing:'Writing',speaking:'Speaking'};
  const band=value=>PracticeScoring.half(value).toFixed(1);

  function bandToCefr(value){
    const score=Number(value);
    if(!Number.isFinite(score))return null;
    if(score>=8.5)return {code:'C2',label:'Proficient',name:'C2 Proficient'};
    if(score>=7.0)return {code:'C1',label:'Advanced',name:'C1 Advanced'};
    if(score>=5.5)return {code:'B2',label:'Upper Intermediate',name:'B2 Upper Intermediate'};
    if(score>=4.0)return {code:'B1',label:'Intermediate',name:'B1 Intermediate'};
    return {code:'A2',label:'Elementary',name:'A2 Elementary'};
  }

  function speakingEvidence(report){
    return report.evidence||(
      report.responses?.some(item=>item.status==='Transcribed')?'partial':
        report.responses?.some(item=>!['Skipped','No response'].includes(item.status))?'unclear':'none');
  }

  function speakingFeedback(state,report){
    if(state==='none'||state==='unclear')return 'Try Speaking again in a quiet place with a working microphone so enough clear speech is captured.';
    if(report.relevanceStatus==='off-topic')return 'Answer the exact question first before adding personal stories, then back it up with a reason.';
    const gramCrit=(report.criteria||[]).find(c=>c.label==='Grammatical Range and Accuracy');
    if(gramCrit?.flags?.length){
      const f=gramCrit.flags[0];
      return `${f.reason} (from your answer: “${f.example}”)`;
    }
    if(report.relevanceStatus==='partially on-topic')return 'Keep all parts of your answer focused on what the question asks and add a concrete example.';
    if(state==='partial')return 'Try answering all three Speaking parts with direct reasons and real examples.';
    return 'Maintain direct topic relevance and expand Part 3 answers with comparisons and examples.';
  }

  function writingFeedback(report){
    const missing=report.tasks?.find(task=>!task.count);
    if(missing)return 'Complete Task '+(missing.index+1)+' so it can be included in your feedback.';
    const short=report.tasks?.find(task=>task.count<task.minimum);
    if(short)return 'Develop Task '+(short.index+1)+' further and aim for at least '+short.minimum+' words.';
    if(Number.isFinite(report.topicMatch)&&report.topicMatch<30)return 'Address the exact prompt requirements and include relevant supporting details.';
    return 'Use each paragraph to develop one main idea with a reason, comparison, or example.';
  }

  const focus={
    'Topic Relevance & Coherence':'Answer the question directly, then connect ideas with reasons or examples.',
    'Fluency and Coherence':'Answer the question directly, then explain your point or give an example.',
    'Idea Development':'Expand beyond repeating the question with specific reasons and personal or real-world examples.',
    'Vocabulary Fit':'Choose words and synonyms that match the prompt context rather than generic difficult words.',
    'Lexical Resource':'Choose words that fit your point and vary wording where it helps.',
    'Grammatical Range and Accuracy':'Check V1/V2/V3 verb forms for the time context and link ideas cleanly.',
    'Task Achievement':'Summarize the main trends and compare the most important figures.',
    'Task Response':'State your position and support it with a reason and an example.',
    'Coherence and Cohesion':'Give each paragraph a main point and connect it to the next.'
  };

  function criteria(report){
    return (report.criteria||[]).map(item=>{
      const scored=Number.isFinite(item.score);
      const cefr=scored?bandToCefr(item.score):null;
      let status=scored?('Band '+band(item.score)+(cefr?' · '+cefr.name:'')):item.status==='No response'?'No answer':
        item.status==='Insufficient evidence'||item.status==='Insufficient audio evidence'?'Insufficient evidence':'Not assessed';
      let note='';
      if(item.label==='Pronunciation'&&!scored){
        status='Not assessed';
        note='This practice test does not assess pronunciation.';
      }else if(status==='No answer'){
        note='Submit an answer to get feedback here.';
      }else if(status==='Insufficient evidence'){
        note='Recording or transcript was not clear enough to evaluate this category.';
      }else{
        const topicMetric=item.metrics?.find(m=>/Topic/i.test(m.label));
        const reasonDetail=item.reason||'';
        const baseNote=reasonDetail||focus[item.label]||'Review your answer against the task.';
        note=topicMetric&&!baseNote.includes(topicMetric.value)
          ?`${topicMetric.label}: ${topicMetric.value}. ${baseNote}`
          :baseNote;
      }
      return {label:item.label,status,note,score:scored?Number(band(item.score)):null};
    });
  }

  function writingPracticeBand(report){
    if(Number.isFinite(report.practiceBand))return Number(band(report.practiceBand));
    const tasks=report.tasks||[];
    if(!tasks.length)return null;
    const minSample=PracticeScoring?.config?.minimumSample||20;
    const validBands=[];
    for(const task of tasks){
      if((task.count||0)<minSample)continue;
      if(Number.isFinite(task.practiceBand)){
        validBands.push(task.practiceBand);
      }else if(Number.isFinite(task.practiceScore)){
        validBands.push(PracticeScoring.toPracticeBand(task.practiceScore));
      }else{
        const evaluated=(task.criteria||[]).map(c=>c.score).filter(Number.isFinite);
        if(evaluated.length)validBands.push(PracticeScoring.half(evaluated.reduce((a,b)=>a+b,0)/evaluated.length));
      }
    }
    if(!validBands.length)return null;
    return Number(band(validBands.reduce((a,b)=>a+b,0)/validBands.length));
  }

  function skillMetric(report,scored,objective,evidence){
    if(scored){
      const val=band(report.band);
      const cefr=bandToCefr(val);
      return {
        barValue:val,
        bandValue:Number(val),
        barPercent:Math.max(8,Math.min(100,Math.round((Number(val)/9)*100))),
        cefr,
        isInsufficient:false,
        barSublabel:(cefr?cefr.name+' · ':'')+'IELTS Band'
      };
    }
    if(objective&&report.total>0){
      const est=Number.isFinite(report.estimatedBand)
        ?report.estimatedBand
        :PracticeScoring.half(Math.max(1,Math.min(9,1+((Math.max(0,report.points||0)/report.total)*7.5))));
      const val=band(est);
      const cefr=bandToCefr(val);
      return {
        barValue:val,
        bandValue:Number(val),
        barPercent:Math.max(8,Math.min(100,Math.round((Number(val)/9)*100))),
        cefr,
        isInsufficient:false,
        barSublabel:(cefr?cefr.name+' · ':'')+'Estimated band'
      };
    }
    if(report.key==='writing'){
      const pBand=writingPracticeBand(report);
      if(pBand===null){
        return {
          barValue:'Insufficient evidence',
          bandValue:null,
          barPercent:0,
          cefr:null,
          isInsufficient:true,
          barSublabel:'Too short to evaluate'
        };
      }
      const val=band(pBand);
      const cefr=bandToCefr(val);
      return {
        barValue:val,
        bandValue:Number(val),
        barPercent:Math.max(8,Math.min(100,Math.round((Number(val)/9)*100))),
        cefr,
        isInsufficient:false,
        barSublabel:(cefr?cefr.name+' · ':'')+'Estimated band'
      };
    }
    const responses=report.responses||[];
    const clear=responses.filter(item=>item.status==='Transcribed'&&item.count>=5&&item.timingReliable!==false).length;
    const rawBand=Number.isFinite(report.practiceBand)
      ?report.practiceBand
      :(Number.isFinite(report.practiceScore)?PracticeScoring.toPracticeBand(report.practiceScore):null);
    if(!Number.isFinite(rawBand)||evidence==='none'||evidence==='unclear'||clear===0){
      return {
        barValue:'Insufficient evidence',
        bandValue:null,
        barPercent:0,
        cefr:null,
        isInsufficient:true,
        barSublabel:'Recording or transcript unclear'
      };
    }
    const val=band(rawBand);
    const cefr=bandToCefr(val);
    const relLabel=report.relevanceStatus||'reviewed';
    return {
      barValue:val,
      bandValue:Number(val),
      barPercent:Math.max(8,Math.min(100,Math.round((Number(val)/9)*100))),
      cefr,
      isInsufficient:false,
      barSublabel:(cefr?cefr.name+' · ':'')+relLabel
    };
  }

  function questionStatuses(report){
    return (report.responses||[]).map((item,idx)=>({
      part:item.part,
      index:idx+1,
      relevanceStatus:item.relevanceStatus||'insufficient evidence',
      quote:item.quote||'',
      status:item.status||''
    }));
  }

  function skill(report,isQuick=false){
    const title=titles[report.key];
    const scored=Number.isFinite(report.band);
    const objective=Number.isFinite(report.total);
    let status=scored?'IELTS Band':(objective?'Estimated IELTS Band':'');
    let caption='';
    let feedback='';
    let evidence=null;
    let qStatuses=[];
    if(report.key==='speaking'){
      evidence=speakingEvidence(report);
      const hasSpeakingBand=Number.isFinite(report.practiceBand)||Number.isFinite(report.practiceScore);
      status ||= hasSpeakingBand?'Estimated IELTS Band':'Insufficient evidence';
      if(!scored)caption={
        none:'Insufficient evidence: no clear Speaking recording was captured.',
        unclear:'Insufficient evidence: recording or transcript could not be evaluated reliably.',
        partial:'Evaluated across available clear responses. '+(report.practiceBasis||'Estimated IELTS Band and CEFR.'),
        practice:report.practiceBasis||'Estimated IELTS Band and CEFR across Speaking parts (practice estimate only).'
      }[evidence];
      feedback=speakingFeedback(evidence,report);
      qStatuses=questionStatuses(report);
    }else if(report.key==='writing'){
      const hasScore=writingPracticeBand(report)!==null;
      status ||= hasScore?'Estimated IELTS Band':'Insufficient evidence';
      if(!scored)caption=hasScore
        ?'Estimated IELTS Band and CEFR from prompt relevance, structure, vocabulary fit, and grammar (practice estimate only).'
        :'Insufficient evidence: write at least 20 words to receive rubric feedback.';
      feedback=writingFeedback(report);
    }else{
      status ||= 'Estimated IELTS Band';
      if(!scored)caption=isQuick
        ?'Estimated IELTS Band and CEFR from your Quick Test section. Complete a 40-question set for a full benchmark.'
        :'Estimated IELTS Band and CEFR from your completed items.';
    }
    const metric=skillMetric(report,scored,objective,evidence);
    return {
      key:report.key,title,band:scored?band(report.band):null,status,caption,feedback,
      hasReview:objective,
      correct:'',
      evidenceQuote:report.evidenceQuote||null,
      questionStatuses:qStatuses,
      ...metric,
      details:report.tasks?.map(task=>({title:'Task '+(task.index+1),items:criteria(task)}))||
        (report.criteria?.length?[{title:'',items:criteria(report)}]:[])
    };
  }

  function overview(result){
    const isQuick=result.type==='Quick Test';
    const skills=result.skills.map(item=>skill(item,isQuick));
    const full=result.type==='Full Test'||isQuick;
    const score=result.type==='Full Test'?(Number.isFinite(result.overall)?band(result.overall):null):isQuick?null:(skills[0]?.band??null);
    const scorableSkills=skills.filter(s=>!s.isInsufficient&&Number.isFinite(s.bandValue));
    const allInsufficient=skills.length>0&&scorableSkills.length===0;

    let heroValue='Insufficient evidence';
    let overallCefr=null;
    let estimatedBand=null;
    if(score){
      heroValue=score;
      estimatedBand=score;
      overallCefr=bandToCefr(score);
    }else if(!allInsufficient&&scorableSkills.length>0){
      estimatedBand=band(scorableSkills.reduce((sum,item)=>sum+item.bandValue,0)/scorableSkills.length);
      heroValue=estimatedBand;
      overallCefr=bandToCefr(estimatedBand);
    }

    const heroUnit=score
      ?(overallCefr?overallCefr.name+' · IELTS Band':'IELTS Band')
      :allInsufficient
        ?'Recording or transcript unclear'
        :(overallCefr?overallCefr.name+' · Estimated IELTS Band':'Estimated IELTS Band');
    const heroKicker=score
      ?'Overall IELTS Band'
      :allInsufficient
        ?'Assessment status'
        :(isQuick?'Quick Test estimate':'Estimated IELTS Band');
    const heroBasis=score
      ?'Based on 40-question objective scoring mapped to IELTS Band and CEFR.'
      :(allInsufficient
        ?'System did not detect enough clear audio or text. Not scored as 0.'
        :'Estimated IELTS Band and CEFR based on practice evaluation (practice estimate only).');

    const speakingSkill=skills.find(s=>s.key==='speaking');
    const primaryQuote=speakingSkill?.evidenceQuote||null;
    const primaryTip=speakingSkill?.feedback||skills.find(s=>s.feedback)?.feedback||'';
    const certificateCode=result.id?'NX-'+String(result.id).replace(/[^a-zA-Z0-9]/g,'').slice(0,8).toUpperCase():'NX-PRACTICE';
    return {
      skills,full,isQuick,score,estimatedBand,
      overallCefr,
      heroValue,
      heroUnit,
      heroKicker,
      heroBasis,
      primaryQuote,
      primaryTip,
      certificateCode,
      scoreLabel:isQuick?'Quick Test · Estimated IELTS Band':result.type==='Full Test'?'Overall IELTS Band':skills[0]?.title+' · Estimated IELTS Band',
      feedback:['speaking','writing'].map(key=>skills.find(item=>item.key===key)).filter(Boolean)
    };
  }
  return {overview,bandToCefr};
})();
