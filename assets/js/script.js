const $ = id => document.getElementById(id);
const form = $('planForm');
const SECTIONS = [
  ['demographics','Learner Demographics','Basic learner and referring professional details.'],
  ['concerns','Chief Concerns','Presenting concerns, behaviour and relevant developmental or medical history.'],
  ['triggers','Trigger Assessment Report','Record specific triggers, learner responses and severity.'],
  ['mcars','MCARS Score with Inference','Add the MCARS domains and record scores and clinical inference.'],
  ['flex','Functional Assessment (Flex Pro)','Add functional parameters with their scores or observations.'],
  ['cognitive','Cognitive Assessment Score','Record cognitive domain scores and overall performance.'],
  ['goals','Goal Setting','Define the short-term and long-term goals and target timelines.'],
  ['treatment','Treatment Plan','Document the suggested duration, weekly plan and home programme.'],
  ['review','Review and Signature','Record reviewer comments and clinical acknowledgement.']
];
const DEMOGRAPHICS = [
  ['name','Name','Learner full name'],['age','Age','e.g. 8 years 6 months'],['gender','Gender','Select or describe'],
  ['learnerId','Learner ID','Enter learner ID'],['contact','Contact Number','Enter phone number'],
  ['referrer','Referring Professional','Name / designation'],['diagnosis','Diagnosis','Enter documented diagnosis'],
  ['assessmentDate','Date of Assessment','']
];
const TRIGGERS = [
  ['Visual','Bright lights, clutter, screens, patterns'],
  ['Auditory','Loud sounds, sudden noise, crowded spaces'],
  ['Social','Eye contact, group settings, transitions, unfamiliar people']
];
const COGNITIVE = ['Attention','Memory','Executive Function','Language & Communication','Problem Solving','Overall Cognitive Score'];
const el=(tag,props={},children=[])=>{const n=document.createElement(tag);Object.entries(props).forEach(([k,v])=>{if(k==='class')n.className=v;else if(k==='text')n.textContent=v;else if(k==='value')n.value=v;else n.setAttribute(k,v)});children.forEach(c=>n.append(c));return n};
function field(id,label,placeholder='',opts={}){
  const wrap=el('div',{class:'field'+(opts.wide?' wide':'')});
  const control=opts.options?el('select',{id,name:id}):opts.area?el('textarea',{id,name:id,placeholder,rows:opts.rows||3,class:opts.compact?'compact':''}):el('input',{id,name:id,type:opts.type||'text',placeholder});
  if(opts.options)opts.options.forEach((v,i)=>control.append(el('option',{value:i?v:'',text:v})));
  if(opts.value!==undefined)control.value=opts.value;
  wrap.append(el('label',{for:id,text:label}),control);
  if(opts.hint)wrap.append(el('span',{class:'hint',text:opts.hint}));
  return wrap;
}
function grid(...fields){return el('div',{class:'field-grid'},fields)}
function section(key,index,title,desc){
  const n=el('section',{id:key,class:'section','aria-labelledby':key+'Title'});
  n.append(el('div',{class:'section-head'},[
    el('div',{class:'section-no',text:String(index).padStart(2,'0')}),
    el('div',{},[el('h2',{id:key+'Title',text:title}),el('p',{text:desc})])
  ]));return n;
}
function repeatRow(kind,initial=false){
  const container=$(kind+'Rows');
  const row=el('div',{class:'repeat-row','data-row':kind});
  const next=container.children.length+1;
  const domain=kind==='mcars'?'Domain':'Parameter';
  const name=el('input',{type:'text','aria-label':domain+' name '+next,'data-role':'name',placeholder:'Enter '+domain.toLowerCase(),value:domain+' '+next});
  const score=el(kind==='flex'?'textarea':'input',{'aria-label':kind==='mcars'?'MCARS score '+next:'Flex Pro score or observation '+next,'data-role':'score',placeholder:kind==='mcars'?'Enter score':'Score / observation',...(kind==='flex'?{rows:1}:{type:'text'})});
  const remove=el('button',{type:'button',class:'remove','aria-label':'Remove '+domain.toLowerCase()+' '+next,title:'Remove row',text:'×'});
  if(initial)remove.disabled=true;
  remove.addEventListener('click',()=>{const sibling=row.previousElementSibling;row.remove();updateRowLabels(kind);if(sibling)sibling.querySelector('[data-role=score]').focus()});
  row.append(name,score,remove);
  container.append(row);
  if(!initial)name.focus();
}
function updateRowLabels(kind){
  const term=kind==='mcars'?'Domain':'Parameter';
  [...$(kind+'Rows').children].forEach((r,i)=>{
    r.querySelector('[data-role=name]').setAttribute('aria-label',term+' name '+(i+1));
    r.querySelector('[data-role=score]').setAttribute('aria-label',(kind==='mcars'?'MCARS score ':'Flex Pro score or observation ')+(i+1));
    r.querySelector('button').setAttribute('aria-label','Remove '+term.toLowerCase()+' '+(i+1));
  });
  // Keep clinician-entered labels, but avoid duplicated default names when adding after a removal.
}
function repeater(kind){
  const term=kind==='mcars'?'Domain':'Parameter';
  const wrap=el('div',{},[
    el('div',{class:'repeater-label','aria-hidden':'true'},[el('span',{text:kind==='mcars'?'MCARS Domain':'Flex Pro Parameter'}),el('span',{text:kind==='mcars'?'Score':'Score / Observation'}),el('span')]),
    el('div',{id:kind+'Rows'}),
  ]);
  const add=el('button',{type:'button',class:'btn btn-add',text:'+ Add '+term});
  add.addEventListener('click',()=>{
    repeatRow(kind);
    const rows=[...$(kind+'Rows').children];
    const last=rows.at(-1).querySelector('[data-role=name]');
    const existing=new Set(rows.slice(0,-1).map(r=>r.querySelector('[data-role=name]').value.trim().toLowerCase()));
    let n=rows.length;
    while(existing.has((term+' '+n).toLowerCase()))n++;
    last.value=term+' '+n;
  });
  wrap.append(el('div',{class:'repeater-footer'},[add,el('small',{text:'Edit the '+term.toLowerCase()+' names to match your assessment.'})]));
  return wrap;
}
function buildForm(){
  form.replaceChildren(); $('sectionNav').replaceChildren();
  SECTIONS.forEach(([key,title,desc],i)=>{
    const n=section(key,i+1,title,desc);
    const link=el('a',{href:'#'+key},[el('span',{text:String(i+1).padStart(2,'0')}),el('span',{text:title})]);$('sectionNav').append(link);
    if(key==='demographics'){
      n.append(grid(...DEMOGRAPHICS.map(([id,label,ph])=>field(id,label,ph,{type:id==='assessmentDate'?'date':id==='contact'?'tel':'text',wide:id==='diagnosis'}))));
      n.append(el('details',{class:'clinic-details'},[
        el('summary',{text:'Clinic / centre details for report header'}),
        grid(field('clinicAddress','Clinic / Centre Address','Enter clinic address',{wide:true}),field('clinicPhone','Phone','Enter clinic phone',{type:'tel'}),field('clinicEmail','Email','Enter clinic email',{type:'email'}),field('website','Website','Enter website',{value:'www.jadhuhealth.com',wide:true}))
      ]));
    }else if(key==='concerns'){
      n.append(field('chiefConcerns','Chief Concerns','Describe the learner’s presenting concerns, behaviours of concern, relevant developmental and medical history, and any co-morbidities.',{area:true,rows:5}));
    }else if(key==='triggers'){
      const list=el('div',{class:'trigger-list'});
      TRIGGERS.forEach(([name,example],i)=>list.append(el('div',{class:'trigger-card'},[
        el('h3',{text:name}),el('p',{text:'e.g. '+example}),
        el('div',{class:'trigger-grid'},[
          field('trigger'+i+'Specific','Specific Triggers Observed','Describe observed triggers',{area:true,compact:true}),
          field('trigger'+i+'Response','Learner’s Response / Behaviour','Describe response',{area:true,compact:true}),
          field('trigger'+i+'Severity','Severity','',{options:['Select severity','Mild','Moderate','Severe']})
        ])
      ])));
      n.append(list,el('div',{class:'mt'},[field('triggerSummary','Summary of Trigger Profile','Summarize the overall trigger profile and recommended environmental accommodations.',{area:true,rows:3})]));
    }else if(key==='mcars'){
      n.append(repeater('mcars'),el('div',{class:'mt'},[grid(field('mcarsTotal','Total MCARS Score','Enter verified total score',{hint:'Enter the total according to your clinical scoring method.'}),field('mcarsInference','Inference','Interpret the total score, severity band and clinical implications.',{area:true,wide:true,rows:3}))]));
    }else if(key==='flex'){
      n.append(repeater('flex'),el('div',{class:'mt'},[field('flexRemarks','Remarks','Record functional observations from the Flex Pro assessment.',{area:true,rows:3})]));
    }else if(key==='cognitive'){
      n.append(grid(...COGNITIVE.map((label,i)=>field('cognitive'+i,label,'Enter score'))),el('div',{class:'mt'},[field('cognitiveRemarks','Remarks','Interpret cognitive performance.',{area:true,rows:3})]));
    }else if(key==='goals'){
      ['Short-term','Long-term'].forEach((type,i)=>n.append(el('div',{class:'goal-row'},[
        el('div',{class:'goal-type',text:type}),field('goal'+i,'Goal','Describe the goal',{area:true,compact:true}),field('timeline'+i,'Target Timeline','e.g. 4 weeks')
      ])));
    }else if(key==='treatment'){
      n.append(grid(field('duration','Suggested Duration','e.g. in-centre programme followed by tele-sessions',{wide:true}),
        field('week1','Week 1','Focus areas, digital therapeutic modules, sensory / behavioural strategies and activities.',{area:true,wide:true,rows:4}),
        field('week2','Week 2','Focus areas and activities.',{area:true,wide:true,rows:4}),
        field('homeProgramme','Home Programme / Tele-Support','Frequency, activities and caregiver involvement.',{area:true,wide:true,rows:4})),
        el('div',{class:'notice',text:'Note: The course and plan of treatment may change according to the learner’s progress.'}));
    }else if(key==='review'){
      n.append(grid(field('reviewComments','Review Comments','Reviewer’s comments and recommendations.',{wide:true,area:true,rows:3}),field('clinician','Therapist / Clinician Name','Enter name'),field('reviewer','Reviewed by','Enter reviewer name'),field('signature','Signature','Type signature / leave blank for handwritten'),field('reviewerSignature','Reviewer Signature','Type signature / leave blank for handwritten'),field('reviewDate','Date','',{type:'date'}),field('parentAck','Parent / Guardian Acknowledgement','Enter acknowledgement / leave blank for handwritten',{wide:true,area:true,compact:true})));
    }
    form.append(n);
  });
  repeatRow('mcars',true);repeatRow('flex',true);
  updateActiveNav();
}
function repeatData(kind){
  return [...$(kind+'Rows').children].map((r,i)=>[
    r.querySelector('[data-role=name]').value.trim()|| (kind==='mcars'?'Domain ':'Parameter ')+(i+1),
    r.querySelector('[data-role=score]').value.trim()
  ]);
}
function dateText(v){
  if(!v)return '';
  const [y,m,d]=v.split('-');
  return d+'/'+m+'/'+y;
}
function collectData(){
  const data={};
  form.querySelectorAll('input[id],textarea[id],select[id]').forEach(n=>data[n.id]=n.value.trim());
  data.assessmentDate=dateText(data.assessmentDate);data.reviewDate=dateText(data.reviewDate);
  data.mcarsRows=repeatData('mcars');data.flexRows=repeatData('flex');
  return data;
}
function updateActiveNav(){
  let current=SECTIONS[0][0];
  for(const [id] of SECTIONS){if($(id).getBoundingClientRect().top<=165)current=id}
  $('sectionNav').querySelectorAll('a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+current);if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
let navFrame=false;
window.addEventListener('scroll',()=>{if(!navFrame){navFrame=true;requestAnimationFrame(()=>{updateActiveNav();navFrame=false})}},{passive:true});
buildForm();
form.addEventListener('submit',e=>e.preventDefault());
function notify(message){$('status').textContent=message;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('status').textContent='',4500)}
function resetForm(){
  if(!confirm('Clear all entered treatment plan details? This cannot be undone.'))return;
  buildForm();window.scrollTo({top:0,behavior:'smooth'});notify('Form cleared.');
}
$('resetTop').addEventListener('click',resetForm);$('resetBottom').addEventListener('click',resetForm);

/* PDF ENGINE: A4 document with paginated, wrapped and aligned tables.
   PDF-lib and the logo data are local assets, so file:// usage works offline.
   Unsupported standard-font characters are drawn as high resolution images.
   Most report text is searchable and selectable. */
async function createPDF(d){
  const {PDFDocument,StandardFonts,rgb}=PDFLib;
  const pdf=await PDFDocument.create();
  const logo=await pdf.embedPng(JADHU_LOGO_DATA);
  const regular=await pdf.embedFont(StandardFonts.Helvetica);
  const bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  const W=595.28,H=841.89,M=39,R=W-M,CW=W-2*M,BOTTOM=52;
  const colors={olive:'#6b6e35',dark:'#3a352e',muted:'#6b6357',rose:'#c25b5b',border:'#d9d4c9',sand:'#f5ede1',mint:'#e8f2f1',light:'#fbf8f3',white:'#ffffff'};
  const col=c=>rgb(parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255);
  const probes=document.createElement('canvas').getContext('2d');
  const pending=[];
  let page,y,pageNo=0,currentSection='';
  const normal=s=>String(s??'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
  function canEncode(s,font){try{font.encodeText(s);return true}catch{return false}}
  function measure(s,size,font=regular){
    if(canEncode(s,font))return font.widthOfTextAtSize(s,size);
    probes.font=(font===bold?'bold ':'')+size+'px Arial, sans-serif';
    return probes.measureText(s).width;
  }
  function wrap(value,width,size,font=regular){
    const lines=[];
    for(const para of normal(value).split('\n')){
      if(!para.trim()){lines.push('');continue}
      const tokens=para.trim().split(/\s+/u);
      let line='';
      for(let word of tokens){
        if(measure((line?line+' ':'')+word,size,font)<=width){line+=(line?' ':'')+word;continue}
        if(line){lines.push(line);line=''}
        if(measure(word,size,font)<=width){line=word;continue}
        const graphemes=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word)].map(a=>a.segment):Array.from(word);
        for(const ch of graphemes){
          if(line && measure(line+ch,size,font)>width){lines.push(line);line=''}
          line+=ch;
        }
      }
      lines.push(line);
    }
    return lines.length?lines:[''];
  }
  function line(s,x,top,size=10,font=regular,color=colors.dark,target=page){
    if(!s)return;
    if(canEncode(s,font)){target.drawText(s,{x,y:H-top-size,size,font,color:col(color)});return}
    // Use the browser's Unicode font fallback for glyphs outside WinAnsi.
    const scale=3, width=Math.max(1,Math.ceil(measure(s,size,font)+3)), height=Math.ceil(size*1.55);
    const c=document.createElement('canvas');c.width=Math.ceil(width*scale);c.height=Math.ceil(height*scale);
    const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.font=(font===bold?'bold ':'')+size+'px Arial, sans-serif';ctx.fillStyle=color;ctx.textBaseline='alphabetic';ctx.fillText(s,0,size);
    const uri=c.toDataURL('image/png');
    pending.push(pdf.embedPng(uri).then(img=>target.drawImage(img,{x,y:H-top-height,width,height})));
  }
  function rect(x,top,w,h,fill,border){
    const params={x,y:H-top-h,width:w,height:h};
    if(fill)params.color=col(fill); if(border){params.borderColor=col(border);params.borderWidth=.6}
    page.drawRectangle(params);
  }
  function rule(top,x=M,x2=R,color=colors.border){page.drawLine({start:{x,y:H-top},end:{x:x2,y:H-top},thickness:.65,color:col(color)})}
  function drawLogo(x,top,width){
    const height=logo.height*width/logo.width;
    page.drawImage(logo,{x,y:H-top-height,width,height});
  }
  function newPage(continuation=false){
    page=pdf.addPage([W,H]);pageNo++;
    rect(0,0,W,5,colors.olive);
    if(pageNo===1){
      drawLogo(M,12,94);
      line('LEARNER CARE  /  CLINICAL REPORT',M,60,8,bold,colors.olive);
      line('Learner Assessment & Treatment Plan',M,77,21,bold);
      line("India’s 1st ever Digital Therapeutic Platform for Neurodivergent Conditions",M,105,9,regular,colors.muted);
      y=123;
      const contact=[d.clinicAddress,d.clinicPhone,d.clinicEmail,d.website].filter(Boolean).join('  |  ');
      const contactLines=wrap(contact,CW,8.5);
      for(const t of contactLines){
        if(y+12>H-BOTTOM-36){rule(y+4);newPage(false)}
        line(t,M,y,8.5,regular,colors.muted);y+=12;
      }
      rule(y+3);y+=16;
    }else{
      drawLogo(M,12,69);
      line('LEARNER ASSESSMENT & TREATMENT PLAN',M+82,26,9,bold,colors.olive);
      rule(54);y=65;
    }
    if(continuation&&currentSection){
      const texts=wrap(currentSection+'  (continued)',CW-16,10,bold);
      for(const t of texts){line(t,M+1,y,10,bold,colors.olive);y+=13}
      y+=5;
    }
  }
  function ensure(num){if(y+num>H-BOTTOM)newPage(true)}
  function sectionTitle(number,title,needed=100){
    currentSection='';
    if(y+needed>H-BOTTOM)newPage(false);
    currentSection=number+'. '+title;
    rect(M,y,CW,25,colors.olive);
    line(String(number).padStart(2,'0'),M+10,y+7,10,bold,colors.white);
    line(title,M+34,y+5.5,12,bold,colors.white);
    y+=33;
  }
  function blockLabel(label){
    ensure(40);
    line(label,M,y,10,bold,colors.olive);y+=15;
  }
  function paragraph(label,value){
    const size=10, lh=14;
    if(label)blockLabel(label);
    const ls=wrap(value,CW-2,size);
    if(ls.length===1&&!ls[0]){
      ensure(20);rule(y+17);y+=23;return;
    }
    for(const t of ls){ensure(lh);line(t,M+1,y,size);y+=lh}
    y+=9;
  }
  function table(headers,widths,rows,opts={}){
    const sum=widths.reduce((a,b)=>a+b,0);
    const ws=widths.map(x=>CW*x/sum);
    const size=opts.size||9.4, lh=12.6, pad=7;
    const headerLines=headers.map((v,i)=>wrap(v,ws[i]-2*pad,9,bold));
    const headH=headers.length?Math.max(...headerLines.map(a=>a.length))*12+2*pad:0;
    function header(){
      if(headers.length===0)return;
      let x=M;
      for(let i=0;i<ws.length;i++){
        rect(x,y,ws[i],headH,colors.sand,colors.border);
        headerLines[i].forEach((t,j)=>line(t,x+pad,y+pad+j*12,9,bold,colors.olive));
        x+=ws[i];
      }
      y+=headH;
    }
    function begin(){if(y+headH+lh+2*pad>H-BOTTOM)newPage(true);header()}
    begin();
    for(let rowIndex=0;rowIndex<rows.length;rowIndex++){
      const row=rows[rowIndex];const fonts=row.map((_,i)=>opts.boldFirst&&i===0?bold:regular);
      const lines=row.map((v,i)=>wrap(v,ws[i]-2*pad,size,fonts[i]));
      const max=Math.max(...lines.map(a=>a.length));
      let offset=0;
      while(offset<max){
        let fit=Math.floor((H-BOTTOM-y-2*pad)/lh);
        // Keep rows together when they fit on a fresh page. Split only genuinely long rows.
        const fullPageFit=Math.floor((H-BOTTOM-95-headH-2*pad)/lh);
        if(fit<1 || (offset===0 && max>fit && max<=fullPageFit)){
          newPage(true);header();fit=Math.floor((H-BOTTOM-y-2*pad)/lh);
        }
        const count=Math.min(max-offset,Math.max(1,fit)), h=count*lh+2*pad;
        let x=M;
        for(let i=0;i<ws.length;i++){
          rect(x,y,ws[i],h,rowIndex%2?colors.light:colors.white,colors.border);
          const part=lines[i].slice(offset,offset+count);
          for(let j=0;j<part.length;j++)line(part[j],x+pad,y+pad+j*lh,size,fonts[i]);
          x+=ws[i];
        }
        y+=h;offset+=count;
        if(offset<max){newPage(true);header()}
      }
    }
    y+=11;
  }
  function signatureTable(){
    // Names and acknowledgements stay in normal report cells. Empty signature fields
    // retain physical writing space in the downloaded document.
    table([],[.43,.57],[
      ['Therapist / Clinician Name',d.clinician],
      ['Signature',d.signature||'\n\n'],
      ['Reviewed by',d.reviewer],
      ['Reviewer Signature',d.reviewerSignature||'\n\n'],
      ['Date',d.reviewDate],
      ['Parent / Guardian Acknowledgement',d.parentAck||'\n\n']
    ],{boldFirst:true});
  }
  newPage();
  sectionTitle(1,'Learner Demographics');
  table([],[.34,.66],DEMOGRAPHICS.map(([key,label])=>[label,d[key]]),{boldFirst:true});
  sectionTitle(2,'Chief Concerns');
  paragraph('',d.chiefConcerns);
  sectionTitle(3,'Trigger Assessment Report');
  table(['Trigger Domain','Specific Triggers Observed','Learner’s Response / Behaviour','Severity (Mild / Moderate / Severe)'],[.24,.29,.29,.18],
    TRIGGERS.map(([name,ex],i)=>[name+'\n(e.g. '+ex+')',d['trigger'+i+'Specific'],d['trigger'+i+'Response'],d['trigger'+i+'Severity']]),{boldFirst:true,size:9});
  paragraph('Summary of trigger profile:',d.triggerSummary);
  sectionTitle(4,'MCARS Score with Inference');
  table(['MCARS Domain','Score'],[.65,.35],[...d.mcarsRows,['Total MCARS Score',d.mcarsTotal]],{boldFirst:true});
  paragraph('Inference:',d.mcarsInference);
  sectionTitle(5,'Functional Assessment (Flex Pro)');
  table(['Flex Pro Parameter','Score / Observation'],[.4,.6],d.flexRows,{boldFirst:true});
  paragraph('Remarks:',d.flexRemarks);
  sectionTitle(6,'Cognitive Assessment Score');
  table(['Cognitive Domain','Score'],[.65,.35],COGNITIVE.map((label,i)=>[label,d['cognitive'+i]]),{boldFirst:true});
  paragraph('Remarks:',d.cognitiveRemarks);
  sectionTitle(7,'Goal Setting',135);
  table(['Goal Type','Goal','Target Timeline'],[.21,.54,.25],['Short-term','Long-term'].map((label,i)=>[label,d['goal'+i],d['timeline'+i]]),{boldFirst:true});
  sectionTitle(8,'Treatment Plan');
  paragraph('Suggested Duration:',d.duration);
  paragraph('Week 1:',d.week1);
  paragraph('Week 2:',d.week2);
  paragraph('Home Programme / Tele-Support:',d.homeProgramme);
  const note='Note: The course and plan of treatment may change according to the learner’s progress.';
  const noteLines=wrap(note,CW-20,9.2,regular);
  ensure(noteLines.length*12+16);
  rect(M,y,CW,noteLines.length*12+14,colors.mint);
  noteLines.forEach((t,i)=>line(t,M+10,y+7+i*12,9.2,regular,colors.muted));
  y+=noteLines.length*12+23;
  sectionTitle(9,'Review and Signature');
  paragraph('Review Comments:',d.reviewComments);
  signatureTable();
  ensure(31);
  const quote='“Believe in your growth, because every day is a new chance to learn.”';
  line(quote,M+(CW-measure(quote,9.5,regular))/2,y+5,9.5,regular,colors.olive);

  await Promise.all(pending);
  const pages=pdf.getPages();
  pages.forEach((p,i)=>{
    p.drawLine({start:{x:M,y:40},end:{x:R,y:40},thickness:.65,color:col(colors.border)});
    line('CONFIDENTIAL  •  FOR CLINICAL USE',M,H-33,8,regular,colors.muted,p);
    const label='Page '+(i+1)+' of '+pages.length;
    line(label,R-measure(label,8),H-33,8,regular,colors.muted,p);
  });
  pdf.setTitle('JADHU Health - Learner Assessment & Treatment Plan');
  pdf.setAuthor('JADHU Health');
  pdf.setSubject('Learner assessment and treatment planning');
  return pdf.save();
}
let busy=false,previewUrl='',previewFilename='';
const exportButtons=['previewTop','downloadTop','previewBottom','downloadBottom'];
function filename(d){
  const name=(d.name||d.learnerId||'Learner').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'').trim().replace(/\s+/g,'_').slice(0,80)||'Learner';
  return 'JADHU_Treatment_Plan_'+name+'.pdf';
}
function downloadUrl(url,name){const a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove()}
async function exportPDF(preview=false){
  if(busy)return;busy=true;exportButtons.forEach(id=>$(id).disabled=true);notify('Preparing A4 report…');
  try{
    const d=collectData(),bytes=await createPDF(d),blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob),name=filename(d);
    if(preview){
      if(previewUrl)URL.revokeObjectURL(previewUrl);
      previewUrl=url;previewFilename=name;
      $('pdfFrame').src=url;$('previewDialog').showModal();
      notify('Preview ready.');
    }else{
      downloadUrl(url,name);setTimeout(()=>URL.revokeObjectURL(url),30000);notify('PDF generated. Check your downloads.');
    }
  }catch(error){console.error(error);notify('Unable to generate PDF. Please try again. Entered details have been retained.')}
  finally{busy=false;exportButtons.forEach(id=>$(id).disabled=false)}
}
$('previewTop').addEventListener('click',()=>exportPDF(true));$('previewBottom').addEventListener('click',()=>exportPDF(true));
$('downloadTop').addEventListener('click',()=>exportPDF());$('downloadBottom').addEventListener('click',()=>exportPDF());
$('downloadPreview').addEventListener('click',()=>{if(previewUrl)downloadUrl(previewUrl,previewFilename)});
$('closePreview').addEventListener('click',()=>$('previewDialog').close());
$('previewDialog').addEventListener('close',()=>{$('pdfFrame').src='about:blank';if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=''});
