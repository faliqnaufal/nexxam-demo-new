// Diagnostics, fuzzy misspelling tolerance, contextual V1/V2/V3 grammar, and per-question rubric scoring.
const PracticeScoring = (() => {
  const config = Object.freeze({
    version:'2.5.0',
    questionVersion:'academic-v9',
    minimumSample:20,
    speakingMinimumWords:5,
    vocabularyWindow:30,
    minimumWords:[150,250],
    asr:Object.freeze({
      standard:'onnx-community/whisper-base',
      localModel:'onnx-community/whisper-tiny',
      englishModel:'onnx-community/whisper-tiny.en',
      revisions:Object.freeze({
        'onnx-community/whisper-base':'27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c'
      }),
      version:'Whisper Tiny · local browser speech recognition',
      sampleRate:16000,timeoutMs:180000,maxRecordingSeconds:120,
      minimumSpeechSeconds:.35,maxWordsPerSecond:9
    }),
    audio:{frame:0.025,pause:1.5,floor:.001,noiseMultiplier:2.5,peakRatio:.1,
      minVoiceRun:.1,minimumRange:3,minimumQuietFraction:.08,clipLevel:.985,maxClippedFraction:.01}
  });
  const writingTopics = [
    {
      focus:'Describe commuter transport percentage changes in 2010 and 2020 across car, public transport, and cycling.',
      terms:['commuters','commuting','car','cars','public transport','cycling','bicycle','bike','percentage','proportion','share','percentage points','rise','increased','fell','decreased','transport','travel','2010','2020'],
      concepts:[
        ['commuter','commuters','commuting','travel','passenger'],
        ['car','cars','driving','vehicle'],
        ['public transport','bus','train','transit'],
        ['cycling','bicycle','bike','cycle'],
        ['2010','2020','percentage','proportion','share','rose','increased','fell','decreased']
      ],
      items:[
        ['Overview signal', /\b(overall|in general|on the whole|broadly)\b/i],
        ['Car decline', /(?:\bcar[s]?\b.{0,105}\b(fell|decreas\w*|drop\w*|declin\w*|down|62%|48%)|\b(fell|decreas\w*|drop\w*|declin\w*)\b.{0,70}\bcars?\b)/is],
        ['Public transport and cycling', /(?=.*\bpublic transport\b)(?=.*\b(cycling|bicycles?|bikes?)\b)/is],
        ['Comparison signal', /\b(whereas|while|compared (with|to)|higher than|lower than|largest|smallest|in contrast|respectively)\b/i],
        ['Data from both years', /(?=.*\b(62|28|10)\s*(%|per cent|percent))(?=.*\b(48|34|18)\s*(%|per cent|percent))/is]
      ]
    },
    {
      focus:'Discuss whether cities should make public transport free for everyone with reasons and real examples.',
      terms:['public transport','fares','fare','free','bus','buses','rail','train','congestion','traffic','subsidy','taxpayers','tax','access','funding','commuters','ridership','city','cities','environment','pollution'],
      concepts:[
        ['public transport','public transit','bus','buses','train','rail'],
        ['free','fare-free','no fare','without charge','subsidy','subsidize'],
        ['city','cities','urban','commuter','commuters','resident','everyone'],
        ['traffic','congestion','pollution','environment','tax','funding','cost']
      ],
      items:[
        ['Position signal', /\b(i (believe|think|agree|disagree|support|oppose)|in my (view|opinion)|should (not )?be free|fare[- ]free)\b/i],
        ['Free public transport', /(?=.*\b(public transport|public transit|buses|trains)\b)(?=.*\b(free|fare[- ]free|without charge|no fare)\b)/is],
        ['Supporting reason signal', /\b(because|since|as a result|the reason|would (reduce|improve|increase|help|allow|enable))\b/i],
        ['Illustration signal', /\b(for example|for instance|such as|to illustrate|consider)\b/i]
      ]
    }
  ];
  const linking=['however','therefore','moreover','furthermore','for example','for instance','in contrast','in addition','in conclusion','as a result','overall','whereas','firstly','secondly','finally','consequently','on the other hand','meanwhile','nevertheless','specifically','because','since','so','then'];
  const advancedLexis=new Set('ability,access,accessibility,advantage,affordable,alternative,although,beneficial,benefit,challenge,commute,commuter,comparison,competition,concentrate,consequence,considerable,consistent,consume,contribute,convenient,crucial,decline,decrease,demonstrate,depend,determine,develop,development,difference,difficulty,disadvantage,discipline,economy,economic,effective,efficient,emission,emphasis,employ,employer,employment,encourage,environment,essential,establish,evaluate,evidence,expand,experience,explain,factor,flexible,fluctuate,frequent,furthermore,gradual,habit,however,illustrate,impact,implement,improve,improvement,incentive,increase,individual,industry,infrastructure,initiative,instead,maintain,majority,minority,motivation,necessary,neglect,nevertheless,obstacle,opportunity,overall,overcome,participate,percentage,perspective,pollute,pollution,popular,population,practical,prefer,primary,priority,proportion,provide,public,quality,recently,reduce,reduction,regular,relevant,reliable,require,resident,resource,respective,respectively,rural,schedule,significant,similar,situation,solution,specific,strategy,structure,subsidy,substantial,sufficient,suggest,support,sustainable,tendency,therefore,traffic,training,transport,transportation,trend,urban,usually,variety,whereas,widespread'.split(','));
  const stop=new Set('a an the and be is are was were been being of to in on for or it that by with as from at this these those than have has had i you he she we they my your our their but so not can will would could should may might must shall do does did what when how which who because there then if me him her us them its very just really also about into more most some any much many well'.split(' '));

  // Contextual V1/V2/V3 & agreement rules (punctuation & capitalization are never penalized)
  const rules=[
    ['Check the verb form after “did” (use base V1).', /\bdid(?:\s+not|n[’']t)?\s+(went|saw|took|made|had|bought|gave|ate|drank|came|wrote|spoke|drove|woke|slept|done|gone|been|ran|met|left|brought|found|began|fell|heard|knew|rode|sang|sat|stood|swam|taught|thought|wore|won)\b/gi],
    ['Use past participle (V3) after “have/has/had”.', /\b(?:have|has|had|i[’']ve|we[’']ve|they[’']ve|you[’']ve|he[’']s|she[’']s)\s+(?:already\s+|never\s+|just\s+|ever\s+)?(went|saw|took|made|gave|ate|drank|came|wrote|spoke|drove|woke|broke|chose|forgot|ran|began|sang|swam|wore|flew|grew|knew|threw|did)\b/gi],
    ['Check “be” + verb form (V1/V2 mismatch).', /\b(?:am|is|are|was|were|i[’']m|he[’']s|she[’']s|we[’']re|they[’']re)\s+(went|ate|saw|did|came|wrote|spoke|bought|took|made|gave|drove|slept|go|eat|drink|buy|take|make|give|write|speak|drive|sleep|study|work|cook|wait|stay)\b/gi],
    ['Use past tense (V2) after a past time marker.', /\b(?:yesterday|last\s+(?:night|week|month|year|weekend)|(?:a|two|three|few)\s+(?:days?|weeks?|months?|years?)\s+ago)\b[^.!?\n]{0,36}\b(?:i|we|they|you|he|she)\s+(go|come|eat|drink|see|buy|take|make|give|write|speak|drive|run|wake|sleep|meet|leave|bring|find|begin|fall|fly|hear|know|ride|ring|sing|sit|stand|swim|teach|think|wear|win)\b/gi],
    ['Check the infinitive (V1) after this modal verb.', /\b(?:can|could|must|should|would|will|may|might)\s+(?:to\s+[a-z]+|went|saw|took|made|ate|goes|makes|works|studies|does|did)\b/gi],
    ['Check the subject–verb agreement.', /\b(?:he|she|it)\s+(?:are|were|have|do|don[’']t|go|work|study|make|need|want|enjoy|like|eat|drink)\b|\b(?:they|we|you)\s+(?:is|was|has|does|doesn[’']t)\b|\bi\s+(?:is|are|has|does)\b/gi],
    ['Check the double comparative.', /\bmore\s+(?:better|worse|easier|harder|faster|cheaper|simpler)\b/gi]
  ];

  const tokenPattern=/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu;
  const tokens=text=>(String(text||'').toLowerCase().match(tokenPattern)||[]);
  const round=(value,precision=1)=>Number(value.toFixed(precision));
  const half=value=>Math.max(0,Math.min(9,Math.round(value*2)/2));
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
  function bandToCefr(value){
    const score=Number(value);
    if(!Number.isFinite(score))return null;
    if(score>=8.5)return {code:'C2',label:'Proficient',name:'C2 Proficient'};
    if(score>=7.0)return {code:'C1',label:'Advanced',name:'C1 Advanced'};
    if(score>=5.5)return {code:'B2',label:'Upper Intermediate',name:'B2 Upper Intermediate'};
    if(score>=4.0)return {code:'B1',label:'Intermediate',name:'B1 Intermediate'};
    return {code:'A2',label:'Elementary',name:'A2 Elementary'};
  }
  const toPracticeBand=score10=>Number.isFinite(score10)?half(clamp(score10*0.9,1.0,8.5)):null;
  function formatBandStatus(bandVal){
    if(!Number.isFinite(bandVal))return 'Not assessed';
    const cefr=bandToCefr(bandVal);
    return `Band ${bandVal.toFixed(1)} · ${cefr.name}`;
  }
  const escapeRegex=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const phrase=(text,value)=>new RegExp('\\b'+escapeRegex(value)+'\\b','gi').test(text);
  const metric=(label,value,meaning,threshold='')=>({label,value,meaning,threshold});
  const criterion=(label,status,metrics,tip,reason,score=null)=>({label,score,status,metrics,tip,reason});

  // Bounded Levenshtein distance for ASR spelling tolerance
  function editDistance(a,b){
    if(a===b)return 0;
    const m=a.length,n=b.length;
    if(Math.abs(m-n)>2)return 99;
    let prev=Array.from({length:n+1},(_,i)=>i);
    for(let i=1;i<=m;i++){
      const curr=[i];
      let rowMin=i;
      for(let j=1;j<=n;j++){
        const cost=a[i-1]===b[j-1]?0:1;
        const val=Math.min(prev[j]+1,curr[j-1]+1,prev[j-1]+cost);
        curr.push(val);
        if(val<rowMin)rowMin=val;
      }
      if(rowMin>2)return 99;
      prev=curr;
    }
    return prev[n];
  }
  const stem=w=>w.replace(/(ings|ing|ities|ity|ments|ment|tions|tion|ations|ation|ers|er|ies|ed|es|ly|s)$/,'');
  function fuzzyWordMatch(wordList,target){
    const cleanTarget=target.toLowerCase().trim();
    if(!cleanTarget)return false;
    const tStem=stem(cleanTarget);
    const maxDist=cleanTarget.length>=7?2:cleanTarget.length>=4?1:0;
    return wordList.some(word=>{
      if(word===cleanTarget||word===tStem||stem(word)===tStem)return true;
      if(maxDist>0&&Math.abs(word.length-cleanTarget.length)<=maxDist){
        return editDistance(word,cleanTarget)<=maxDist;
      }
      return false;
    });
  }
  function fuzzyPhraseMatch(text,wordList,term){
    if(phrase(text,term))return true;
    const parts=tokens(term);
    if(parts.length<=1)return fuzzyWordMatch(wordList,term);
    return parts.every(part=>fuzzyWordMatch(wordList,part));
  }

  function extractSnippet(text,matchIndex,matchLen){
    const clean=String(text||'').replace(/\s+/g,' ').trim();
    if(!clean)return '';
    const start=Math.max(0,matchIndex-22);
    const end=Math.min(clean.length,matchIndex+matchLen+22);
    let left=start,right=end;
    while(left>0&&!/\s/.test(clean[left-1]))left--;
    while(right<clean.length&&!/\s/.test(clean[right]))right++;
    return (left>0?'…':'')+clean.slice(left,right).trim()+(right<clean.length?'…':'');
  }

  function extractQuote(text,preferredTerms=[]){
    const clean=String(text||'').replace(/\s+/g,' ').trim();
    if(!clean)return '';
    const wordsList=clean.split(' ');
    if(wordsList.length<=18)return clean;
    const lowerTerms=preferredTerms.map(t=>t.toLowerCase());
    const idx=wordsList.findIndex(w=>{
      const lw=w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
      return lowerTerms.some(t=>lw===t||lw.startsWith(stem(t))&&stem(t).length>=3);
    });
    const start=idx>=0?Math.max(0,idx-5):0;
    const slice=wordsList.slice(start,start+16).join(' ');
    return (start>0?'…':'')+slice+(start+16<wordsList.length?'…':'');
  }

  function topicAlignment(text,terms=[],promptText='',semanticScore=null,concepts=[],part=null){
    const wordList=tokens(text);
    const promptKeywords=tokens(promptText).filter(w=>w.length>3&&!stop.has(w));
    const targetTerms=[...new Set([...(terms||[]),...promptKeywords])];
    const termHits=targetTerms.filter(term=>fuzzyPhraseMatch(text,wordList,term));

    const conceptGroups=Array.isArray(concepts)?concepts:[];
    const conceptHits=[];
    conceptGroups.forEach(group=>{
      const matched=(group||[]).find(syn=>fuzzyPhraseMatch(text,wordList,syn));
      if(matched)conceptHits.push(matched);
    });

    const promptSet=new Set(promptKeywords.map(stem));
    const contentWords=wordList.filter(w=>w.length>2&&!stop.has(w));
    const novelContent=contentWords.filter(w=>!promptSet.has(stem(w)));
    const novelRatio=contentWords.length?novelContent.length/contentWords.length:0;

    // Personal-answer recognition for Part 1 / Part 2 personal prompts
    const personalCue=/\b(i|my|me|we|usually|prefer|personally|often|always|sometimes|never|enjoy|like|learned|use)\b/i.test(text);
    const hasMeaningfulSample=contentWords.length>=4;

    const conceptRatio=conceptGroups.length
      ?Math.min(1,conceptHits.length/Math.min(3,conceptGroups.length))
      :(targetTerms.length?Math.min(1,termHits.length/Math.min(4,Math.max(2,targetTerms.length*0.45))):0);
    const termRatio=targetTerms.length?Math.min(1,termHits.length/Math.min(3,Math.max(2,targetTerms.length*0.35))):0;

    let localScore=conceptGroups.length
      ?(0.70*conceptRatio+0.30*termRatio)
      :termRatio;
    if((part===1||part===2)&&personalCue&&conceptHits.length>=1&&novelContent.length>=4){
      localScore=Math.min(1,localScore+0.14);
    }
    if(!hasMeaningfulSample)localScore*=0.4;

    let semanticNorm=null;
    if(Number.isFinite(semanticScore)){
      // Calibrated MiniLM cutoff: <= 0.28 is unrelated English baseline; >= 0.66 is strong semantic match
      semanticNorm=clamp((semanticScore-0.28)/0.38,0,1);
    }

    let combined=semanticNorm!==null
      ?(0.50*semanticNorm+0.50*localScore)
      :localScore;

    // Strict off-topic guard: zero matched concepts AND zero prompt terms + weak semantic cannot pass as on-topic
    if(conceptHits.length===0&&termHits.length===0&&(!Number.isFinite(semanticScore)||semanticScore<0.44)){
      combined=Math.min(combined,0.18);
    }
    // Prompt-echoing guard: repeating prompt words without new content lowers effective development/alignment
    if(novelContent.length<4&&contentWords.length>=4){
      combined=Math.min(combined,0.34);
    }

    const score=clamp(combined,0,1);
    const percent=Math.round(score*100);
    let status='off-topic';
    if(score>=0.48||(conceptHits.length>=2&&novelContent.length>=4&&(!Number.isFinite(semanticScore)||semanticScore>=0.24))){
      status='on-topic';
    }else if(score>=0.24){
      status='partially on-topic';
    }

    return {
      score,
      percent,
      status,
      semanticNorm,
      termHits,
      conceptHits,
      novelWords:novelContent.length,
      novelRatio,
      personalCue,
      quote:extractQuote(text,[...conceptHits,...termHits])
    };
  }

  function inspect(text,terms=[]){
    // Normalize whitespace for grammar/lexis without penalizing missing punctuation or capitalization
    const normalizedText=String(text||'').replace(/\s+/g,' ').trim();
    const words=tokens(normalizedText);
    const count=words.length;
    const paragraphs=String(text||'').trim().split(/\n\s*\n|\n/).filter(s=>tokens(s).length);
    const lengths=paragraphs.map(s=>tokens(s).length);
    const sentences=String(text||'').replace(/(\d)\.(?=\d)/g,'$1٫').split(/[.!?]+(?:\s|$)|\n+/).filter(s=>tokens(s).length);
    const sentenceLengths=sentences.map(s=>tokens(s).length);
    const sentenceRange=sentenceLengths.length?Math.max(...sentenceLengths)-Math.min(...sentenceLengths):0;
    const complexMatches=sentences.filter(s=>/\b(although|whereas|while|because|unless|which|who|when|even though|if|since|though|despite)\b/i.test(s));
    const complex=complexMatches.length;
    const clauseExample=complexMatches.length?extractQuote(complexMatches[0],['because','although','whereas','while','which','when','since','if']):'';

    const variation=[];
    for(let i=0;i+config.vocabularyWindow<=count;i+=Math.ceil(config.vocabularyWindow/2)){
      variation.push(new Set(words.slice(i,i+config.vocabularyWindow)).size/config.vocabularyWindow);
    }
    if(count>config.vocabularyWindow&&(count-config.vocabularyWindow)%Math.ceil(config.vocabularyWindow/2)!==0)variation.push(new Set(words.slice(-config.vocabularyWindow)).size/config.vocabularyWindow);
    const diversity=variation.length?mean(variation):null;
    const uniqueShare=count?new Set(words).size/count:0;
    const content=words.filter(w=>w.length>2&&!stop.has(w)&&/\p{L}/u.test(w));
    const advancedCount=content.filter(w=>advancedLexis.has(w)||advancedLexis.has(stem(w))||w.length>=8).length;
    const advancedRatio=content.length?advancedCount/content.length:0;

    const important=new Map();
    paragraphs.forEach((p,i)=>{
      tokens(p).filter(w=>w.length>2&&!stop.has(w)&&/\p{L}/u.test(w)).forEach(w=>{
        if(!important.has(w))important.set(w,{count:0,paragraphs:new Set()});
        const entry=important.get(w);
        entry.count++;
        entry.paragraphs.add(i+1);
      });
    });
    const frequent=[...important.entries()].filter(([,v])=>v.count>=3&&v.count/count>=.04)
      .sort((a,b)=>b[1].count-a[1].count).slice(0,5)
      .map(([word,v])=>({word,count:v.count,paragraphs:[...v.paragraphs]}));
    const topicHits=terms.filter(term=>fuzzyPhraseMatch(normalizedText,words,term));

    const flags=[];
    for(const [reason,rule] of rules){
      rule.lastIndex=0;
      let match;
      while((match=rule.exec(normalizedText))!==null){
        // Exclude "yesterday I didn't go" from past-marker + V1 rule
        if(reason.startsWith('Use past tense (V2)')){
          const before=normalizedText.slice(Math.max(0,match.index),match.index+match[0].length-match[1].length);
          if(/\b(did|didn[’']t|did not|would|could|should|used to|to)\s*$/i.test(before))continue;
        }
        flags.push({
          reason,
          pattern:match[0],
          example:extractSnippet(normalizedText,match.index,match[0].length)
        });
      }
    }
    return {words,count,paragraphs,lengths,sentences,sentenceRange,complex,clauseExample,diversity,uniqueShare,advancedRatio,frequent,topicHits,flags};
  }

  function audio(samples,rate){
    const c=config.audio;
    const frameSize=Math.round(rate*c.frame);
    const levels=[];
    let clippedSamples=0;
    for(let i=0;i<samples.length;i+=frameSize){
      let squares=0;
      const end=Math.min(i+frameSize,samples.length);
      for(let j=i;j<end;j++){
        squares+=samples[j]*samples[j];
        if(Math.abs(samples[j])>=c.clipLevel)clippedSamples++;
      }
      levels.push(Math.sqrt(squares/(end-i)));
    }
    if(!levels.length)return null;
    const sorted=[...levels].sort((a,b)=>a-b);
    const noise=sorted[Math.floor(sorted.length*.15)];
    const peak=sorted[Math.floor(sorted.length*.95)];
    const threshold=Math.max(c.floor,noise*c.noiseMultiplier,peak*c.peakRatio);
    const active=levels.map(level=>level>=threshold);
    for(let i=0;i<active.length;){
      const start=i;
      while(i<active.length&&active[i]===active[start])i++;
      if(active[start]&&(i-start)*c.frame<c.minVoiceRun)active.fill(false,start,i);
    }
    const first=active.indexOf(true),last=active.lastIndexOf(true);
    const speech=active.filter(Boolean).length*c.frame;
    const peakLevel=sorted.at(-1);
    const quietFraction=active.filter(x=>!x).length/active.length;
    const clipped=clippedSamples/samples.length>c.maxClippedFraction;
    const reliable=!clipped&&peak>=c.floor&&peak>=noise*c.minimumRange&&quietFraction>=c.minimumQuietFraction&&speech>=.5;
    const pauses=[];
    for(let i=first+1;i<last;){
      if(active[i]){i++;continue;}
      const start=i;
      while(i<last&&!active[i])i++;
      const seconds=(i-start)*c.frame;
      if(seconds>=c.pause)pauses.push(seconds);
    }
    const span=first<0?0:(last-first+1)*c.frame;
    return {speech,span,reliable,clipped,hasAudio:peakLevel>=c.floor,startSample:Math.max(0,first*frameSize),endSample:Math.min(samples.length,(last+1)*frameSize),detected:first>=0,longPauses:pauses.length,internalSilence:Math.max(0,span-speech)};
  }

  // Grammar score (0-10 internal scale): strictly prompt-independent so Case 1 remains invariant
  function scoreGrammar10(d){
    const sentCount=Math.max(1,d.sentences.length);
    const complexRatio=d.complex/sentCount;
    const rangeSignal=Math.min(1,d.sentenceRange/14);
    const errorRate=d.count?d.flags.length*100/d.count:0;
    const depthBonus=Math.min(1.6,d.count/22);
    const raw=4.2+complexRatio*2.6+rangeSignal*1.2+depthBonus-Math.min(3.5,errorRate*0.65);
    const shortCap=d.count<10?5.5:10;
    return round(clamp(Math.min(raw,shortCap),1.5,9.5),1);
  }

  // Vocabulary Fit score (0-10 internal scale): rewards relevant concept precision, not long off-topic words
  function scoreVocabFit10(d,topicScore=0.5,conceptHitsCount=0){
    const div=d.diversity!==null?d.diversity:d.uniqueShare;
    const fitSignal=Math.min(1,topicScore*0.75+Math.min(1,conceptHitsCount/3)*0.25);
    const raw=2.2+div*2.8+fitSignal*3.6+Math.min(1,d.advancedRatio*1.8)*1.2;
    const repeatPenalty=Math.min(1.8,d.frequent.length*0.45);
    const fitCap=topicScore<0.24?3.2:topicScore<0.45?6.2:9.5;
    return round(clamp(Math.min(raw-repeatPenalty,fitCap),1.0,9.5),1);
  }

  // Idea Development score (0-10 internal scale): adapts to Part 1/2/3 & penalizes prompt-echoing
  function scoreIdeaDev10(text,d,align,part=1){
    const reasonCue=/\b(because|since|so that|for example|for instance|such as|the reason|that is why|which helps|in order to)\b/i.test(text);
    const contrastCue=/\b(however|although|whereas|while|on the other hand|advantage|disadvantage|compared|differ|more than|less than)\b/i.test(text);
    const storyCue=/\b(when|then|after|before|learned|started|first|still|nowadays|used to)\b/i.test(text);

    if(align.novelWords<4||align.novelRatio<0.25){
      return round(clamp(1.2+align.novelWords*0.3,1.0,2.5),1);
    }

    let base=2.5+Math.min(3.0,align.novelWords/(part===2?9:part===3?8:5.5));
    if(part===1){
      if(align.personalCue)base+=1.2;
      if(reasonCue)base+=1.5;
    }else if(part===2){
      if(storyCue)base+=1.3;
      if(reasonCue)base+=1.4;
    }else{
      if(reasonCue)base+=1.6;
      if(contrastCue)base+=1.3;
    }
    const relevanceCap=align.status==='off-topic'?2.0:align.status==='partially on-topic'?5.5:9.5;
    return round(clamp(Math.min(base,relevanceCap),1.0,9.5),1);
  }

  function lexical(d,evaluatedScore=null) {
    const bandVal=toPracticeBand(evaluatedScore);
    const varVal=d.diversity===null?d.uniqueShare:d.diversity;
    const varBand=varVal>=0.72?'High variety':varVal>=0.52?'Moderate variety':'Limited variety';
    const advBand=d.advancedRatio>=0.28?'Strong academic range':d.advancedRatio>=0.14?'Developing academic range':'Everyday vocabulary';
    const metrics=[
      metric('Vocabulary variation',varBand,'Word variety across spoken or written segments.'),
      metric('Academic & B2+ vocabulary',advBand,'Use of topic-fit and higher-level lexical choices.'),
      metric('Repeated content words',d.frequent.length?d.frequent.map(x=>x.word).join(', '):'None flagged',
        'Frequent terms can be appropriate when they are central to the topic.')
    ];
    if(d.topicHits.length)metrics.push(metric('Matched topic terms',d.topicHits.join(', '),'Includes synonym and stem tolerance.'));
    const status=Number.isFinite(bandVal)?formatBandStatus(bandVal):(d.diversity===null?'Insufficient evidence':'Not assessed');
    return criterion('Vocabulary Fit',status,metrics,
      'Choose words and synonyms that directly fit the question rather than generic difficult words.',
      'Estimated IELTS Band and CEFR from contextual term fit, lexical variety, and repetition.',bandVal);
  }

  function grammar(d,evaluatedScore=null) {
    const bandVal=toPracticeBand(evaluatedScore);
    const flags=[...new Map(d.flags.map(flag=>[flag.reason+'::'+flag.pattern.toLowerCase(),flag])).values()].slice(0,5);
    const status=Number.isFinite(bandVal)?formatBandStatus(bandVal):'Not assessed';
    const exampleText=flags.length
      ?flags.map(f=>`${f.reason} (Example: “${f.example}”)`).join(' ')
      :(d.clauseExample?`Complex structure observed: “${d.clauseExample}”`:'No V1/V2/V3 or agreement issues flagged.');
    return {
      ...criterion('Grammatical Range and Accuracy',status,[
        metric('Contextual grammar checks',d.flags.length?`${d.flags.length} flagged`:'None flagged',exampleText),
        metric('Clause-marker signals',d.complex>=2?'Multiple subordinate clauses':d.complex===1?'One subordinate clause':'Simple clauses mainly',
          'Markers indicating complex or subordinate clauses.'),
        metric('Sentence length spread',d.sentenceRange>=10?'Varied sentence lengths':'Uniform sentence lengths',
          'Spread between shortest and longest detected sentences.')
      ],'Use accurate V1/V2/V3 verb forms for time context and connect clauses with reasons or examples.',
      exampleText,bandVal),
      flags
    };
  }

  function writing(text,task,semanticScore=null) {
    const topic=writingTopics[task];
    const d=inspect(text,topic?.terms||[]);
    const minimum=config.minimumWords[task];
    const label=task===0?'Task Achievement':'Task Response';
    const count=metric('Word target',d.count>=minimum?'Target length reached':'Below target length','Expected length guide for this task.');
    const wordTip=d.count<minimum?'Aim to add '+(minimum-d.count)+' words by developing the points the task asks for.':'Check each requirement against the response.';
    if(d.count<config.minimumSample) {
      const status=text.trim()?'Insufficient evidence':'No response';
      return {score:null,practiceBand:null,cefr:null,count:d.count,minimum,topicMatch:0,criteria:[label,'Coherence and Cohesion','Vocabulary Fit','Grammatical Range and Accuracy']
        .map((name,index)=>criterion(name,status,index===0?[count]:[],index===0?wordTip:'',
          status==='No response'?'No answer was submitted.':'The answer is too short for reliable diagnostics.'))};
    }
    const checks=(topic?.items||[]).map(([itemLabel,rule])=>({label:itemLabel,matched:rule.test(text)}));
    const align=topicAlignment(text,topic?.terms||[],topic?.focus||'',semanticScore,topic?.concepts||[]);
    const checkRatio=checks.length?checks.filter(c=>c.matched).length/checks.length:0.5;
    const lengthRatio=clamp(d.count/minimum,0,1.15);
    const taskScore=round(clamp(
      (1.8+align.score*4.4+checkRatio*2.2+Math.min(1,lengthRatio)*1.4)*(align.score<0.24?0.45:1),
      1,9.5
    ),1);
    const linkers=linking.map(link=>[link,(text.match(new RegExp('\\b'+escapeRegex(link)+'\\b','gi'))||[]).length])
      .filter(([,n])=>n>0);
    const linkerTotal=linkers.reduce((s,[,n])=>s+n,0);
    const cohScore=round(clamp(
      2.2+Math.min(1,d.paragraphs.length/3)*2.5+Math.min(1,linkerTotal/4)*2.5+Math.min(1,lengthRatio)*1.8,
      1,9.5
    ),1);
    const lexScore=scoreVocabFit10(d,align.score,align.conceptHits.length);
    const gramScore=scoreGrammar10(d);

    const taskBand=toPracticeBand(taskScore);
    const cohBand=toPracticeBand(cohScore);
    const rawPracticeScore=round(taskScore*0.35+cohScore*0.25+lexScore*0.20+gramScore*0.20,1);
    const practiceBand=toPracticeBand(rawPracticeScore);

    const taskResult={
      ...criterion(label,formatBandStatus(taskBand),[
        count,
        metric('Topic relevance',align.status,'Measures alignment with the prompt using semantic and synonym checks.')
      ],wordTip,
        'Estimated IELTS Band and CEFR from prompt relevance, task coverage, and idea development.',taskBand),checks
    };
    const coherence=criterion('Coherence and Cohesion',formatBandStatus(cohBand),[
      metric('Paragraph structure',d.paragraphs.length>=3?'Multi-paragraph layout':d.paragraphs.length===2?'Two paragraphs':'Single block',
        'Each non-empty line is treated as a paragraph.'),
      metric('Linking phrases detected',linkers.map(([link])=>link).join(', ')||'None flagged',
        'Checks cohesive transitions across ideas.')
    ],'Give each paragraph a distinct purpose and link ideas logically.',
    'Estimated IELTS Band and CEFR from paragraph organization and cohesive transition signals.',cohBand);

    return {
      score:null,
      practiceScore:rawPracticeScore,
      practiceBand,
      cefr:bandToCefr(practiceBand),
      count:d.count,
      minimum,
      topicMatch:align.percent,
      relevanceStatus:align.status,
      criteria:[taskResult,coherence,lexical(d,lexScore),grammar(d,gramScore)]
    };
  }

  function transcriptQuality(text,signal,recordingSeconds) {
    const list=tokens(text);
    const duration=signal.reliable?signal.span:recordingSeconds;
    const extremeRate=duration>0&&list.length/duration>config.asr.maxWordsPerSecond;
    const repeatedOutput=list.length>=12&&new Set(list).size/list.length<.15;
    return !signal.reliable||extremeRate||repeatedOutput?'limited':'usable';
  }

  function response(text,signal,part,metadata={}) {
    const wordsFound=tokens(text);
    let repetitions=0;
    for(let i=1;i<wordsFound.length;i++){
      if(wordsFound[i]===wordsFound[i-1])repetitions++;
      else if(i>=2&&wordsFound[i]===wordsFound[i-2]&&wordsFound[i+1]===wordsFound[i-1])repetitions++;
    }
    return {...metadata,text,signal,part,count:wordsFound.length,repetitions,
      fillers:wordsFound.filter(word=>/^(um+|uh+|er+|erm+|hmm+)$/.test(word)).length};
  }

  function speaking(responses,prompts) {
    const promptById=new Map(prompts.filter(p=>p?.id).map(p=>[p.id,p]));
    const entries=prompts.map((prompt,index)=>{
      const raw=responses[index]||{};
      const matchedPrompt=(raw.questionId&&promptById.get(raw.questionId))||prompt;
      return {...raw,index,part:matchedPrompt.part,questionId:matchedPrompt.id||`p${matchedPrompt.part}-q${index+1}`,promptObj:matchedPrompt};
    });

    const isValidEntry=entry=>!!entry.confirmed&&!entry.disputed&&entry.quality!=='limited'&&
      entry.count>=config.speakingMinimumWords&&entry.signal?.reliable!==false;
    const textEntries=entries.filter(isValidEntry);
    const audioEntries=entries.filter(entry=>entry.confirmed&&entry.signal?.reliable);
    const joined=textEntries.map(entry=>entry.text).join('\n');
    const d=inspect(joined,[]);

    // Evaluate each answer independently against its own question, Part, and verbatim transcript
    const perAnswer=new Map();
    const evaluatedItems=[];
    for(const entry of textEntries){
      const promptText=entry.promptObj?.text||(typeof entry.prompt==='string'?entry.prompt:'');
      const align=topicAlignment(
        entry.text,
        entry.promptObj?.terms||[],
        promptText,
        Number.isFinite(entry.semanticScore)?entry.semanticScore:null,
        entry.promptObj?.concepts||[],
        entry.part
      );
      const itemInspect=inspect(entry.text,entry.promptObj?.terms||[]);
      const relevanceScore=round(clamp(align.score*10,0.5,9.5),1);
      const ideaScore=scoreIdeaDev10(entry.text,itemInspect,align,entry.part);
      const vocabScore=scoreVocabFit10(itemInspect,align.score,align.conceptHits.length);
      const grammarScore=scoreGrammar10(itemInspect);
      let itemPractice=round(relevanceScore*0.35+ideaScore*0.25+vocabScore*0.20+grammarScore*0.20,1);
      if(align.status==='off-topic')itemPractice=Math.min(itemPractice,3.2);
      else if(align.status==='partially on-topic')itemPractice=Math.min(itemPractice,6.4);

      const evaluated={
        index:entry.index,
        questionId:entry.questionId,
        part:entry.part,
        promptText,
        wordCount:entry.count,
        relevanceStatus:align.status,
        relevancePercent:align.percent,
        relevanceScore,
        ideaScore,
        vocabScore,
        grammarScore,
        practiceScore:itemPractice,
        quote:align.quote,
        conceptHits:align.conceptHits,
        termHits:align.termHits,
        semanticScore:Number.isFinite(entry.semanticScore)?round(entry.semanticScore,3):null,
        flags:itemInspect.flags,
        clauseExample:itemInspect.clauseExample,
        wpm:entry.signal?.span?round(60*entry.count/entry.signal.span):null
      };
      perAnswer.set(entry.index,evaluated);
      evaluatedItems.push(evaluated);
    }

    d.topicHits=[...new Set(evaluatedItems.flatMap(item=>[...item.conceptHits,...item.termHits]))];
    const hasEvaluatedSpeech=evaluatedItems.length>0;
    const avgTopicScore=hasEvaluatedSpeech?mean(evaluatedItems.map(i=>i.relevancePercent/100)):0;
    const topicMatchPct=hasEvaluatedSpeech?Math.round(avgTopicScore*100):0;

    const reliable=textEntries.filter(entry=>entry.signal?.reliable);
    const sum=(items,read)=>items.reduce((value,item)=>value+read(item),0);
    const span=sum(reliable,entry=>entry.signal.span);
    const pauseSpan=sum(audioEntries,entry=>entry.signal.span);
    const recordedSeconds=sum(entries,entry=>entry.recordingSeconds||0);
    const activeSeconds=sum(audioEntries,entry=>entry.signal.speech);
    const limited=entries.filter(entry=>entry.disputed||entry.quality==='limited').length;
    const coverage=[1,2,3].map(part=>{
      const selected=entries.filter(entry=>entry.part===part);
      return 'Part '+part+': '+selected.filter(entry=>perAnswer.has(entry.index)).length+'/'+selected.length;
    });
    const spoken=entries.filter(entry=>entry.count).length;
    const missing=entries.filter(entry=>entry.reason&&entry.reason!=='Skipped').length;
    const status=missing||spoken||limited?'Insufficient evidence':'No response';
    const partsCovered=new Set(textEntries.map(entry=>entry.part)).size;
    const evidence=d.count>=config.minimumSample&&partsCovered===3&&pauseSpan?'practice':
      textEntries.length?'partial':status==='No response'?'none':'unclear';

    let relevanceAgg=null,ideaAgg=null,vocabAgg=null,gramAgg=null,practiceScore=null;
    let relevanceBand=null,ideaBand=null,vocabBand=null,gramBand=null,practiceBand=null;
    let overallRelevanceStatus='insufficient evidence';
    if(hasEvaluatedSpeech){
      relevanceAgg=round(mean(evaluatedItems.map(i=>i.relevanceScore)),1);
      ideaAgg=round(mean(evaluatedItems.map(i=>i.ideaScore)),1);
      vocabAgg=round(mean(evaluatedItems.map(i=>i.vocabScore)),1);
      gramAgg=round(mean(evaluatedItems.map(i=>i.grammarScore)),1);
      practiceScore=round(mean(evaluatedItems.map(i=>i.practiceScore)),1);

      relevanceBand=toPracticeBand(relevanceAgg);
      ideaBand=toPracticeBand(ideaAgg);
      vocabBand=toPracticeBand(vocabAgg);
      gramBand=toPracticeBand(gramAgg);
      practiceBand=toPracticeBand(practiceScore);

      const onCount=evaluatedItems.filter(i=>i.relevanceStatus==='on-topic').length;
      const offCount=evaluatedItems.filter(i=>i.relevanceStatus==='off-topic').length;
      if(onCount>0&&offCount===0)overallRelevanceStatus='on-topic';
      else if(offCount===evaluatedItems.length)overallRelevanceStatus='off-topic';
      else overallRelevanceStatus='partially on-topic';
    }

    // Pick single representative evidence quote for participant summary (prioritize clarifying or off-topic mismatch if present, else strongest on-topic quote)
    const primaryQuoteItem=evaluatedItems.find(i=>i.relevanceStatus==='off-topic')
      ||evaluatedItems.find(i=>i.relevanceStatus==='partially on-topic')
      ||evaluatedItems[0]
      ||null;

    // Text-based coherence summary
    const linkMatches=linking.filter(link=>phrase(joined,link));
    const coherenceNote=hasEvaluatedSpeech
      ?(linkMatches.length
        ?`Uses cohesive markers (${linkMatches.slice(0,4).join(', ')}) to link ideas across spoken turns.`
        :'Few explicit linking words detected; connect answers using “because”, “for example”, or “however”.')
      :'Not enough clear transcribed speech to evaluate coherence.';

    const relevanceCrit=criterion(
      'Topic Relevance & Coherence',
      hasEvaluatedSpeech?formatBandStatus(relevanceBand):(evidence==='practice'?'Not assessed':status),
      [
        metric('Parts covered',partsCovered+' of 3 parts','Prompts with clear transcribed speech.'),
        ...(hasEvaluatedSpeech?[
          metric('Topic & prompt match',overallRelevanceStatus,'Relevance evaluated per question using semantic similarity and synonyms.'),
          metric('Idea development',formatBandStatus(ideaBand),'Assesses directness, reasoning, and examples for each Speaking Part.'),
          metric('Coherence observation',linkMatches.length?linkMatches.slice(0,4).join(', '):'Limited connectors',coherenceNote)
        ]:[])
      ],
      overallRelevanceStatus==='off-topic'
        ?'Answer what the question specifically asks before adding personal stories or extra details.'
        :'Give a direct answer to the question first, then add a reason or concrete example.',
      hasEvaluatedSpeech?coherenceNote:'There is insufficient clear speech or audio timing.',
      relevanceBand
    );

    const ideaCrit=criterion(
      'Idea Development',
      hasEvaluatedSpeech?formatBandStatus(ideaBand):status,
      hasEvaluatedSpeech?[
        metric('Development estimate',formatBandStatus(ideaBand),'Part 1 rewards direct detail; Part 2 rewards narrative cues; Part 3 rewards reasons and comparisons.')
      ]:[],
      'Avoid merely repeating the prompt words; expand with reasons and real examples.',
      hasEvaluatedSpeech?'Evaluates depth and novelty of ideas relative to each Speaking Part.':'Too few clear spoken words to assess idea development.',
      ideaBand
    );

    const absent=label=>criterion(label,status,[],'','Too few reliable transcribed words for these diagnostics.');

    return {
      score:null,
      practiceScore,
      practiceBand,
      cefr:bandToCefr(practiceBand),
      practiceLabel:hasEvaluatedSpeech?'Estimated IELTS Band':'Insufficient evidence',
      practiceBasis:hasEvaluatedSpeech
        ?'Estimated IELTS Band and CEFR from Topic Relevance, Idea Development, Vocabulary Fit, and Grammar.'
        :'Recording or transcription did not produce enough clear evidence to estimate a Band.',
      evidence,
      topicMatch:hasEvaluatedSpeech?topicMatchPct:0,
      relevanceStatus:overallRelevanceStatus,
      evidenceQuote:primaryQuoteItem?{
        questionId:primaryQuoteItem.questionId,
        part:primaryQuoteItem.part,
        status:primaryQuoteItem.relevanceStatus,
        quote:primaryQuoteItem.quote
      }:null,
      coverage,
      models:[...new Set(entries.map(entry=>entry.model).filter(Boolean))],
      responses:entries.map(({questionId,part,count,reason,recordingSeconds,quality,signal,disputed,index})=>{
        const ev=perAnswer.get(index);
        return {
          questionId,
          part,
          count:count||0,
          seconds:recordingSeconds==null?null:round(recordingSeconds),
          status:ev?'Transcribed':(count?(disputed||quality==='limited'?'Limited audio or transcript evidence':'Insufficient evidence'):reason||'No response'),
          timingReliable:signal?.reliable??null,
          relevanceStatus:ev?ev.relevanceStatus:'insufficient evidence',
          relevanceScore:ev?ev.relevanceScore:null,
          topicMatch:ev?ev.relevancePercent:null,
          quote:ev?ev.quote:'',
          ideaScore:ev?ev.ideaScore:null,
          vocabScore:ev?ev.vocabScore:null,
          grammarScore:ev?ev.grammarScore:null,
          practiceScore:ev?ev.practiceScore:null
        };
      }),
      devDiagnostics:{
        evaluatedCount:evaluatedItems.length,
        totalPrompts:prompts.length,
        onTopicCount:evaluatedItems.filter(i=>i.relevanceStatus==='on-topic').length,
        partialCount:evaluatedItems.filter(i=>i.relevanceStatus==='partially on-topic').length,
        offTopicCount:evaluatedItems.filter(i=>i.relevanceStatus==='off-topic').length,
        insufficientCount:entries.length-evaluatedItems.length,
        categoryScores:{
          relevance:relevanceAgg,
          ideaDevelopment:ideaAgg,
          vocabularyFit:vocabAgg,
          grammar:gramAgg,
          practiceScore
        },
        items:entries.map(entry=>{
          const ev=perAnswer.get(entry.index);
          return {
            questionId:entry.questionId,
            part:entry.part,
            promptText:entry.promptObj?.text||'',
            verbatimTranscript:entry.text||'',
            confirmed:!!entry.confirmed,
            quality:entry.quality||null,
            reason:entry.reason||null,
            relevanceStatus:ev?ev.relevanceStatus:'insufficient evidence',
            semanticScore:ev?ev.semanticScore:null,
            conceptHits:ev?ev.conceptHits:[],
            termHits:ev?ev.termHits:[],
            relevanceScore:ev?ev.relevanceScore:null,
            ideaScore:ev?ev.ideaScore:null,
            vocabScore:ev?ev.vocabScore:null,
            grammarScore:ev?ev.grammarScore:null,
            grammarFlags:ev?ev.flags:[],
            wpm:ev?ev.wpm:null,
            recordingSeconds:entry.recordingSeconds!=null?round(entry.recordingSeconds):null
          };
        })
      },
      asrVersion:config.asr.version,
      criteria:[
        relevanceCrit,
        hasEvaluatedSpeech?ideaCrit:absent('Idea Development'),
        hasEvaluatedSpeech?lexical(d,vocabAgg):absent('Vocabulary Fit'),
        hasEvaluatedSpeech?grammar(d,gramAgg):absent('Grammatical Range and Accuracy'),
        criterion('Pronunciation','Not assessed',[],'','Pronunciation is only scored when an adequate phonetic audio assessment method is available.')
      ]
    };
  }

  const normalize=value=>value.trim().toLowerCase().replace(/\s+/g,' ');
  function correct(question,answer) {
    if(typeof question?.[2]==='number')return answer===question[2];
    return typeof answer==='string'&&Array.isArray(question?.[1])&&question[1].some(value=>typeof value==='string'&&normalize(value)===normalize(answer));
  }
  function objectiveSubsetBand(key,points,total){
    if(!total||total<=0)return null;
    const eqPoints=(points/total)*40;
    const anchors=[key==='listening'?16:15,23,30,35];
    if(eqPoints<=0)return 1.0;
    if(eqPoints<anchors[0])return half(1+3.5*(eqPoints/anchors[0]));
    if(eqPoints>=35)return half(8+Math.min(1,(eqPoints-35)/5));
    const interval=anchors.findIndex((anchor,index)=>eqPoints>=anchor&&eqPoints<anchors[index+1]);
    if(interval>=0)return half(5+interval+(eqPoints-anchors[interval])/(anchors[interval+1]-anchors[interval]));
    return half(5);
  }

  function objective(key,questions,answers) {
    const valid=question=>Array.isArray(question?.[1])&&
      (typeof question[2]==='number'?typeof question[1][question[2]]==='string':question[1].some(value=>typeof value==='string'&&value.trim()));
    const assessed=questions.filter(valid).length;
    const points=questions.filter((question,index)=>valid(question)&&correct(question,answers[index])).length;
    const anchors=[key==='listening'?16:15,23,30,35];
    let band=null, bandLabel='';
    if(questions.length===40&&assessed===40) {
      const interval=anchors.findIndex((anchor,index)=>points>=anchor&&points<anchors[index+1]);
      if(interval>=0)band=half(5+interval+(points-anchors[interval])/(anchors[interval+1]-anchors[interval]));
      if(points===35)band=8;
      if(points<anchors[0])bandLabel='Below the 5.0 reference';
      if(points>35)bandLabel='Above the 8.0 reference';
    }
    const estimatedBand=band??(questions.length>0?objectiveSubsetBand(key,points,questions.length):null);
    return {points,total:questions.length,assessed,band,estimatedBand,cefr:bandToCefr(estimatedBand),bandLabel};
  }

  const writingBand=values=>values.length===2&&values.every(Number.isFinite)?(values[0]+2*values[1])/3:null;
  const overall=values=>values.length===4&&values.every(Number.isFinite)?half(mean(values)):null;
  return {config,words:text=>tokens(text).length,topicAlignment,writing,speaking,response,transcriptQuality,audio,half,bandToCefr,toPracticeBand,correct,objective,writingBand,overall};
})();
