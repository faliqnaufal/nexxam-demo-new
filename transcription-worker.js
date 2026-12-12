// Model assets are public. PCM samples and transcripts stay in this browser worker.
const asrCache=new Map();
let activeAsr=null;
let embedder=null;
const promptVecCache=new Map();
let jobQueue=Promise.resolve();
let runtime;

async function getRuntime(){
  if(!runtime){
    runtime=import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
  }
  const mod=await runtime;
  mod.env.allowLocalModels=false;
  mod.env.useBrowserCache=true;
  mod.env.backends.onnx.wasm.numThreads=1;
  return mod;
}

async function loadAsr(model,revision){
  const key=model+'@'+(revision||'');
  if(activeAsr?.key===key)return activeAsr;
  if(activeAsr)await activeAsr.pipeline.dispose();
  activeAsr=null;
  const started=performance.now();
  const {pipeline}=await getRuntime();
  const options={
    device:'wasm',
    dtype:'q8',
    ...(revision?{revision}:{})
  };
  const recognizer=await pipeline('automatic-speech-recognition',model,options);
  activeAsr={key,id:model,revision:revision||'',pipeline:recognizer,loadMs:Math.round(performance.now()-started)};
  asrCache.set(key,activeAsr);
  return activeAsr;
}

async function loadEmbedder(){
  if(embedder)return embedder;
  const {pipeline}=await getRuntime();
  embedder=await pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{
    device:'wasm',
    dtype:'q8'
  });
  return embedder;
}

function cosine(a,b){
  if(!a||!b||a.length!==b.length)return 0;
  let dot=0,na=0,nb=0;
  for(let i=0;i<a.length;i++){
    dot+=a[i]*b[i];
    na+=a[i]*a[i];
    nb+=b[i]*b[i];
  }
  const denom=Math.sqrt(na)*Math.sqrt(nb);
  return denom>0?Math.max(0,Math.min(1,dot/denom)):0;
}

async function embedText(extractor,text){
  const out=await extractor(text,{pooling:'mean',normalize:true});
  return out?.data?Array.from(out.data):null;
}

self.onmessage=({data})=>{
  const {id,type,samples,model,revision,language,pairs}=data||{};
  jobQueue=jobQueue.then(async()=>{
    try{
      if(type==='prepare'){
        const reused=activeAsr?.id===model&&activeAsr?.revision===(revision||'');
        const {loadMs}=await loadAsr(model,revision);
        self.postMessage({id,ok:true,loadMs,reused});
        return;
      }
      if(type==='prepare-semantic'){
        await loadEmbedder();
        self.postMessage({id,ok:true});
        return;
      }
      if(type==='similarity'){
        const extractor=await loadEmbedder();
        const scores=[];
        for(const pair of pairs||[]){
          const promptText=(pair?.prompt||'').trim();
          const answerText=(pair?.answer||'').trim();
          if(!promptText||!answerText){scores.push(0);continue;}
          let pVec=promptVecCache.get(promptText);
          if(!pVec){
            pVec=await embedText(extractor,promptText);
            if(pVec)promptVecCache.set(promptText,pVec);
          }
          const aVec=await embedText(extractor,answerText);
          scores.push(cosine(pVec,aVec));
        }
        self.postMessage({id,ok:true,scores});
        return;
      }
      const reused=activeAsr?.id===model&&activeAsr?.revision===(revision||'');
      const {pipeline,loadMs}=await loadAsr(model,revision);
      const started=performance.now();
      if(!(samples instanceof Float32Array)||!samples.length)throw new Error('Invalid PCM');
      const result=await pipeline(samples,{
        task:'transcribe',
        ...(language&&!model.endsWith('.en')?{language}:{}),
        return_timestamps:true,
        ...(samples.length>28*16000?{chunk_length_s:28,stride_length_s:3}:{}),
        do_sample:false,
        num_beams:1,
        no_repeat_ngram_size:3,
        condition_on_previous_text:false
      });
      const segments=(result.chunks||[]).flatMap(({timestamp,confidence})=>{
        if(!Array.isArray(timestamp)||!Number.isFinite(timestamp[0]))return [];
        const [start,end]=timestamp;
        return [{start,end:Number.isFinite(end)?end:null,
          ...(Number.isFinite(confidence)&&confidence>=0&&confidence<=1?{confidence}:{})}];
      });
      self.postMessage({id,ok:true,text:result.text,segments,loadMs,reused,inferenceMs:Math.round(performance.now()-started)});
    }catch(error){
      self.postMessage({id,ok:false,error:error?.message||'Worker task failed'});
    }
  });
};
