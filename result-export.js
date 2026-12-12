const ResultExport=(()=>{
  const encoder=new TextEncoder();
  const cefrScale=[
    {range:'< 4.0',code:'A2',label:'Elementary'},
    {range:'4.0–5.0',code:'B1',label:'Intermediate'},
    {range:'5.5–6.5',code:'B2',label:'Upper Intermediate'},
    {range:'7.0–8.0',code:'C1',label:'Advanced'},
    {range:'8.5–9.0',code:'C2',label:'Proficient'}
  ];
  const barColors=['#46296f','#0064b9','#5f509a','#2563eb'];

  function summary(result){
    const view=ResultPresentation.overview(result);
    const headline=view.estimatedBand
      ?(view.scoreLabel+': Band '+view.estimatedBand+(view.overallCefr?' ('+view.overallCefr.name+')':''))
      :('Status: '+view.heroValue+' ('+view.heroUnit+')');
    return [
      'nexxam | IELTS Academic Practice',
      result.type+' · '+new Date(result.date).toLocaleDateString()+' · '+view.certificateCode,
      headline,
      ...view.skills.map(skill=>skill.title+': '+(skill.isInsufficient?skill.barValue:'Band '+skill.barValue+(skill.cefr?' · '+skill.cefr.name:'')))
    ].join('\n');
  }

  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
    else{
      ctx.moveTo(x+r,y);
      ctx.arcTo(x+w,y,x+w,y+h,r);
      ctx.arcTo(x+w,y+h,x,y+h,r);
      ctx.arcTo(x,y+h,x,y,r);
      ctx.arcTo(x,y,x+w,y,r);
    }
    ctx.closePath();
  }

  function loadLogo(){
    return new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>resolve(null);
      img.src='nexxam-symbol.webp';
    });
  }

  function drawNexxamWaveSymbol(ctx,x,y,size,strokeColor='#46296f'){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/100,size/100);
    ctx.strokeStyle=strokeColor;
    ctx.lineCap='round';
    ctx.lineWidth=11;
    ctx.beginPath();
    ctx.moveTo(12,48);
    ctx.bezierCurveTo(36,30,68,36,88,18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14,66);
    ctx.bezierCurveTo(40,48,66,50,86,62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12,84);
    ctx.bezierCurveTo(42,66,68,68,88,80);
    ctx.stroke();
    ctx.restore();
  }

  function drawNexxamScorePlaque(ctx,x,y,w,h,view){
    ctx.save();
    const grad=ctx.createLinearGradient(x,y,x+w,y+h);
    grad.addColorStop(0,'#46296f');
    grad.addColorStop(.58,'#5f509a');
    grad.addColorStop(1,'#0064b9');

    ctx.fillStyle=grad;
    roundRect(ctx,x,y,w,h,26);
    ctx.fill();

    // Decorative flowing wave strokes clipped inside the plaque
    ctx.save();
    roundRect(ctx,x,y,w,h,26);
    ctx.clip();
    ctx.strokeStyle='rgba(255,255,255,0.14)';
    ctx.lineCap='round';
    ctx.lineWidth=8;
    for(let i=0;i<3;i++){
      const dy=i*28;
      ctx.beginPath();
      ctx.moveTo(x+w*0.38,y+26+dy);
      ctx.bezierCurveTo(x+w*0.62,y+6+dy,x+w*0.82,y+44+dy,x+w+24,y+12+dy);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle='rgba(255,255,255,0.22)';
    ctx.lineWidth=2;
    roundRect(ctx,x+12,y+12,w-24,h-24,18);
    ctx.stroke();

    ctx.textAlign='left';
    ctx.textBaseline='top';
    ctx.fillStyle='rgba(255,255,255,0.84)';
    ctx.font='600 17px NextwiseUI, system-ui, sans-serif';
    ctx.fillText((view.heroKicker||'PRACTICE RESULT').toUpperCase(),x+36,y+34);

    ctx.fillStyle='#ffffff';
    const valSize=view.heroValue.length>12?'36':view.heroValue.length>5?'64':'92';
    ctx.font=`700 ${valSize}px NextwiseUI, system-ui, sans-serif`;
    ctx.fillText(view.heroValue,x+36,y+(view.heroValue.length>12?92:74),w-72);

    ctx.fillStyle='rgba(255,255,255,0.92)';
    ctx.font='600 20px NextwiseUI, system-ui, sans-serif';
    ctx.fillText(view.overallCefr?view.overallCefr.name:view.heroUnit,x+36,y+h-60,w-72);
    ctx.restore();
  }

  function drawSkillBarRow(ctx,x,y,w,h,skill,color){
    ctx.save();
    // Subtle card row surface
    ctx.fillStyle='#f8f6fc';
    roundRect(ctx,x,y,w,h,16);
    ctx.fill();
    ctx.strokeStyle='#e5dff1';
    ctx.lineWidth=1.2;
    ctx.stroke();

    const padX=24;
    ctx.textBaseline='top';
    ctx.textAlign='left';
    ctx.fillStyle='#19191c';
    ctx.font='700 23px NextwiseUI, system-ui, sans-serif';
    ctx.fillText(skill.title,x+padX,y+18);

    const valStr=skill.isInsufficient?String(skill.barValue):('Band '+skill.barValue);
    ctx.textAlign='right';
    ctx.fillStyle=skill.isInsufficient?'#535862':color;
    ctx.font=(valStr.length>10?'600 18px':'700 24px')+' NextwiseUI, system-ui, sans-serif';
    ctx.fillText(valStr,x+w-padX,y+(valStr.length>10?21:16));

    // Horizontal progress track
    const trackX=x+padX,trackY=y+58,trackW=w-padX*2,trackH=12;
    ctx.fillStyle='#e5dff1';
    roundRect(ctx,trackX,trackY,trackW,trackH,6);
    ctx.fill();

    const fillW=Math.max(0,Math.min(trackW,(trackW*(skill.barPercent||0))/100));
    if(fillW>0){
      ctx.fillStyle=color;
      roundRect(ctx,trackX,trackY,Math.max(12,fillW),trackH,6);
      ctx.fill();
    }

    ctx.textAlign='left';
    ctx.fillStyle='#535862';
    ctx.font='500 16px NextwiseUI, system-ui, sans-serif';
    ctx.fillText(skill.cefr?skill.cefr.name:skill.barSublabel,x+padX,y+84,w-padX*2);
    ctx.restore();
  }

  async function pages(result){
    try{await document.fonts?.ready;}catch{}
    const logoImg=await loadLogo();
    const view=ResultPresentation.overview(result);
    const canvas=document.createElement('canvas');
    canvas.width=1754;
    canvas.height=1240;
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    const ink='#19191c',plum='#46296f',blue='#0064b9',muted='#535862',softLavender='#f2eef9';

    ctx.fillStyle='#ffffff';
    ctx.fillRect(0,0,W,540);

    ctx.fillStyle=softLavender;
    ctx.beginPath();
    ctx.moveTo(0,518);
    ctx.bezierCurveTo(W*0.34,554,W*0.68,496,W,534);
    ctx.lineTo(W,H);
    ctx.lineTo(0,H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle='rgba(70,41,111,0.16)';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(0,518);
    ctx.bezierCurveTo(W*0.34,554,W*0.68,496,W,534);
    ctx.stroke();

    ctx.strokeStyle='#dfd8ee';
    ctx.lineWidth=2;
    ctx.strokeRect(28,28,W-56,H-56);

    ctx.textBaseline='top';
    const leftX=96;

    if(logoImg)ctx.drawImage(logoImg,leftX,68,50,50);
    else drawNexxamWaveSymbol(ctx,leftX,68,50);

    ctx.textAlign='left';
    ctx.fillStyle=plum;
    ctx.font='700 38px NextwiseUI, system-ui, sans-serif';
    ctx.fillText('nexxam',leftX+62,72);

    ctx.fillStyle=blue;
    ctx.font='600 18px NextwiseUI, system-ui, sans-serif';
    ctx.fillText('IELTS ACADEMIC PRACTICE  ·  PREDICTION ASSESSMENT',leftX,134);

    ctx.fillStyle=ink;
    ctx.font='700 58px NextwiseUI, system-ui, sans-serif';
    ctx.fillText(result.name||'Participant',leftX,194,920);

    ctx.fillStyle=muted;
    ctx.font='400 24px NextwiseUI, system-ui, sans-serif';
    ctx.fillText('has completed the '+result.type+' assessment:',leftX,272,920);

    let checkX=leftX;
    const checkY=336;
    view.skills.forEach(skill=>{
      ctx.fillStyle=skill.barPercent>0?plum:'#9da3af';
      roundRect(ctx,checkX,checkY+4,22,22,6);
      ctx.fill();
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=2.4;
      ctx.beginPath();
      ctx.moveTo(checkX+5,checkY+15);
      ctx.lineTo(checkX+9,checkY+19);
      ctx.lineTo(checkX+17,checkY+11);
      ctx.stroke();

      ctx.fillStyle=ink;
      ctx.font='600 22px NextwiseUI, system-ui, sans-serif';
      ctx.fillText(skill.title,checkX+32,checkY+2);
      checkX+=ctx.measureText(skill.title).width+68;
    });

    const formattedDate=new Date(result.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
    ctx.fillStyle=muted;
    ctx.font='500 20px NextwiseUI, system-ui, sans-serif';
    ctx.fillText('Issued on '+formattedDate+'   ·   Reference '+view.certificateCode,leftX,406);

    // Non-circular architectural Band Plaque on upper-right
    drawNexxamScorePlaque(ctx,1140,126,518,284,view);

    ctx.textAlign='center';
    ctx.fillStyle=ink;
    ctx.font='700 25px NextwiseUI, system-ui, sans-serif';
    ctx.fillText(view.overallCefr?'IELTS Band & CEFR Reference':'Skill Score Breakdown',W/2,578);

    const gridX=250,gridW=W-gridX-96,colW=gridW/cefrScale.length;
    const row1Y=622,row2Y=672,rowH=44;
    const achievedCode=view.overallCefr?.code;

    ctx.textAlign='left';
    ctx.fillStyle=ink;
    ctx.font='700 18px NextwiseUI, system-ui, sans-serif';
    ctx.fillText('IELTS Band',96,row1Y+12);
    ctx.fillText('CEFR Level',96,row2Y+12);

    cefrScale.forEach((tier,idx)=>{
      const cx=gridX+idx*colW;
      const active=!!achievedCode&&tier.code===achievedCode;
      ctx.fillStyle=active?plum:'#ffffff';
      roundRect(ctx,cx+4,row1Y,colW-8,rowH,8);
      ctx.fill();
      ctx.textAlign='center';
      ctx.fillStyle=active?'#ffffff':muted;
      ctx.font='600 17px NextwiseUI, system-ui, sans-serif';
      ctx.fillText(tier.range,cx+colW/2,row1Y+13);

      ctx.fillStyle=active?plum:'#ffffff';
      roundRect(ctx,cx+4,row2Y,colW-8,rowH,8);
      ctx.fill();
      ctx.fillStyle=active?'#ffffff':ink;
      ctx.font='700 17px NextwiseUI, system-ui, sans-serif';
      ctx.fillText(tier.code+' · '+tier.label,cx+colW/2,row2Y+13);
    });

    // Bottom Non-Circular Horizontal Skill Bar Card
    const cardX=96,cardY=750,cardW=W-192,cardH=376;
    ctx.fillStyle='#ffffff';
    roundRect(ctx,cardX,cardY,cardW,cardH,22);
    ctx.fill();
    ctx.strokeStyle='#e1daf0';
    ctx.lineWidth=1.5;
    ctx.stroke();

    const cols=view.skills.length>1?2:1;
    const padInner=28,gapX=24,gapY=20;
    const rowW=(cardW-padInner*2-(cols===2?gapX:0))/cols;
    const rowCardH=view.skills.length>2?144:220;
    const startY=cardY+(cardH-(view.skills.length>2?(rowCardH*2+gapY):rowCardH))/2;

    view.skills.forEach((skill,idx)=>{
      const col=idx%cols;
      const row=Math.floor(idx/cols);
      const rx=cardX+padInner+col*(rowW+gapX);
      const ry=startY+row*(rowCardH+gapY);
      drawSkillBarRow(ctx,rx,ry,rowW,rowCardH,skill,barColors[idx%barColors.length]);
    });

    ctx.textAlign='center';
    ctx.fillStyle=muted;
    ctx.font='500 18px NextwiseUI, system-ui, sans-serif';
    ctx.fillText('Prepared by nexxam  ·  A practice estimate only. Official IELTS results are issued exclusively by IELTS.',W/2,1162);

    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
    if(!blob)throw new Error('Could not render PDF page');
    return [new Uint8Array(await blob.arrayBuffer())];
  }

  async function pdf(result){
    const images=await pages(result);
    const chunks=[],offsets=[0];
    let size=0;
    function push(value){
      const bytes=typeof value==='string'?encoder.encode(value):value;
      chunks.push(bytes);
      size+=bytes.length;
    }
    function object(id,...values){
      offsets[id]=size;
      push(id+' 0 obj\n');
      values.forEach(push);
      push('\nendobj\n');
    }
    push('%PDF-1.4\n');
    object(1,'<< /Type /Catalog /Pages 2 0 R >>');
    object(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
    images.forEach((image,index)=>{
      const id=3+index*3;
      const instructions='q 842 0 0 595 0 0 cm /PageImage Do Q\n';
      object(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /PageImage ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`);
      object(id+1,`<< /Type /XObject /Subtype /Image /Width 1754 /Height 1240 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`,image,'\nendstream');
      object(id+2,`<< /Length ${instructions.length} >>\nstream\n`,instructions,'endstream');
    });
    const xref=size;
    push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    offsets.slice(1).forEach(offset=>push(String(offset).padStart(10,'0')+' 00000 n \n'));
    push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  async function copy(text){
    if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text);
    const field=document.createElement('textarea');
    field.value=text;
    field.style.position='fixed';
    field.style.opacity='0';
    document.body.append(field);
    field.select();
    try{if(!document.execCommand('copy'))throw new Error('Copy unavailable');}
    finally{field.remove();}
  }
  async function run(action,result,announce){
    const text=summary(result);
    try{
      if(action==='pdf'){
        const url=URL.createObjectURL(await pdf(result));
        const link=document.createElement('a');
        link.href=url;
        link.download='nexxam-Certificate.pdf';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        announce('Certificate PDF ready.');
      }else if(action==='share'&&navigator.share){
        await navigator.share({title:'nexxam IELTS practice certificate',text});
      }else if(action==='copy'||action==='share'){
        await copy(text);
        announce('Result summary copied.');
      }
    }catch(error){
      if(error.name!=='AbortError')announce(action==='pdf'?'The PDF could not be created. Try again.':'Sharing is unavailable. Try Download PDF or Copy summary.');
    }
  }
  return {run};
})();
