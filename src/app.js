'use strict';
const D=JSON.parse(document.getElementById('content').textContent);
const el=id=>document.getElementById(id), main=el('main');
const attrs=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg class="icon" aria-hidden="true"><use href="#${n}"/></svg>`;
const link=(label,url)=>`<a target="_blank" rel="noopener noreferrer" href="${attrs(url)}">${attrs(label)} →</a>`;
const tag=s=>`<span class="tag">${attrs(s)}</span>`;
const btn=(t,path)=>`<a class="btn sm" href="#${path}">${t} →</a>`;
const dl=(p,t='Download')=>`<button class="btn sm" data-file="${attrs(p)}">${icon('download')}${attrs(t)}</button>`;
const sections={
 sources:['Where to look','Finding device records','Trace a device through the electronic health record (EHR), therapy services, supplier files, portals and claims. Find the right contact, request specific fields and investigate missing records.','Compare EHR records with supplier files, school records and vendor portals.','Source inventory','downloads'],
 devices:['Devices','Device field guide','Choose a device family to compare evidence across care settings, age groups and stages of use. Assistive technology is included even when a product falls outside a regulatory device definition.','Explore mobility, AAC, implants, respiratory support, monitoring and more.','Compare age groups','methods?g=Age%20%26%20access'],
 codes:['Codes & IDs','Codes and identifiers','Search US coding examples by service, device or identifier. Check the version, date, payer and licensed source before use. A code alone rarely establishes a complete device history.','Separate assessment, equipment, supplies, billing and product identity.','Try the cohort lab','training/cohort'],
 standards:['Standards','Exchange and data models','Follow a record through HL7 FHIR, clinical documents, device messages and OMOP. Compare the published specification with what the actual interface and research extract contain.','Compare HL7 FHIR R4 and R5, C-CDA, HL7 v2, DICOM and OMOP CDM 5.4.','Inspect FHIR and OMOP','training/mapping'],
 methods:['RWE methods','Real-world evidence methods','Build a reproducible device definition, evaluate its errors and choose a design that fits the question. These are proposed research approaches requiring local validation.','Define exposure, analyze time to receipt and validate evidence extracted from notes.','Explore note extraction','training/notes'],
 resources:['Resources','Research resources','Find data sets, registries, product databases, research networks, methods papers and tools. Each entry describes its potential use and access limits.','Find data sets, registries, safety reports, research networks and studies.','Download materials','downloads']
};
const keys=Object.keys(sections);
const all=keys.flatMap(k=>D[k].map((r,i)=>({...r,k,id:k+'-'+(i+1)})));
const titles={home:'Overview',crosswalk:'Event crosswalk',...Object.fromEntries(keys.map(k=>[k,sections[k][0]])),training:'Training',downloads:'Downloads',about:'About & glossary',search:'Search'};
const labs={cohort:'Cohort lab',notes:'Note extraction',mapping:'FHIR to OMOP',intake:'Vendor file review',validation:'Validation',quiz:'Knowledge check'};
const labNav=page=>`<div class="tabstrip">${Object.entries(labs).map(([k,v])=>`<a href="#training/${k}" ${page===k?'aria-current="page"':''}>${v}</a>`).join('')}</div>`;
const intro=(label,title,p,extra='')=>`<div class="introbar"><div class="wrap"><div class="eyebrow">${label}</div><h1>${title}</h1><p>${p}</p>${extra}</div></div>`;
const options=(list,selected)=>list.map((v,i)=>`<option value="${i}" ${i===selected?'selected':''}>${attrs(v)}</option>`).join('');
const switcher=(list,i,fn)=>`<div class="switch">${list.map((v,j)=>`<button aria-pressed="${j===i}" onclick="${fn}(${j})">${attrs(v)}</button>`).join('')}</div>`;
let notifyTimer;
function toast(t){el('notice').textContent=t;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>el('notice').textContent='',3000)}
function save(name,content){
 const a=document.createElement('a'), url=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}));
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function asCSV(rows){
 return rows.map(row=>row.map(x=>{
  let v=String(x??'');if(/^\s*[=+@-]/.test(v))v="'"+v;
  return '"'+v.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')+'\r\n'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-file]');if(b&&Object.hasOwn(D.files,b.dataset.file))save(b.dataset.file.split('/').pop(),D.files[b.dataset.file]);
 if(e.target.closest('nav a,.brand,.util a'))closeMenu()
});
function closeMenu(){el('menu').setAttribute('aria-expanded','false');el('nav').classList.remove('open')}
el('menu').onclick=()=>el('menu').setAttribute('aria-expanded',el('nav').classList.toggle('open'));
function home(){
 main.innerHTML=`<section class="hero"><div class="wrap"><div>
 <div class="eyebrow">Real-world evidence field guide</div>
 <h1>Medical device<br><em>informatics</em></h1>
 <p class="intro">How can you tell whether someone received a device or actually used it? Follow the evidence across electronic health records, clinical notes, claims and supplier systems.</p>
 <div class="flex actions"><a class="btn primary" href="#sources">Find device records <span class="arrow">→</span></a><a class="btn" href="#crosswalk">Compare events</a></div></div>
 <section class="case" aria-label="Explore a synthetic device timeline" id="trace"></section>
 </div></section>
 <section class="wrap block"><div class="row sectiontitle"><h2>Explore the guide</h2><a class="textlink" href="#search">Search all ${all.length} entries →</a></div>
 <div class="grid">${keys.map(k=>`<a class="card" href="#${k}">${icon(k)}<span class="arrow">→</span><h3>${sections[k][0]}</h3><p>${sections[k][3]}</p></a>`).join('')}</div></section>
 <section class="wrap block"><div class="band"><div><div class="tag" style="color:#91e0cc">Synthetic training</div><h2 style="margin-top:9px">Work through a case</h2><p>Change the records you can see, inspect the original data and test how the answer changes.</p></div>
 <div>${[['cohort','Which orders led to documented use?'],['notes','What does the note actually say?'],['mapping','Which date belongs in OMOP?'],['intake','What should the vendor send back?']].map(([k,t])=>`<a href="#training/${k}">${t} <span>→</span></a>`).join('')}</div></div></section>
 <section class="wrap block"><div class="row sectiontitle"><h2>Common research questions</h2></div>
 ${[['What does each device event establish?', 'crosswalk'],['How do I distinguish an AAC evaluation from an equipment claim?','codes?g=Communication'],['What changes from childhood to adult care?','methods?g=Age%20%26%20access'],['Where can I find information outside the EHR?','sources?g=Outside%20the%20EHR'],['Can I extend Registry Forge to review device mentions?','methods?g=Notes%20%26%20NLP'],['How do I study an implanted system after a revision?','methods?id=methods-4']].map(([v,k])=>`<div class="listrow"><a class="textlink" href="#${k}">${v}</a><span>→</span></div>`).join('')}</section>`;
 showTrace(0,0)
}
let currentTrace=0;
function chooseCase(i){showTrace(i,0,'switch')}
function chooseStep(i){showTrace(currentTrace,i,'steps')}
function showTrace(i,j,focus){
 currentTrace=i;const [name,title,desc,steps]=D.traces[i],[date,where,detail,state,meaning]=steps[j];
 el('trace').innerHTML=`<div class="row casehead">${tag('Synthetic case')}${switcher(D.traces.map(x=>x[0]),i,'chooseCase')}</div>
 <div aria-live="polite"><div class="figure"><svg viewBox="0 0 230 168" role="img" aria-label="${title}"><use href="#${['wheel','aac','implant'][i]}"/></svg><div>${tag(date+' · '+where)}<h2>${detail}</h2><p>${desc}</p></div></div></div>
 <div class="steps">${steps.map(([d,,,s],m)=>`<button class="step" onclick="chooseStep(${m})" aria-pressed="${j===m}">${s}<span>${d}</span></button>`).join('')}</div>
 <div class="verdict" aria-live="polite"><b>${state}.</b> ${meaning}</div>`;
 if(focus)el('trace').querySelector('.'+focus+' [aria-pressed=true]').focus({preventScroll:true})
}
let results=[],section='',group='',groups=[],currentId='';
function article(r,open){
 return `<details id="${r.id}" class="record" ${open?'open':''}><summary>${tag((section==='search'?titles[r.k]+' / ':'')+r.group)}<strong>${attrs(r.title)}</strong><span class="summary">${attrs(r.summary)}</span></summary><div class="article">
 ${Object.entries(r.fields).map(([k,v])=>`<h4>${attrs(k)}</h4><p>${attrs(v)}</p>`).join('')}
 <div class="references recordtop"><div>${tag('Sources & further reading')}${r.links.map(([l,u])=>link(l,u)).join('')}</div><button onclick="copyEntry('${r.id}')">Copy link</button></div></div></details>`
}
async function copyEntry(id){
 const url=location.href.split('#')[0]+'#'+all.find(r=>r.id===id).k+'?id='+id;
 try{await navigator.clipboard.writeText(url);toast(location.protocol==='file:'?'Local link copied. It works on this device.':'Link copied')}catch{window.prompt('Copy the link to this entry',url)}
}
function catalog(k,params){
 section=k;let search=k==='search',s=sections[k],items=search?all:all.filter(r=>r.k===k);
 groups=['',...new Set(items.map(r=>search?titles[r.k]:r.group))];group=groups.includes(params.get('g'))?params.get('g'):'';
 currentId=params.get('id')||'';
 main.innerHTML=(search?intro('Across the field guide','Search all topics','Search the full text of the guide. Try a device, code, standard, research question or source. The training exercises and templates have separate tabs.'):intro('Research field guide',s[1],s[2],`<div class="flex">${btn(s[4],s[5])}${btn('Event crosswalk','crosswalk')}</div>`))+`<div class="wrap catalog">
 <aside class="side"><h2>Browse by ${search?'section':'topic'}</h2><div id="groups"></div><a class="btn sm" href="#downloads">${icon('download')} All downloads</a></aside>
 <section><label class="find">${icon('searchicon')}<input id="q" type="search" maxlength="120" aria-label="Search entries" placeholder="${search?'Try wheelchair, DeviceRequest, E2510…':'Search '+titles[k].toLowerCase()+'…'}"></label>
 <div class="mobile-only"><label>Browse by ${search?'section':'topic'}<select id="groupselect" onchange="setGroup(Number(this.value))"></select></label></div>
 <div class="countbar"><span role="status" id="tally"></span><div class="flex"><button class="textlink" onclick="clearSearch()">Clear filters</button><button class="textlink" id="expand" onclick="expandAll()">Expand all</button><button class="textlink" id="export" onclick="exportRows()">Export CSV</button></div></div>
 <div id="rows"></div></section></div>`;
 el('q').value=params.get('q')||'';el('q').oninput=()=>{currentId='';filterRows(true)};filterRows(false);
 if(currentId&&results.some(r=>r.id===currentId))el(currentId).scrollIntoView({block:'start'});
 else if(search)el('q').focus({preventScroll:true})
}
function clearSearch(){el('q').value='';group='';currentId='';filterRows(true);el('q').focus({preventScroll:true})}
function setGroup(i){group=groups[i];currentId='';filterRows(true);if(window.innerWidth>890)el('groups').children[i].focus({preventScroll:true});el('q').scrollIntoView({block:'nearest'})}
function norm(s){return s.toLowerCase().normalize('NFKD').replace(/[‐‑–—_-]/g,' ')}
function filterRows(change){
 const value=el('q').value.trim(),terms=norm(value).split(/\s+/).filter(Boolean),search=section==='search';
 const rank=r=>terms.reduce((n,t)=>n+(norm(r.title).includes(t)?6:norm(r.summary).includes(t)?2:0),0);
 const by=r=>search?titles[r.k]:r.group;
 const matches=all.filter(r=>search||r.k===section).filter(r=>{
  const hay=norm([titles[r.k],r.group,r.title,r.summary,...Object.entries(r.fields).flat(),...r.links.map(x=>x[0])].join(' '));
  return terms.every(t=>hay.includes(t))
 });
 const labels=groups.map((g,i)=>[g||'All '+(search?'sections':'topics'),matches.filter(r=>!g||by(r)===g).length]);
 el('groups').innerHTML=labels.map(([name,n],i)=>`<button aria-pressed="${group===groups[i]}" onclick="setGroup(${i})">${attrs(name)}<span>${n}</span></button>`).join('');
 el('groupselect').innerHTML=options(labels.map(([n,v])=>n+' ('+v+')'),groups.indexOf(group));
 results=matches.filter(r=>!group||by(r)===group).sort((a,b)=>rank(b)-rank(a));
 el('tally').textContent=results.length+' '+(results.length===1?'entry':'entries')+(group?' · '+group:'');
 el('expand').textContent='Expand all';el('expand').hidden=el('export').hidden=!results.length;
 el('rows').innerHTML=results.map(r=>article(r,currentId===r.id||results.length===1)).join('')||`<div class="box"><h3>No matching entries</h3><p>Clear the topic filter or try a shorter term, such as “chair” or “AAC”.</p><div class="flex actions"><button class="btn" onclick="clearSearch()">Show all</button>${search?'':btn('Search all sections','search?q='+encodeURIComponent(value))}</div></div>`;
 if(change){
  let u=new URLSearchParams();if(group)u.set('g',group);if(value)u.set('q',value);
  try{history.replaceState(null,'','#'+section+(u.size?'?'+u:''))}catch{}
 }
}
function expandAll(){
 let open=el('expand').textContent==='Expand all';document.querySelectorAll('details.record').forEach(d=>d.open=open);el('expand').textContent=open?'Collapse all':'Expand all'
}
function exportRows(){
 save(section+'.csv',asCSV([['id','section','topic','title','summary','guidance','sources'],...results.map(r=>[r.id,titles[r.k],r.group,r.title,r.summary,Object.entries(r.fields).map(([k,v])=>k+'\n'+v).join('\n\n'),r.links.map(x=>x.join(' ')).join('\n')])]))
}

function training(page){
 main.innerHTML=intro('Synthetic data only','Training lab','Use fictional records to practice a research decision. All exercises run locally in this browser. Do not enter personal or clinical information.',labNav(page))+'<section class="wrap lab" id="work"></section>';
 ({cohort,notes,mapping,intake,validation,quiz})[page]()
}
let cohortRows=[];
function cohort(){
 el('work').innerHTML=`<div class="box"><h2>Who received a power chair?</h2>
 <p>Every person starts with one signed order on day 0. Select sources and an inclusive follow-up window. The outcome is any evidence during that period, even if a device was later returned. Each column counts people independently.</p>
 <div class="controls"><label>Follow-up <select id="days" onchange="count()"><option value="30">30 days</option><option value="60">60 days</option><option value="90" selected>90 days</option></select></label>
 <label>Population <select id="age" onchange="count()"><option>All ages</option><option>Child</option><option>Adult</option></select></label>
 <strong>EHR included</strong>${['Claims','Supplier','Report'].map(s=>`<label class="choice"><input type="checkbox" id="${s}" onchange="count()" checked>${s==='Report'?'Participant or proxy':s}</label>`).join('')}</div>
 <div id="counts" aria-live="polite"></div>
 <p class="small">A receipt needs documented handoff of the base chair. Use needs a specific report or observation of the new chair outside a trial. An empty cell means the selected records give no qualifying evidence. Day numbers are relative to the order.</p>
 <div class="row"><h3>First documented event by person</h3><button class="btn sm" onclick="save('cohort-results.csv',asCSV(cohortRows))">Export results</button></div><div id="table"></div>
 <div class="callout" id="person"></div>
 <div class="flex">${dl('examples/events.csv','Event file') }${dl('tools/cohort.sql','SQL') }${dl('tools/cohort.py','Python runner')}${btn('Study design','methods?g=Study%20design')}</div>
 <details style="margin-top:20px"><summary>Inspect and reproduce the query</summary><p>Run <code>python3 tools/cohort.py --window 90</code> in the repository. Add <code>--no-claims --no-supplier --no-report</code> for the EHR alone. The browser calculation also filters age groups. The query assumes one order per person. Multiple orders require episode-level linkage.</p><pre>${attrs(D.files['tools/cohort.sql'])}</pre></details></div>`;
 count()
}
let visibleEvents=[],selected='SIM-01';
function count(){
 const days=Number(el('days').value),age=el('age').value;
 const obs=D.events.filter(e=>age==='All ages'||e.age_band===age);
 visibleEvents=obs.filter(e=>Number(e.day)<=days&&(e.source==='EHR'||el(e.source).checked));
 const people=[...new Set(obs.map(e=>e.person))],events=['Paid','Receipt','Use','Nonuse','Return'];
 const first=(p,k)=>visibleEvents.filter(e=>e.person===p&&e.event===k).map(e=>Number(e.day)).sort((a,b)=>a-b)[0]??'';
 const totals=['Order',...events.slice(0,3)].map(k=>people.filter(p=>first(p,k)!=='').length);
 el('counts').innerHTML=`<div class="tiles">${totals.map((n,i)=>`<div class="tile"><b>${n}</b><span>${['Signed order','Paid base claim','Documented receipt','Documented use'][i]}</span></div>`).join('')}</div>
 <div class="callout"><strong>${totals[3]} of ${totals[0]}</strong> have evidence of use by day ${days}. ${people.filter(p=>first(p,'Receipt')!==''&&first(p,'Use')==='').length} have a receipt without documented use. ${people.filter(p=>first(p,'Receipt')===''&&first(p,'Use')!=='').length} have use documented without a receipt in these sources.</div>`;
 const visible=people.map(p=>[p,obs.find(e=>e.person===p).age_band,...events.map(k=>first(p,k))]);
 const header=['Person','Age group','Paid','Receipt','Use','Nonuse','Return'];
 cohortRows=[[...header,'window_days','sources'],...visible.map(row=>[...row,days,['EHR',...['Claims','Supplier','Report'].filter(s=>el(s).checked)].join('|')])];
 el('table').innerHTML=`<div class="scroll" tabindex="0"><table aria-label="First day of each event"><thead><tr>${header.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${visible.map(([p,...cells])=>`<tr><td><button onclick="detail('${p}')">${p}</button></td>${cells.map(c=>`<td>${c===''?'·':c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 detail(people.includes(selected)?selected:people[0],false)
}
function detail(p,move=true){
 selected=p;el('person').innerHTML=`<strong>${p} · visible source records</strong>${visibleEvents.filter(e=>e.person===p).map(e=>`<div>Day ${e.day} · ${e.source} · ${e.detail}</div>`).join('')}<p class="small">Select a person in the table to inspect another history.</p>`;
 if(move)el('person').scrollIntoView({block:'nearest'})
}
const lexicon=/\b(?:power(?:ed)? (?:wheelchair|chair)|manual (?:wheelchair|chair)|wheel\s?chair|w\/c|walker|rollator|cane|orthosis|SGD|AAC(?: device)?|speech[- ]generating device|communication board|CPAP|BiPAP|ventilator|NIV|cough assist|oxygen concentrator|pacemaker|ICD|VNS(?: generator)?|stimulator|lead|implant|feeding tube|PEG|G[- ]?tube|insulin pump|infusion pump|CGM|sensor|hearing aid|cooling blanket|EEG|cushion)\b/gi;
const triggers=[
 ['Stopped',/\b(?:no longer|stopped using|discontinued)\b/i],['Removed',/\b(?:removed|explanted|returned)\b/i],
 ['Pending',/\b(?:delayed|pending|awaiting|has not arrived)\b/i],['Declined',/\b(?:declined|refused)\b/i],
 ['Discussed',/\b(?:consider|discussed|recommended)\b/i],['Evaluation',/\b(?:assess(?:ed|ment)|eval(?:uated|uation)?)\b/i],
 ['Trial',/\b(?:trial(?:ed)?|tried|demo)\b/i],['Order',/\b(?:ordered|prescribed|requested)\b/i],
 ['Handoff',/\b(?:received|delivered|dispensed|handed over)\b/i],['Placement',/\b(?:inserted|implanted|placed)\b/i],
 ['Activated',/\b(?:activated|enabled)\b/i],['Retained',/\bretained\b/i],['Repair',/\b(?:repaired|broken)\b/i],
 ['Sync problem',/\b(?:stopped syncing|lost signal)\b/i],['Use wording',/\b(?:uses?|used|using|wears?|wearing)\b/i]
];
function scan(s){
 const out=[];
 for(const clause of s.matchAll(/[^.!?;\n]+/g)){
  let offset=clause.index;
  for(const c of clause[0].split(/(\b(?:but|however|whereas|yet)\b)/i)){
   const hits=[...c.matchAll(lexicon)],actions=triggers.filter(([label,rx])=>rx.test(c)&&!(label==='Use wording'&&/\b(?:no longer (?:uses?|using|wears?)|stopped using)\b/i.test(c)));
   for(const h of hits){
    const context=[],ambiguous=/\bICD code\b|\bPEG (?:3350|solution)\b/i.test(c);
    if(/\b(?:no(?! longer)|never|denies|without|not|doesn't|didn't)\b/i.test(c))context.push('Negative cue');
    if(/\b(?:may|might|consider|possibly|will|plan)\b/i.test(c))context.push('Possible or future');
    if(/\b(?:previously|previous|history|prior|formerly|used to)\b/i.test(c))context.push('Past or copied');
    if(/\b(?:mother|father|sister|brother|parent|family|caregiver)\b/i.test(c))context.push(/\b(?:reports?|reported|says|states)\b/i.test(c)?'Possible proxy reporter':'Check experiencer');
    if(/\b(?:loaner|borrowed|rental)\b/i.test(c))context.push('Temporary access');
    if(/^EEG$/i.test(h[0]))context.push('Test name only');
    if(hits.length>1)context.push('Multiple mentions');
    if(actions.length>1)context.push('Multiple actions');
    const location=c.match(/\b(?:home|school|clinic|hospital|classroom|work)\b/i)?.[0]||'Unspecified setting';
    const event=ambiguous?'Possible false positive':hits.length>1||actions.length>1?'Resolve scope':actions[0]?.[0]||'Mention only';
    out.push({text:h[0],start:h.index+offset,end:h.index+offset+h[0].length,event,context:context.join(' · ')||'No special cue detected',location,cue:actions.map(([,rx])=>c.match(rx)[0]).join(', ')||'None'})
   }
   offset+=c.length
  }
 }
 return out
}
function notes(){
 el('work').innerHTML=`<div class="box"><div class="row"><h2>Read the whole clause</h2>${btn('Notes & NLP guide','methods?g=Notes%20%26%20NLP')}</div>
 <p>Try a fictional note. The browser looks for device terms and nearby actions, splits contrasting clauses and flags context for review. Each row is a candidate. Every assertion still needs review.</p>
 <div class="controls"><label>Example <select id="sample" onchange="loadNote()">${options(D.notes.map(x=>x[0]),0)}</select></label><button class="textlink" onclick="loadNote()">Reset example</button></div>
 <label for="note">Synthetic text only · up to 1,200 characters</label><textarea id="note" spellcheck="false" maxlength="1200" autocomplete="off" oninput="inspectNote()"></textarea>
 <div id="noteout" aria-live="polite"></div>
 <details><summary>Inspect the browser patterns and limits</summary><p>These English teaching rules use JavaScript character positions with an exclusive end. They cannot resolve all cross-sentence references, abbreviations, clause boundaries, copied text or conflicting statements. Add an independent reference set to catch missed devices.</p>
 <pre>${attrs(lexicon.toString()+'\n'+triggers.map(([k,v])=>k+' '+v).join('\n'))}</pre></details></div>
 <div class="box"><h2>Carry the review into Registry Forge</h2><p>The separate Python tool reads Registry Forge’s <code>device_extractions.csv</code> and adds event, subject, setting, temporality, assertion, cue evidence and review reasons. It preserves the upstream rows. It does not change Registry Forge or its separate coded-record report.</p>
 <p>Use the supplied 57 synthetic matches from 45 note sections first. Run from the repository root. Choose a fresh output file for each run. The Python rules are more conservative than this browser demonstration.</p>
 <pre>python3 tools/enrich_forge.py examples/forge-candidates.csv forge-review.csv</pre>
 <div class="flex">${dl('tools/enrich_forge.py','Python tool')}${dl('examples/forge-candidates.csv','Synthetic matches')}${dl('tools/README.md','Instructions')}${link('Original device module','https://github.com/ALSTDI/RegistryForgeALS/blob/main/pipeline/device_extraction.py')}</div></div>`;
 loadNote()
}
function loadNote(){el('note').value=D.notes[Number(el('sample').value)][1];inspectNote()}
function inspectNote(){
 const s=el('note').value,rows=scan(s),sample=D.notes[Number(el('sample').value)];
 let start=0,marked='';for(const r of rows){marked+=attrs(s.slice(start,r.start))+'<mark>'+attrs(r.text)+'</mark>';start=r.end}
 el('noteout').innerHTML=`<div class="result">${marked+attrs(s.slice(start))||'Type a fictional sentence.'}</div>
 ${rows.length?`<div class="scroll" tabindex="0"><table aria-label="Device mentions"><thead><tr><th>Match and span</th><th>Candidate event</th><th>Action cue</th><th>Setting</th><th>Review context</th></tr></thead><tbody>${rows.map(r=>`<tr><td><strong>${attrs(r.text)}</strong><br>${r.start}–${r.end}</td><td>${r.event}</td><td>${attrs(r.cue)}</td><td>${attrs(r.location)}</td><td>${r.context}</td></tr>`).join('')}</tbody></table></div>`:'<p>No dictionary match. A device could still be present.</p>'}
 <div class="callout"><b>Review note.</b> ${s===sample[1]?sample[2]:'Check who used which item, the time, whether the event was negated and whether this is an accessory or a service.'}</div>`
}
let mapCase=0;
function mapping(i=0){
 mapCase=i;const path=['examples/fhir-r4-wheelchair.json','examples/fhir-r5-aac.json'][i];
 el('work').innerHTML=`<div class="box"><div class="row"><h2>Which date belongs in OMOP?</h2>${switcher(['R4 · Wheelchair','R5 · AAC'],i,'mapping')}</div>
 <p>${i?'A parent picks up a temporary speech device. A later report describes use at school, denies home use and says a permanent unit is pending.':'An adult trials one power chair and later receives a different one. The supply record and the prescription lack a direct order link.'} Select a fact to inspect the original resource and proposed transformation.</p>
 <div class="controls"><label>Source fact <select id="fact" onchange="inspectFact()">${options(D.mapping.filter(x=>x.case.startsWith(i?'R5':'R4')).map(x=>(x.evidence_date||'Undated')+' · '+x.evidence_stage),0)}</select></label></div>
 <div id="factView"></div>
 <div class="callout">These are illustrative base FHIR bundles and a mapping worksheet. The same device can yield several events. Preserve stage and provenance in a companion table. Confirm vocabulary, domain, release and local profile before use.</div>
 <div class="flex">${dl(path,'FHIR bundle')}${dl('examples/omop54-mapping.csv','OMOP worksheet')}${dl('examples/README.md','Walkthrough')}${btn('Read the standards','standards')}</div></div>`;inspectFact()
}
function inspectFact(){
 const item=D.mapping.filter(x=>x.case.startsWith(mapCase?'R5':'R4'))[Number(el('fact').value)];
 const bundle=JSON.parse(D.files[mapCase?'examples/fhir-r5-aac.json':'examples/fhir-r4-wheelchair.json']);
 const r=bundle.entry.find(e=>e.fullUrl.endsWith('/'+item.source_resource)).resource;
 el('factView').innerHTML=`<div class="split"><div>${tag('Source resource')}<h3>${item.source_resource}</h3><pre>${attrs(JSON.stringify(r,null,2))}</pre></div>
 <div>${tag('Candidate mapping · CDM 5.4')}<h3>${item.candidate_omop54_table||'Retain in study staging'}</h3><p>${item.candidate_date_field||'No positive exposure row proposed'}</p>
 <div class="callout"><b>${item.date_path||'No event date'} · ${item.evidence_date||'Unknown'}</b><br>${item.recorded_date_if_distinct?'Recorded on '+item.recorded_date_if_distinct+'<br>':''}${item.study_interpretation}</div>
 <h4>Keep this context</h4><p>${item.information_to_retain}</p></div></div>`
}

const vendor=[
 ['A1','D7','P01','2026-02-04','90','min','therapy','-05:00'],
 ['A1','D7','P01','2026-02-04','90','min','therapy','-05:00'],
 ['A2','D7','P02','2026-02-04','95','min','therapy','-05:00'],
 ['A3','D3','P03','2026-02-06','2','','therapy','-05:00'],
 ['A4','D5','P04','2026-02-07','0','min','sync','-05:00'],
 ['A5','D2','P05','2026-02-07','1560','min','therapy','-05:00'],
 ['A6','D8','P06','2026-02-08','10','min','therapy',''],
 ['A7','D9','P07','2026-02-08','140','min','therapy','-05:00']
];
const vendorCols=['Event','Unit','Person','Day','Value','Units','Type','UTC offset'];
function intake(){
 el('work').innerHTML=`<div class="box"><h2>Can we count daily therapy minutes?</h2>
 <p>A home ventilation supplier sent this fictional daily file. The agreement calls for one daily summary per assigned unit and person, with a stable event key, local date, offset, type and units. This exercise assumes a fixed 24-hour day. Check the rows before counting anyone as exposed.</p>
 <div class="scroll" tabindex="0"><table aria-label="Simulated vendor file"><thead><tr>${vendorCols.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${vendor.map(r=>'<tr>'+r.map(v=>'<td>'+(v||'Missing')+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
 <div class="flex"><button class="btn primary" onclick="audit()">Run quality checks</button><button class="btn" onclick="save('synthetic-vendor.csv',asCSV([vendorCols,...vendor]))">Download sample</button>${dl('examples/vendor-request.csv','Field request template')}</div><div id="audit" aria-live="polite"></div></div>`
}
function audit(){
 let checks=[],seen=new Set(),units=new Map();
 for(const [id,u,p,d,n,unit,kind,offset] of vendor){
  if(seen.has(id))checks.push([id,'Repeated event key','Identify the authoritative row and explain how retransmissions and corrections are marked.']);
  seen.add(id);
  const k=u+'/'+d;
  if(units.has(k)&&units.get(k)!==p)checks.push([u,'Two people on one unit-day','Provide assignment intervals and a correction or explanation for overlapping records.']);
  units.set(k,p);
  if(!unit)checks.push([id,'Unit of measure missing','Confirm hours or minutes and provide the data dictionary.']);
  if(kind!=='therapy')checks.push([id,'A sync event contains a zero','Separate connectivity indicators from actual therapy observations. Document the codes for confirmed nonuse.']);
  if(unit==='min'&&Number(n)>1440)checks.push([id,'Exceeds a 24-hour day','Check interval boundaries, cumulative counters, rounding and aggregation logic.']);
  if(!offset)checks.push([id,'UTC offset missing','Supply the time zone and daily boundary convention for this record.'])
 }
 el('audit').innerHTML=`<div class="callout"><b>${checks.length} findings.</b> Resolve the affected records before computing a use measure. A clean row does not prove the completeness of a day.</div>
 ${checks.map(([id,t,why],i)=>`<div class="listrow"><div><label class="choice"><input type="checkbox" id="v${i}" checked>${id} · ${t}</label><p>${why}</p></div></div>`).join('')}
 <div class="flex actions"><button class="btn" id="makeRequest">Draft follow-up from selected findings</button></div><div id="draft"></div>`;
 el('makeRequest').onclick=()=>{
  const items=checks.filter((_,i)=>el('v'+i).checked);
  if(!items.length){el('draft').innerHTML='<p>Select a finding first.</p>';return}
  const msg=['Synthetic training request','', 'Please clarify the following issues in the daily therapy export before we derive a use measure. The row references below are fictional.',...items.map(([id,t,why])=>'\n'+id+' · '+t+'. '+why),'\nPlease also include the extract coverage dates, expected population, assignment history, missing-day logic, firmware and export versions, and reconciled counts for any replacement file. Use an approved transfer channel.'].join('\n');
  el('draft').innerHTML=`<pre>${attrs(msg)}</pre><button class="btn" id="requestFile">Download draft</button> <span class="small">No message is sent.</span>`;
  el('requestFile').onclick=()=>save('synthetic-follow-up.txt',msg)
 }
 el('audit').onchange=()=>el('draft').replaceChildren()
}
function validation(){
 el('work').innerHTML=`<div class="box"><h2>How accurate is the phenotype?</h2>
 <p>Imagine that reviewers independently checked whether each person used an SGD at home in the past week. Enter synthetic counts from a fully reviewed, representative sample. Use person-level results and keep unresolved cases outside the reference labels.</p>
 <div class="scroll"><table aria-label="Confusion matrix"><tr><th>Algorithm</th><th>Review supports use</th><th>Review rules out use</th></tr>
 ${[['Flagged','tp','fp',32,8],['Unflagged','fn','tn',10,50]].map(([name,a,b,x,y])=>`<tr><th>${name}</th><td>${num(a,x,name+' with use')}</td><td>${num(b,y,name+' without use')}</td></tr>`).join('')}</table></div>
 <label>Unresolved cases ${num('unknown',7,'Unresolved cases')}</label><div id="metrics" aria-live="polite"></div>
 <p>These calculations assume representative review with an independent reference. A sample restricted to flagged records cannot estimate missed cases. Use sampling weights for disproportionate review and report uncertainty. Repeat by age, setting and site before generalizing.</p>
 <div class="flex">${btn('Validation guide','methods?id=methods-11')}${dl('examples/chart-review.csv','Review worksheet')}</div></div>`;calc()
}
function num(id,v,label){return `<input type="number" min="0" max="10000000" step="1" aria-label="${label}" style="width:100px" id="${id}" value="${v}" oninput="calc()">`}
function calc(){
 const a=['tp','fp','fn','tn','unknown'].map(k=>el(k).valueAsNumber);
 if(!a.every(n=>Number.isInteger(n)&&n>=0&&n<=1e7)){el('metrics').textContent='Use whole numbers from 0 to 10,000,000.';return}
 const [tp,fp,fn,tn,u]=a,n=tp+fp+fn+tn;
 const pc=(a,b)=>b?(a*100/b).toFixed(1)+'%':'Undefined';
 el('metrics').innerHTML=`<div class="tiles">${[['Precision / PPV',tp,tp+fp],['Sensitivity',tp,tp+fn],['Specificity',tn,tn+fp],['Negative predictive value',tn,tn+fn]].map(([t,x,y])=>`<div class="tile"><span>${t}</span><b style="font-size:1.5rem">${pc(x,y)}</b><span>${x} of ${y}</span></div>`).join('')}</div>
 <div class="callout">Reviewers resolved ${n} of ${n+u} cases (${pc(n,n+u)}). ${fn} positive cases were missed. ${fp} flagged cases lacked the target event. ${u} unresolved cases are excluded from the four estimates. ${fn+tn===0?'No unflagged records were reviewed. Do not interpret these values as estimates of population sensitivity or specificity.':''}</div>`
}
let qIndex=0,answers=[];
function quiz(){
 const i=qIndex,answered=answers[i]!==undefined;
 if(i===D.quiz.length){
  const score=answers.filter((v,k)=>D.quiz[k][3]===v).length;
  el('work').innerHTML=`<div class="box"><h2>${score} of ${D.quiz.length} correct</h2><p>Review the explanations below, then repeat the exercise as needed.</p>
  ${D.quiz.map(([k,q,a,r,why],j)=>`<details class="record"><summary><strong>${answers[j]===r?'Correct':'Review'} · ${q}</strong></summary><div class="article">Your answer was “${a[answers[j]]}”. <strong>${a[r]}.</strong> ${why}</div></details>`).join('')}
  <button class="btn primary" onclick="qIndex=0;answers=[];quiz()">Restart</button></div>`;return
 }
 const [k,q,a,r,why]=D.quiz[i];
 el('work').innerHTML=`<div class="box"><div class="row">${tag('Question '+(i+1)+' of '+D.quiz.length+' · '+k)}<button class="textlink" onclick="qIndex=0;answers=[];quiz()">Restart</button></div>
 <progress max="${D.quiz.length}" value="${i+(answered?1:0)}" aria-label="Quiz progress"></progress><h2>${q}</h2>
 ${a.map((v,j)=>`<button class="option ${answered?(j===r?'good':answers[i]===j?'bad':''):''}" onclick="answers[qIndex]=${j};quiz()" ${answered?'disabled':''}>${v}</button>`).join('')}
 ${answered?`<div class="callout" role="status"><strong>${answers[i]===r?'Correct.':'Review this one.'}</strong> ${why}</div><button class="btn primary" onclick="qIndex++;quiz()">${i===D.quiz.length-1?'See results':'Next question'} →</button>`:''}</div>`
}
const fileGroups=[
 ['Research worksheets',{'pilot-plan.md':'Four-week site feasibility plan','teaching.md':'60-minute lesson and answer key','source-inventory.csv':'Map available tables and custodians','vendor-request.csv':'Specify a requested vendor extract','phenotype-specification.csv':'Define a study phenotype','quality-review.csv':'Log data quality checks and decisions','chart-review.csv':'Record independent chart review','question-bank.csv':'17 draft participant questions','participant-questions.csv':'Design a questionnaire'}],
 ['FHIR and OMOP',{'fhir-r4-wheelchair.json':'Adult wheelchair bundle, R4','fhir-r5-aac.json':'Child AAC bundle, R5','omop54-mapping.csv':'13 candidate facts and mapping decisions','README.md':'Mapping walkthrough and answer key'}],
 ['Cohort exercise',{'events.csv':'Synthetic power chair events','tools/cohort.sql':'SQLite query','tools/cohort.py':'Python runner for the query'}],
 ['Registry Forge extension',{'tools/enrich_forge.py':'Enrich text candidates for review','forge-candidates.csv':'57 synthetic candidate rows','tools/README.md':'Input contract and instructions'}]
];
function downloads(){
 main.innerHTML=intro('Research toolkit','Downloads','Keep the guide offline or adapt a worksheet. All examples are synthetic. The participant questions are draft prompts and have not been validated as an instrument.')+`<div class="wrap lab"><div class="box">
 <h2>Field guide</h2><p>Download the full reference entries and source links in one JSON file. Open any section to export its filtered results as a CSV. The portable HTML includes the exercises, examples and templates.</p>
 <div class="flex"><button class="btn primary" onclick="save('device-guide.json',JSON.stringify(all,null,2))">Download guide data</button><button class="btn" id="offline">Save offline HTML</button>${btn('Find an entry','search')}${btn('Event crosswalk','crosswalk')}</div></div>
 ${fileGroups.map(([name,files])=>`<div class="box"><h2>${name}</h2>${Object.entries(files).map(([f,d])=>{
 const p=f.includes('/')?f:'examples/'+f;return `<div class="listrow"><div><strong>${d}</strong><p class="small">${p}</p></div>${dl(p,f.split('.').pop().toUpperCase())}</div>`}).join('')}</div>`).join('')}</div>`;
 el('offline').onclick=()=>{
 const doc=document.documentElement.cloneNode(true);
 for(const id of ['main','nav','notice'])doc.querySelector('#'+id).replaceChildren();
 save('Medical-Device-RWE.html','<!doctype html>\n'+doc.outerHTML)
 }
}
function about(){
 main.innerHTML=intro('BoyceLab','About this project','An independent research and teaching resource for informaticians, clinical teams, registry designers, analysts and educators.')+`<div class="wrap lab">
 <div class="box"><h2>Scope and review</h2>
 <p>This first edition is AI-assisted and awaits expert review. It uses US coding and regulatory examples alongside international standards and selected international resources. It includes assistive products, software and diagnostic technologies. Regulatory status depends on intended purpose and jurisdiction.</p>
 <p>Source links support the factual background. Extraction strategies, case definitions, fields to request and synthetic scenarios are teaching proposals. Code lists are illustrative. Verify applicable releases, licensing, payer rules and permissions with the relevant authority. The site does not represent an employer, vendor or regulator.</p>
 <p>The exercises run in the browser without analytics or uploads. Only search terms and filters can appear in the URL. Keep sensitive information out of this site and GitHub. Follow the linked providers’ access rules. External sources require an internet connection.</p>
 <p>To suggest a correction, include the entry title, proposed wording, version and authoritative public link in a repository issue. Include no individual records, screenshots of charts or serial numbers.</p>
 ${link('BoyceLab repository','https://github.com/BoyceLab/Medical-Device-RWE')}</div>
 <div class="box"><h2>Glossary</h2>
 ${Object.entries({'AAC':'Augmentative and alternative communication. Includes aided and unaided approaches.','CDM':'Common data model. A shared structure for representing observations.','CDA / C-CDA':'Clinical Document Architecture and its consolidated US document templates.','CPT / HCPCS':'Current Procedural Terminology and the Healthcare Common Procedure Coding System. US services and supplies may appear on separate lines.','DMEPOS':'Durable medical equipment, prosthetics, orthotics and supplies.','EHR / EHI':'Electronic health record and electronic health information. A particular extract may contain only some of the available information.','ETL':'Extract, transform and load. Document how each source event becomes an analytic record.','FHIR':'Fast Healthcare Interoperability Resources, an HL7 standard. R4 and R5 use different resources and fields.','NLP':'Natural language processing. This guide focuses on evidence extraction and validation in clinical text.','OMOP':'Observational Medical Outcomes Partnership. OHDSI maintains the OMOP Common Data Model.','PT / OT / SLP':'Physical therapy, occupational therapy and speech-language pathology.','RWD / RWE':'Real-world data are routinely collected observations. Real-world evidence comes from analyses designed to answer a specific question with those observations.','SGD':'Speech-generating device. One possible modality within AAC.','UDI / DI / PI':'Unique device identifier, device identifier and production identifier. Model-level identity differs from unit-level identity.'}).map(([k,v])=>`<div class="listrow"><div><b>${k}</b><p>${v}</p></div></div>`).join('')}</div></div>`
}
function render(){
 const [route,query]=location.hash.slice(1).split('?'),[key,sub]=route.split('/');
 const k=Object.hasOwn(titles,key)?key:'home';
 closeMenu();window.scrollTo(0,0);
 document.title=titles[k]+' | Medical Device RWE · BoyceLab';
 el('nav').innerHTML=['home',...keys,'training'].map(n=>`<a href="#${n}" ${k===n?'aria-current="page"':''}>${titles[n]}</a>`).join('');
 if(k==='home')home();else if(k==='crosswalk')eventGuide();else if(k==='training')training(Object.hasOwn(labs,sub)?sub:'cohort');
 else if(k==='about')about();else if(k==='downloads')downloads();else catalog(k,new URLSearchParams(query));
}
window.addEventListener('hashchange',render);render();


function eventGuide(){
 const cols=['Milestone','Look for','Possible source','Date to keep','Supports','Still unproven'];
 main.innerHTML=intro('Event crosswalk','What does this record establish?','Choose the event you need to measure. A person can skip steps, repeat them, use a borrowed unit or have conflicting records. These examples are research definitions to test locally.')+`<div class="wrap lab">
 <div class="box"><div class="row"><label>Event <select id="stage" onchange="showStage()">${options(D.crosswalk.map(row=>row[0]),1)}</select></label>
 <button class="btn sm" id="crosscsv">Export crosswalk</button></div><div id="stageView" aria-live="polite"></div></div>
 <div class="box"><h2>Compare events</h2><p>Select a milestone to inspect the evidence and open the associated guide entry.</p>
 <div class="scroll" tabindex="0"><table aria-label="Device event evidence"><thead><tr><th>Event</th><th>What it supports</th><th>What remains unresolved</th></tr></thead><tbody>${D.crosswalk.map((r,i)=>`<tr><td><button onclick="el('stage').value=${i};showStage();el('stage').scrollIntoView({block:'center'});el('stage').focus({preventScroll:true})">${r[0]}</button></td><td>${r[4]}</td><td>${r[5]}</td></tr>`).join('')}</tbody></table></div></div></div>`;
 el('crosscsv').onclick=()=>save('event-crosswalk.csv',asCSV([cols,...D.crosswalk.map(row=>row.slice(0,6))]));showStage()
}
function showStage(){
 const [name,evidence,source,date,support,gap,id]=D.crosswalk[Number(el('stage').value)];
 el('stageView').innerHTML=`<div class="callout"><h3>${name}</h3><strong>${evidence}</strong><br>Look in ${source}.<br>Retain the relevant date or interval • ${date}.</div><div class="split"><div><h4>Supported finding</h4><p>${support}</p></div><div><h4>Still unresolved</h4><p>${gap}</p></div></div><div class="flex actions">${btn('Read the related entry',id.split('-')[0]+'?id='+id)}${btn('Try the cohort lab','training/cohort')}</div>`
}
