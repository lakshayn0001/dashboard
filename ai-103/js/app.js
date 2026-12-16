(function () {
  const COURSE = window.AI103_COURSE;
  const FIELD = window.AI103_FIELD_COURSE;
  const DIAGRAMS = window.AI103_DIAGRAMS;
  const REHEARSAL = window.AI103_REHEARSAL_LAB;
  const AUDIO = window.AI103_AUDIO;
  const STORAGE_KEY = "ai103_course_state_v1";

  /* ============================================================
     Single Unified Curriculum Map (Core M1–M15 + Field M01–M14)
     ============================================================ */
  const UNIFIED_FIELD_MAP = {
    1:  { animId: "anim-auth-vnet",     fieldMods: ["m02"],        fieldSvgs: [{ src: "diagrams/m02.svg", label: "Foundry Provisioning & Release Boundary" }, { src: "diagrams/stage-1.svg", label: "Domain 1 Architecture Overview" }] },
    2:  { animId: "anim-router-ptu",    fieldMods: ["m01"],        fieldSvgs: [{ src: "diagrams/m01.svg", label: "Models, Knowledge & Tools Boundary" }] },
    3:  { animId: "anim-prompt-shield", fieldMods: ["m03"],        fieldSvgs: [{ src: "diagrams/m03.svg", label: "Production Operations, Quota & Telemetry" }] },
    4:  { animId: "anim-prompt-shield", fieldMods: ["m04"],        fieldSvgs: [{ src: "diagrams/m04.svg", label: "Responsible AI & Human Oversight Gates" }] },
    5:  { animId: "anim-rag-acl",       fieldMods: ["m07"],        fieldSvgs: [{ src: "diagrams/m07.svg", label: "Tuning, Tracing & Fallback Orchestration" }] },
    6:  { animId: "anim-rag-acl",       fieldMods: ["m05"],        fieldSvgs: [{ src: "diagrams/m05.svg", label: "Grounded RAG & Scoped Evidence" }, { src: "diagrams/stage-2.svg", label: "Domain 2 Generative & Agentic Flow" }] },
    7:  { animId: "anim-mcp-hitl",      fieldMods: ["m06"],        fieldSvgs: [{ src: "diagrams/m06.svg", label: "Bounded Agent Authority & Idempotency" }] },
    8:  { animId: "anim-multi-agent",   fieldMods: [],             fieldSvgs: [] },
    9:  { animId: "anim-vision-mask",   fieldMods: ["m09", "m10"], fieldSvgs: [{ src: "diagrams/m09.svg", label: "Inspect Images & Video Evidence" }, { src: "diagrams/m10.svg", label: "Visual Moderation & Publication Governance" }, { src: "diagrams/stage-3.svg", label: "Domain 3 Vision Pipeline" }] },
    10: { animId: "anim-vision-mask",   fieldMods: ["m08"],        fieldSvgs: [{ src: "diagrams/m08.svg", label: "Generative Vision, Masks & Video Budgets" }] },
    11: { animId: "anim-nlp-pii",       fieldMods: ["m11"],        fieldSvgs: [{ src: "diagrams/m11.svg", label: "NLP, PII Redaction & Translation Boundaries" }, { src: "diagrams/stage-4.svg", label: "Domain 4 Language & Speech Overview" }] },
    12: { animId: "anim-voice-bargein", fieldMods: ["m12"],        fieldSvgs: [{ src: "diagrams/m12.svg", label: "Interruptible Voice Live & Revision State" }] },
    13: { animId: "anim-extract-verify",fieldMods: ["m14"],        fieldSvgs: [{ src: "diagrams/m14.svg", label: "Invoice Field Verification & Source Provenance" }] },
    14: { animId: "anim-extract-verify",fieldMods: ["m13"],        fieldSvgs: [{ src: "diagrams/m13.svg", label: "Search Enrichment & Skillset Projections" }, { src: "diagrams/stage-5.svg", label: "Domain 5 Extraction Pipeline" }] },
    15: { animId: "anim-capstone-e2e",  fieldMods: [],             fieldSvgs: [{ src: "diagrams/roadmap.svg", label: "AI-103 Five-Domain Coverage Map" }] }
  };

  const FIELD_MOD_TO_UNIFIED = {
    m01: 2, m02: 1, m03: 3, m04: 4,
    m05: 6, m06: 7, m07: 5,
    m08: 10, m09: 9, m10: 9,
    m11: 11, m12: 12,
    m13: 14, m14: 13
  };


  const fieldModLookup = new Map();
  if (FIELD?.stages) {
    FIELD.stages.forEach(st => st.modules.forEach(fm => fieldModLookup.set(fm.id, { mod: fm, stage: st })));
  }

  function getUnifiedFieldBundle(modId) {
    const spec = UNIFIED_FIELD_MAP[modId] || { animId: "anim-capstone-e2e", fieldMods: [], fieldSvgs: [] };
    const modules = spec.fieldMods.map(id => fieldModLookup.get(id)).filter(Boolean);
    const skills = modules.flatMap(entry => entry.mod.skills.map(sk => ({ ...sk, fieldCode: entry.mod.code })));
    const cases = modules.map(entry => entry.mod);
    return { animId: spec.animId || "anim-capstone-e2e", skills, cases, fieldSvgs: spec.fieldSvgs };
  }


  const {icon,links,domains,reference,essentials} = window.AI103_STUDY;
  const $ = id => document.getElementById(id);
  const main = $('main-content');
  const fieldModules=FIELD.stages.flatMap(s=>s.modules);
  const allTasks=FIELD.stages.flatMap(s=>[...s.modules.flatMap(m=>[...m.skills,m.lab,m.case]),s.checkpoint]);
  const domainList=COURSE.domainMap.filter(d=>d.id.startsWith("domain-"));
  const library=window.createCourseLibrary({course:COURSE,icon,escapeHtml,notify});
  const pageLabels={library:"Videos & resources",overview:"Overview",foundations:"Foundations",system:"System design",glossary:"Glossary",cards:"Flashcards",plan:"Study plan",progress:"Course progress",lab:"Practice lab",diagrams:"Diagram library",matrix:"Decision matrix",exam:"Practice exam",resources:"Reference",module:"Modules"};
  const tools=[
    ['overview','home'],['foundations','guide'],['system','network'],['plan','plan'],['library','video'],['lab','lab'],['diagrams','network'],['matrix','grid'],['glossary','book'],['cards','quiz'],['exam','quiz'],['resources','book']
  ];
  const byModule=id=>COURSE.modules.find(m=>m.id===id);
  const stageRoute=i=>'check-'+i;
  const moduleRoute=(id,tab='all')=>'module/'+id+(tab==='all'?'':'/'+tab);
  const caseTotal=COURSE.modules.length+fieldModules.length;
  const done=id=>state.fieldDone.includes(id);
  const num=n=>String(n).padStart(2,'0');
  const external=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ${icon('external',15)}</a>`;
  const mobile=window.matchMedia('(max-width:860px)');
  let currentView="overview",currentModuleId=1,currentModTab='all',toastHandle;
  let warning=false;
  const state=loadState();

  function loadState(){
    let s={};
    try {s=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')||{}} catch {warning=true}
    const validSet=(input,ids)=>[...new Set(Array.isArray(input)?input.filter(id=>ids.has(id)):[])];
    const keep=(obj,test)=>Object.fromEntries(Object.entries(obj||{}).filter(([k,v])=>v && test(k,v)));
    return {
      theme:s.theme==='dark'?'dark':'light',focusMode:!!s.focusMode,
      completedModules:validSet(s.completedModules,new Set(COURSE.modules.map(m=>m.id))),
      fieldDone:validSet(s.fieldDone,new Set(allTasks.map(t=>t.id))),
      quizResults:keep(s.quizResults,(k,v)=>byModule(Number(k)) && Array.isArray(v.selected)),
      fieldQuizResults:keep(s.fieldQuizResults,(k,v)=>fieldModLookup.has(k)&&typeof v.selected==='string'),
      roadmapWeeks:s.roadmapWeeks||{},last:s.last||'',exam:s.exam||null,history:Array.isArray(s.history)?s.history.slice(-10):[]
    };
  }
  function saveState(){
    try {localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
    catch {if(!warning){notify("Progress is temporary. Export a copy before closing."); warning=true;}}
  }
  function notify(message){
    const el=$('message');el.textContent=message;el.hidden=false;
    clearTimeout(toastHandle);toastHandle=setTimeout(()=>el.hidden=true,4200);
  }
  function applyTheme(){
    const dark=state.theme==='dark';
    document.documentElement.dataset.theme=state.theme;
    $('theme-toggle').innerHTML=icon(dark?'sun':'moon');
    $('theme-toggle').title='Switch to '+(dark?'light':'dark')+' mode';
    $('theme-toggle').setAttribute('aria-label',$('theme-toggle').title);
  }
  function drawer(open,restore=false){
    const rail=$('sidebar'),button=$('sidebar-toggle');
    open=mobile.matches && open;
    document.body.classList.toggle('study-focus',state.focusMode&&!mobile.matches);
    $('focus-toggle').setAttribute('aria-pressed',String(state.focusMode));
    $('focus-toggle').classList.toggle('active',state.focusMode);
    rail.classList.toggle('open',open);
    rail.inert=mobile.matches?!open:state.focusMode;
    document.querySelector('.main-column').inert=open;
    $('sidebar-backdrop').classList.toggle('hidden',!open);
    button.setAttribute('aria-expanded',String(open));
    if(open)$('sidebar-close-btn').focus();
    else if(restore&&mobile.matches)button.focus();
  }
  function toggleFocusMode(){
    if(mobile.matches)return;
    state.focusMode=!state.focusMode;drawer(false);saveState();
  }
  function updateReadingProgress(){
    const range=main.scrollHeight-main.clientHeight;
    $('reading-progress-fill').style.width=(range>0?100*main.scrollTop/range:0)+'%';
  }
  function init(){
    applyTheme();
    $('sidebar-toggle').innerHTML=icon('menu',21);
    $('open-search-btn').insertAdjacentHTML('afterbegin',icon('search',17));
    $('focus-toggle').insertAdjacentHTML('afterbegin',icon('panel',17));
    $('export-progress').insertAdjacentHTML('afterbegin',icon('download',16));
    $('theme-toggle').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';applyTheme();saveState()};
    $('focus-toggle').onclick=toggleFocusMode;
    $('sidebar-toggle').onclick=()=>drawer(true);
    $('sidebar-close-btn').onclick=$('sidebar-backdrop').onclick=()=>drawer(false,true);
    $('export-progress').onclick=exportProgress;
    mobile.addEventListener('change',()=>drawer(false));
    main.addEventListener('scroll',updateReadingProgress,{passive:true});
    main.addEventListener('load',updateReadingProgress,true);
    main.addEventListener('toggle',updateReadingProgress,true);
    window.addEventListener('resize',updateReadingProgress);
    const modal=$('search-modal'),input=$('search-modal-input');
    const openSearch=()=>{drawer(false);input.value='';renderSearchResults('');modal.showModal();input.focus()};
    $('open-search-btn').onclick=openSearch;
    $('close-search-btn').onclick=()=>modal.close();
    input.oninput=()=>renderSearchResults(input.value);
    modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()};
    document.addEventListener('keydown',e=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!modal.open)openSearch();}
      if((e.metaKey||e.ctrlKey)&&e.key==='\\'&&!modal.open){e.preventDefault();toggleFocusMode();}
      if(e.key==='Escape'&&!modal.open&&mobile.matches)drawer(false,true);
      if(modal.open){
        if(e.key==='Enter'&&e.target===input){e.preventDefault();modal.querySelector('.search-hit')?.click();}
        if(['ArrowDown','ArrowUp'].includes(e.key)){
          const list=[input,...modal.querySelectorAll('.search-hit')],i=list.indexOf(e.target);
          e.preventDefault();list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
        }
      }
    });
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#"]');
      if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      if(a.hash==='#main-content'){e.preventDefault();main.focus();return;}
      if(a.hash===location.hash){e.preventDefault();route();}
    });
    window.addEventListener('hashchange',route);
    // Reconcile edits from another open course tab before it becomes stale.
    window.addEventListener('storage',event=>{
      if(event.key!==STORAGE_KEY||!event.newValue)return;
      const previousExam=JSON.stringify(state.exam);
      Object.assign(state,loadState());
      applyTheme();renderSidebar();updateProgressUI();
      if(!mobile.matches)drawer(false);
      if(currentView==='progress')renderProgress();
      if(currentView==='overview')renderOverviewView(main);
      if(currentView==='exam'&&previousExam!==JSON.stringify(state.exam))renderExamSimulatorView(main);
      if(currentView==='module'||currentView==='plan'){
        main.querySelectorAll('[data-task]').forEach(input=>input.checked=done(input.dataset.task));
        const toggle=$('toggle-mod-complete');
        if(toggle){
          const yes=state.completedModules.includes(currentModuleId);
          toggle.textContent=yes?'✓ Module complete':'Mark module complete';
          toggle.classList.toggle('active',yes);toggle.setAttribute('aria-pressed',String(yes));
        }
      }
    });
    window.addEventListener('pageshow',()=>tickExam());
    document.addEventListener('visibilitychange',()=>tickExam());
    initExam();
    route();
    if(warning)notify('Storage unavailable. Export your progress before closing.');
  }
  function navigateToModule(id,tab){go(moduleRoute(id,tab))}
  function switchView(view){go(view)}
  function go(dest){if(location.hash==='#'+dest)route();else location.hash=dest}
  function moduleTarget(key){
    const field=key.startsWith('skill-')?'m'+key.split('-')[1]:key.replace(/-(lab|case)$/,'');
    const id=FIELD_MOD_TO_UNIFIED[field];
    if(!Number.isInteger(id))return null;
    const tab=key.endsWith('-case')?'quiz':key.endsWith('-lab')?'lab':'skills';
    return {id,tab,key};
  }
  function route(){
    window.AI103_VIDEO.close();
    DIAGRAMS.stopAnimations?.();
    drawer(false);
    const path=location.hash.slice(1)||'overview';
    const [mode,part,option]=path.split('/');
    let target=moduleTarget(mode),view=mode;
    if(target)view='module';
    else if(Object.hasOwn(FIELD.topSections,mode)||/^(stage|check)-[1-5]$/.test(mode))view='plan';
    if(!Object.hasOwn(pageLabels,view))view='overview';
    currentView=view;
    const lessonId=target?.id||Number(part);
    if(view==='module'){
      currentModuleId=byModule(lessonId)?lessonId:1;
      currentModTab=target?.tab||option||'all';
      state.last=moduleRoute(currentModuleId);
      saveState();
    }
    AUDIO?.stopIfModuleChanged(view,view==='module'?currentModuleId:null);
    main.dataset.view=view;
    renderSidebar();updateProgressUI();
    let title=view==='module'?'Module '+currentModuleId+' · '+byModule(currentModuleId).shortTitle:pageLabels[view];
    document.title=title+' · AI-103';
    $('topbar-breadcrumb').innerHTML=`<a href="#overview" class="bc-root">AI-103</a>${icon('right',14)}<span class="bc-current">${escapeHtml(title)}</span>`;
    switch(view){
      case 'module':renderModuleView(main);break;
      case 'foundations':window.AI103_TEACH.renderFoundations(main,part);break;
      case 'system':window.AI103_TEACH.renderSystem(main,part);break;
      case 'glossary':window.AI103_TEACH.renderGlossary(main);break;
      case 'cards':window.AI103_TEACH.renderCards(main);break;
      case 'plan':renderPlan(mode==='plan'?'syllabus':mode);break;
      case 'resources':renderResources();break;
      case 'library':library.render(main,part,option);break;
      case 'progress':renderProgress();break;
      case 'lab':REHEARSAL.render(main,/^[1-5]$/.test(part)?Number(part):'all');break;
      case 'diagrams':renderDiagramLabView(main,part,option);break;
      case 'matrix':renderMatrixView(main,Number(part));break;
      case 'exam':renderExamSimulatorView(main);break;
      default:renderOverviewView(main);
    }
    main.scrollTop=0;main.focus({preventScroll:true});
    if(target){
      const dest=$('usk-'+target.key)||$('task-'+target.key);
      if(dest){if(dest.tagName==='DETAILS')dest.open=true;dest.scrollIntoView({block:'start'});dest.querySelector('summary,button,input')?.focus({preventScroll:true})}
    }
    updateReadingProgress();
    const rail=document.querySelector('.rail-scroll');
    const active=rail.querySelector('[aria-current=page]');
    if(!mobile.matches&&active){
      const box=active.getBoundingClientRect(),frame=rail.getBoundingClientRect();
      if(box.top<frame.top||box.bottom>frame.bottom)rail.scrollTop+=box.top-frame.top-60;
    }
  }
  function getUnifiedCaseStats(){
    return {solved:[...Object.values(state.quizResults),...Object.values(state.fieldQuizResults)].filter(r=>r.correct).length,total:caseTotal};
  }
  function renderSidebar(){
    const counts={library:library.count,lab:30,diagrams:DIAGRAMS.animatedCatalog.length+DIAGRAMS.catalog.length+DIAGRAMS.fieldSvgs.length,exam:caseTotal};
    $('tools-nav').innerHTML=tools.map(([key,glyph],i)=>`
      ${i===0||key==='lab'?`<div class="rail-label">${key==='lab'?'Practice & reference':'Learn'}</div>`:''}
      <a href="#${key}" class="rail-link" ${currentView===key?'aria-current="page"':''}>${icon(glyph)}${pageLabels[key]}${counts[key]?`<small>${counts[key]}</small>`:''}</a>`).join('');
    const short=['Architecture & security','Models & capacity','Observability & evaluation','Responsible AI','Generative applications','Retrieval & grounding','Agents & tools','Agent orchestration','Visual understanding','Image & video generation','Language & translation','Speech interactions','Document analysis','Indexing & enrichment','Integrated capstone'];
    $('sidebar-nav-tree').innerHTML=`<div class="rail-label">Modules <span>${COURSE.modules.length}</span></div>`+COURSE.modules.map(m=>{
      const active=currentView==='module'&&m.id===currentModuleId;
      return `<a href="#module/${m.id}" class="lesson-link" title="${escapeHtml(m.shortTitle)}" ${active?'aria-current="page"':''}><span>${num(m.id)}</span>${short[m.id-1]}${state.completedModules.includes(m.id)?icon('check',15):''}</a>`;
    }).join('');
  }
  function updateProgressUI(){
    const taskCount=state.fieldDone.length,mods=state.completedModules.length;
    const corePassed=Object.values(state.quizResults).filter(x=>x.correct).length;
    const total=allTasks.length+COURSE.modules.length*2;
    const pct=Math.round((taskCount+mods+corePassed)/total*100);
    $('sidebar-progress-pct').textContent=pct+'%';
    $('progress-link').setAttribute('aria-current',currentView==='progress'?'page':'false');
    $('sidebar-progress-fill').style.width=pct+'%';
    $('sidebar-modules-done').textContent=mods+'/'+COURSE.modules.length+' modules';
    $('sidebar-quizzes-done').textContent=getUnifiedCaseStats().solved+'/'+caseTotal+' correct';
    document.querySelector('.sidebar-progress-box').title=`${taskCount}/${allTasks.length} field tasks, ${mods}/15 completed modules and ${corePassed}/15 core cases correct. Each task counts once.`;
  }
  function fieldCheck(task,label){
    return `<label class="field-check"><input type="checkbox" data-task="${task.id}" ${done(task.id)?'checked':''}>${label}</label>`;
  }
  main.addEventListener('change',e=>{
    const t=e.target.dataset.task;
    if(!t||!allTasks.some(item=>item.id===t))return;
    state.fieldDone=state.fieldDone.filter(id=>id!==t);
    if(e.target.checked)state.fieldDone.push(t);
    saveState();updateProgressUI();
  });

  // Use the same task definitions for the tracker and sidebar percentage.
  function progressGroups(){
    return COURSE.domainMap.map((domain,i)=>{
      const items=[];
      for(const id of domain.moduleIds){
        const m=byModule(id);
        items.push({title:num(id)+' · '+m.shortTitle,kind:'Module',href:moduleRoute(id),complete:state.completedModules.includes(id)});
        for(const f of getUnifiedFieldBundle(id).cases){
          for(const t of [...f.skills,f.lab,f.case]){
            items.push({title:t.title,kind:t===f.lab?'Lab':t===f.case?'Field review':'Skill',href:t.id,complete:done(t.id)});
          }
        }
        items.push({title:'Module '+id+' · '+m.scenario.enterprise,kind:'Core case',href:moduleRoute(id,'quiz'),complete:!!state.quizResults[id]?.correct});
      }
      const check=FIELD.stages[i]?.checkpoint;
      if(check)items.push({title:check.title,kind:'Checkpoint',href:check.id,complete:done(check.id)});
      return {domain,items,completed:items.filter(item=>item.complete).length};
    });
  }
  function renderProgress(){
    const groups=progressGroups();
    const tasks=groups.flatMap(g=>g.items);
    const remaining=tasks.filter(x=>!x.complete);
    main.innerHTML=`<div class="content-container study-page tracker">
      <div class="hero-eyebrow">Personal study record</div>
      <h1>Course progress</h1>
      <section class="section-card">
        <div class="section-header">
          <h2>${tasks.length-remaining.length} of ${tasks.length} complete</h2>
          <button class="secondary-btn" id="download-record">${icon('download',16)} Export Markdown</button>
        </div>
        <p>Check off each skill, lab and checkpoint in its lesson. Mark a module complete when you can explain the design. Answer its core case correctly and review each field case. Practice exams have a <a href="#exam">separate score</a>.</p>
        <div class="case-buttons"><a class="primary-btn" href="#${remaining[0]?.href||'review'}">${remaining.length?'Next unfinished task':'Final review'} →</a>
          <label class="field-check"><input type="checkbox" id="show-remaining">Show unfinished only</label>
        </div>
      </section>
      <div id="group-list"></div>
      <p class="study-notice">Your progress stays in this browser. Export it before switching devices or clearing site data. The <a href="Progress.md" download>blank field checklist</a> only covers the 97 tasks from the field guide.</p></div>`;
    $('download-record').onclick=exportProgress;
    const list=$('group-list'),filter=$('show-remaining');
    function draw(openGroups){
      list.innerHTML=groups.map(({domain,items,completed})=>{
        const visible=items.filter(task=>!filter.checked||!task.complete);
        if(!visible.length)return '';
        return `<details class="section-card track-group" id="group-${domain.id}" ${openGroups.includes(domain.id)?'open':''}><summary>
          <strong>${escapeHtml(domain.domain)}</strong><span>${completed} / ${items.length}</span></summary>
          <div class="progress-track"><div class="progress-fill" style="width:${100*completed/items.length}%"></div></div>
          ${visible.map(t=>`<a class="track-item" href="#${t.href}">
            <span class="track-check ${t.complete?'complete':''}" aria-label="${t.complete?'Completed':'Pending'}">${t.complete?icon('check',14):''}</span>
            <span><small>${t.kind}</small>${escapeHtml(t.title)}</span>${icon('right',16)}</a>`).join('')}</details>`;
      }).join('')||'<p>All course tasks are complete. Review your missed practice questions.</p>';
    }
    filter.onchange=()=>draw(groups.map(g=>g.domain.id));
    draw([groups.find(g=>g.completed<g.items.length)?.domain.id]);
  }

  function fastPlan(){
    return `<details class="section-card secondary-panel"><summary>Alternative schedule · Six weeks by web module</summary>
      <p>Choose this sequence to work through the website in order. Use the stage labs for an offline demonstration, or collect sanitized evidence from a disposable Azure sandbox. Allow extra time for provisioning and cleanup.</p>
      ${renderCourseTable({headers:['Week','Web modules','Milestone','Evidence'],rows:COURSE.roadmap.map((r,i)=>[r.week,r.moduleIds.map(n=>'[Module '+n+'](#module/'+n+')').join(' · '),r.milestone,r.verification])})}
      <a href="#progress">View your checklist →</a></details>`;
  }

  function sdkGuide(){
    return `<details class="section-card secondary-panel"><summary>Python SDK quick reference</summary>
      <p>Start with the <a href="labs/requirements-core.txt" download>smoke test requirements</a>. Install only the extra SDKs used by your chosen example in a disposable environment. Check for preview APIs, lock the resolved versions and run <code>python -m pip check</code>.</p>
      ${renderCourseTable({headers:['Package or family','Coverage','What it does'],rows:COURSE.envSetup.packages.map(pkg=>[pkg.name,pkg.domain,pkg.role])})}
      <p>For the agent workflow and the Semantic Kernel plugin comparison, see <a href="#skill-06-4">specialist orchestration</a>. Keep experimental dependencies separate from the baseline smoke test.</p></details>`;
  }


  function exportProgress(){
    const rows=['# AI-103 · Study record','',new Date().toISOString().slice(0,10),'','## Modules and core cases',''];
    for(const m of COURSE.modules){
      const attempt=state.quizResults[m.id];
      rows.push(`- [${state.completedModules.includes(m.id)?'x':' '}] Module ${m.id} · ${m.shortTitle}`,
        `- [${attempt?.correct?'x':' '}] Core case · ${attempt?attempt.selected.join(', ')+' · '+(attempt.correct?'correct':'review'):'unanswered'}`);
    }
    for(const st of FIELD.stages){
      rows.push('',`## ${st.title}`,'');
      for(const f of st.modules){
        rows.push(`### ${f.title} (course module ${FIELD_MOD_TO_UNIFIED[f.id]})`,'');
        for(const t of [...f.skills,f.lab,f.case]){
          const res=t===f.case?state.fieldQuizResults[f.id]:null;
          rows.push(`- [${done(t.id)?'x':' '}] ${t.title}${res?' · '+res.selected+(res.correct?' correct':' review'):''}`);
        }
        rows.push('');
      }
      rows.push(`- [${done(st.checkpoint.id)?'x':' '}] ${st.checkpoint.title}`);
    }
    rows.push('','## Practice history','',...state.history.map(h=>`- ${h.date} · ${h.filter} · ${h.ok}/${h.total}`));
    const url=URL.createObjectURL(new Blob([rows.join('\n')+'\n'],{type:'text/markdown;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='AI-103-progress.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }

  function renderOverviewView(main){
    const next=COURSE.modules.find(m=>!state.completedModules.includes(m.id));
    const last=byModule(Number(String(state.last).split('/')[1]));
    const resume=last&&!state.completedModules.includes(last.id)?last:next;
    const history=state.history.at(-1);
    main.innerHTML=`<div class="content-container dashboard">
      <section class="course-banner">
        <div class="hero-copy">
          <span class="kicker"><i></i> Microsoft Foundry · AI-103</span>
          <h1>Developing AI Apps<br>&amp; Agents on Azure</h1>
          <div class="course-facts"><span>${icon('time')}60 study hours</span><span>${icon('book')}15 modules</span><span>${icon('layers')}64 skills</span></div>
          <div class="hero-actions">
            <a id="ov-start-m1" href="#${resume?moduleRoute(resume.id):'review'}">${!resume?'Final review':state.last||state.completedModules.length?'Resume module '+resume.id:'Start learning'} ${icon('arrow')}</a>
            <a href="#foundations">Start from zero</a>
            <a href="#syllabus">View study plan</a>
          </div>
        </div>
      </section>
      <div class="overview-grid">
        <section class="path-panel">
          <div class="panel-head"><h2>Learning path</h2><span>5 exam domains</span></div>
          <div class="path-list">
          ${domainList.map((d,i)=>{
            const [label,glyph,hrs]=domains[i],finished=d.moduleIds.filter(id=>state.completedModules.includes(id)).length;
            const skills=FIELD.stages[i].modules.flatMap(m=>m.skills);
            return `<details class="domain-row" style="--tone:var(--domain-${i+1})">
              <summary><span class="path-icon">${icon(glyph,22)}</span><span class="path-text"><strong>${label}</strong><small>Modules ${d.moduleIds[0]}–${d.moduleIds.at(-1)} · ${hrs} h · ${skills.length} skills</small></span>
                <span class="path-weight">${d.weight}</span>${icon('right')}</summary>
              <div class="path-expanded"><p>${domains[i][3]} · ${finished}/${d.moduleIds.length} modules complete</p>
                ${d.moduleIds.map(id=>`<a href="#module/${id}">${num(id)} &nbsp;${escapeHtml(byModule(id).shortTitle)} ${icon(state.completedModules.includes(id)?'check':'right',15)}</a>`).join('')}
                <a href="#stage-${i+1}">All objectives and labs ${icon('right',15)}</a>
                <a href="#check-${i+1}">Stage ${i+1} checkpoint ${icon(done(stageRoute(i+1))?'check':'right',15)}</a>
              </div>
            </details>`
          }).join('')}
          <a class="capstone-link" href="#module/15">${icon('layers',20)}<span><strong>Integrated capstone</strong><small>Module 15 · Apply all five domains</small></span>${icon('arrow')}</a>
          </div>
        </section>
        <div class="dash-side">
          <section class="exam-summary">
            <div class="panel-head"><h2>Exam at a glance</h2>${icon('quiz',20)}</div>
            <dl><div><dt>Exam code</dt><dd>AI-103</dd></div><div><dt>Exam time</dt><dd>100 min</dd></div><div><dt>Passing score</dt><dd>700 <span>scaled</span></dd></div><div><dt>Primary language</dt><dd>Python</dd></div></dl>
            ${external(links.guide,'Microsoft study guide')}
          </section>
          <section class="quick-start"><h2>Study shortcuts</h2>
            <a href="#foundations">${icon('guide')}Foundations for new learners ${icon('right',16)}</a>
            <a href="#system">${icon('network')}Meridian system design ${icon('right',16)}</a>
            <a href="#glossary">${icon('book')}Glossary ${icon('right',16)}</a>
            <a href="#cards">${icon('quiz')}Revision flashcards ${icon('right',16)}</a>
            <a href="#library">${icon('video')}Videos &amp; GitHub samples ${icon('right',16)}</a>
            <a href="#setup">${icon('code')}Python &amp; Azure setup ${icon('right',16)}</a>
            <a href="#diagrams">${icon('network')}Architecture walkthroughs ${icon('right',16)}</a>
            <a href="#lab">${icon('lab')}Offline lab ${icon('right',16)}</a>
            <a href="#exam">${icon('quiz')}${state.exam?(state.exam.submitted?'Review practice results':'Resume practice exam'):'Practice exam'} ${icon('right',16)}</a>
          </section>
        </div>
      </div>
      ${history?`<p class="study-notice">Last practice · ${escapeHtml(history.date)} · ${history.ok}/${history.total} correct. <a href="#exam">Practice history</a></p>`:''}
      <details class="section-card secondary-panel"><summary>Services and SDKs by domain</summary>
        ${renderCourseTable({headers:['Exam domain','Services and SDKs'],rows:domainList.map((d,i)=>[domains[i][0],d.services])})}
        <a href="#matrix">Compare architecture choices and exam clues →</a></details>
      <footer>Independent study material · ${external(links.exam,'Microsoft certification details')} · <a href="AI-103.md" download>Download the Markdown guide</a></footer>
    </div>`;
  }

  function planTabs(id){
    return `<nav class="module-tabs" aria-label="Study guide">${Object.entries({start:'First session',syllabus:'Schedule',setup:'Setup',objectives:'Objectives',capstone:'Capstone',review:'Final review'}).map(([key,label])=>`<a class="mod-tab-btn ${key===id?'active':''}" href="#${key==='objectives'?'stage-1':key}">${label}</a>`).join('')}</nav>`;
  }
  function renderPlan(mode){
    const stageNum=Number(mode.split('-')[1]),st=FIELD.stages[stageNum-1];
    const check=mode.startsWith('check-');
    const prevId=check?st.id:stageNum>1?stageRoute(stageNum-1):'setup';
    const nextId=check?(stageNum===5?'capstone':'stage-'+(stageNum+1)):stageRoute(stageNum);
    const order=['start','syllabus','setup','stage-1','capstone','review'];
    const idx=order.indexOf(mode);
    const item=check?st.checkpoint:FIELD.topSections[mode];
    main.innerHTML=`<div class="content-container study-page">
      <div class="hero-eyebrow">Study plan · AI-103</div><h1>${escapeHtml(item?.title||st.title)}</h1>
      ${planTabs(st?'objectives':mode)}
      ${st?`<div class="stage-switch">${FIELD.stages.map(s=>`<a class="sim-btn ${st===s?'active':''}" href="#${s.id}">Stage ${s.number}</a>`).join('')}</div>`:''}
      ${mode==='syllabus'?`<div class="study-notice">The 60-hour schedule follows the 14 field modules in the Markdown guide. The website groups the same skills into 15 course modules, including a capstone. Use the <a href="#stage-1">objective map</a> to jump between the two numbering systems.</div><img class="roadmap-img" src="diagrams/roadmap.svg" alt="Study hour allocations by exam domain">`:''}
      ${mode==='setup'||mode==='start'?`<section class="study-notice">For offline study, open <a href="#lab">the browser lab</a> or use the <a href="labs/rehearsal.py" download>Python exercise</a>. ${mode==='setup'?'Use a dedicated environment for live requests.':'Read the <a href="#setup">setup guide</a> before making live requests.'} Azure usage can incur charges.</section>`:''}
      ${mode==='syllabus'?fastPlan():mode==='setup'?sdkGuide():mode==='review'?'<p class="study-notice"><a href="#exam/field">Open the shuffled 14-case rehearsal →</a> &nbsp; Use the first 28 minutes for cases. Keep the answers unsubmitted while you complete the design exercises. Return at minute 83 to submit and review.</p>':''}
      <article class="section-card prose" id="guide-body"></article>
      ${check?`<section class="section-card checkpoint">${fieldCheck(st.checkpoint,'I can explain the failure and demonstrate recovery')}<a class="primary-btn" href="#lab/${st.number}">Run stage ${st.number} checks →</a><a class="secondary-btn" href="#module/${stageNum===5?15:domainList[stageNum].moduleIds[0]}">Continue to module ${stageNum===5?15:domainList[stageNum].moduleIds[0]} →</a></section>`:''}
      ${!check&&st?st.modules.map(f=>`<section class="section-card objective-list"><a class="guide-crosslink" href="#module/${FIELD_MOD_TO_UNIFIED[f.id]}">Course module ${FIELD_MOD_TO_UNIFIED[f.id]} →</a><h2>Field ${escapeHtml(f.title)}</h2>
        ${[...f.skills,f.lab,f.case].map(t=>`<a href="#${t.id}">${icon(done(t.id)?'check':'right',16)}${escapeHtml(t.title)}</a>`).join('')}</section>`).join(''):''}
      <div class="module-footer-nav"><a class="secondary-btn" href="#${st?prevId:mode==='capstone'?'check-5':order[idx-1]||'overview'}">← Back</a>
       <a class="primary-btn" href="#${st?nextId:order[idx+1]||'exam'}">${st?(check?(stageNum===5?'Capstone':'Next stage'):'Stage checkpoint'):mode==='review'?'Practice exam':'Continue'} →</a>
      </div></div>`;
    let md=item?.markdown||st.introMarkdown;
    if(mode==='syllabus')md=md.replace('### Module directory','### Field module directory').replace('Each module corresponds','Each field module corresponds');
    if(mode==='review')md=md.replace('all 14 module cases','the 14 field cases (one per field module)');
    renderFieldMarkdown($('guide-body'),md,'prep-'+mode);
  }

  function renderResources(){
    main.innerHTML=`<div class="content-container study-page">
      <div class="hero-eyebrow">Reference · 14 December 2026</div><h1>Exam guide &amp; terminology</h1>
      <nav class="file-links reference-links" aria-label="Study resources">
        <a class="secondary-btn" href="#library">${icon('video')}Video library</a>
        <a class="secondary-btn" href="#library/github">${icon('code')}GitHub samples</a>
        <a class="secondary-btn" href="#library/learn">${icon('book')}Learn &amp; practice</a>
      </nav>
      <section class="section-card prose" id="exam-facts"></section>
      <section class="section-card"><h2 class="section-title">Acronyms in context</h2>
      ${renderCourseTable({headers:['Term','Meaning','When to use it'],rows:reference.map(([term,name,meaning,id])=>[`[${term}](#${id})`,name,meaning])})}</section>
      <section class="section-card prose"><h2 class="section-title">Your study files</h2>
        <p>Keep the course folder together so diagrams and fixtures remain available. Your answers and completed tasks stay in the current browser. Export a record before switching devices, browsers or origins.</p>
        <div class="file-links">${[['AI-103.md','Markdown course'],['Progress.md','Blank tracker'],['labs/README.md','Offline guide'],['labs/rehearsal.py','Python rehearsal'],['labs/release_gate.py','Capstone release test'],['README.md','Course map'],['Resources.md','Video & resource index'],['labs/smoke.py','Azure smoke test'],['labs/requirements-core.txt','SDK requirements'],['labs/fixtures/events.json','Sample events']].map(([path,title])=>`<a class="secondary-btn" href="${path}" download>${icon('download',15)}${title}</a>`).join('')}</div>
        <p>Progress counts 64 skills, 14 labs, 14 field case reviews, 5 checkpoints, 15 module completions and 15 correct core cases. The practice exam is scored separately.</p>
      </section></div>`;
    renderFieldMarkdown($('exam-facts'),essentials,'reference');
  }

  function renderDiagramLabView(main,mode,active){
    const tabs={animated:['Walkthroughs',DIAGRAMS.animatedCatalog],simulators:['Simulators',DIAGRAMS.catalog],fieldsvgs:['Reference diagrams',DIAGRAMS.fieldSvgs]};
    if(!Object.hasOwn(tabs,mode))mode='animated';
    const list=tabs[mode][1],selected=list.find(x=>x.id===active)||list[0];
    main.innerHTML=`<div class="content-container">
      <h1 class="page-title">Diagram library</h1>
      <nav class="module-tabs" aria-label="Diagram types">${Object.entries(tabs).map(([id,[name,items]])=>`<a class="mod-tab-btn ${mode===id?'active':''}" href="#diagrams/${id}">${name} (${items.length})</a>`).join('')}</nav>
      ${mode==='fieldsvgs'?'':`<label class="picker">Choose a topic<select class="select-input" id="diagram-picker">${list.map(d=>`<option value="${d.id}" ${selected===d?'selected':''}>${escapeHtml(d.moduleLabel+' · '+d.title)}</option>`).join('')}</select></label>`}
      <div id="diagram-root"></div></div>`;
    if($('diagram-picker'))$('diagram-picker').onchange=e=>go('diagrams/'+mode+'/'+e.target.value);
    if(mode==='animated')DIAGRAMS.renderAnimatedConcept($('diagram-root'),selected.id,{showPicker:false});
    else if(mode==='simulators')DIAGRAMS.render(selected.id,$('diagram-root'),navigateToModule);
    else DIAGRAMS.renderFieldSvgGallery($('diagram-root'),selected.id);
  }


  function renderModuleView(main){
    const id=currentModuleId,mod=byModule(id),bundle=getUnifiedFieldBundle(id),sc=mod.scenario;
    const stage=domainList.findIndex(d=>d.id===mod.domainId)+1;
    const isEnd=stage&&domainList[stage-1].moduleIds.at(-1)===id;
    const tabs={learn:'Learn first',all:'Full lesson',concepts:'Concepts',skills:'Skills',media:'Videos & resources',diagram:'Diagrams',code:'Code',lab:'Lab',failures:'Guardrails',quiz:'Cases'};
    if(!mod.codeExamples.length)delete tabs.code;
    if(!bundle.skills.length)delete tabs.skills;
    if(!stage)tabs.matrix='Decision matrix';
    if(!Object.hasOwn(tabs,currentModTab))currentModTab='all';
    const show=t=>currentModTab==='all'||currentModTab===t;
    const section=(title,body)=>`<section class="section-card"><h2 class="section-title">${title}</h2>${body}</section>`;
    main.innerHTML=`<div class="content-container lesson">
      <header class="lesson-head">
        <div class="hero-eyebrow">Module ${num(id)} · ${stage?'Domain '+stage+' · '+domainList[stage-1].weight:'All domains'}</div>
        <h1>${escapeHtml(mod.title)}</h1>
        <div class="lesson-links">
          ${stage?`<a href="#stage-${stage}">${domains[stage-1][0]} ${icon('right',14)}</a>`:'<a href="#capstone">Optional freight project →</a>'}
          <button id="toggle-mod-complete" class="sim-btn"></button>
        </div>
      </header>
      <nav class="module-tabs" aria-label="Lesson sections">${Object.entries(tabs).map(([k,v])=>`<a href="#${moduleRoute(id,k)}" class="mod-tab-btn ${k===currentModTab?'active':''}" ${k===currentModTab?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
      ${show('learn')&&window.AI103_TEACH?window.AI103_TEACH.moduleHtml(id):''}
      <section class="section-card audio-card" id="module-audio-mount" aria-label="Module audio explanation"></section>
      ${show('concepts')?`
        <section class="scenario-callout prose">
          <div class="hero-eyebrow">Enterprise scenario</div>
          <h2>${escapeHtml(sc.enterprise)}</h2><p>${formatInline(sc.summary)}</p>
          <ul>${sc.requirements.map(s=>`<li>${formatInline(s)}</li>`).join('')}</ul>
          <div class="scenario-flow-box">${formatInline(sc.flow)}</div>
        </section>
        ${section('Core concepts',mod.concepts.map(c=>`<div class="concept-block">
          <h3>${escapeHtml(c.heading)}</h3>
          ${c.intro?`<p>${formatInline(c.intro)}</p>`:''}
          ${c.bullets?`<ul>${c.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>`:''}
          ${c.table?renderCourseTable(c.table):''}
        </div>`).join(''))}`:''}
      ${show('skills')&&bundle.skills.length?`
        <section class="section-card">
          <div class="section-header"><h2 class="section-title">Skills in practice</h2>
          <button class="sim-btn" id="expand-all">Expand all</button></div>
          ${bundle.cases.map(f=>`<div class="skill-cluster" id="task-${f.id}"><h3>Field study ${f.code} · ${escapeHtml(f.shortTitle)}</h3>
            <p>${formatInline(f.introMarkdown.split('\n\n')[0])}</p>
            ${f.skills.map(sk=>`<details class="skill-accordion" id="usk-${sk.id}">
              <summary class="skill-summary">${escapeHtml(sk.title)} ${icon('right',17)}</summary>
              <div class="skill-body"><div class="prose" id="body-${sk.id}"></div>
                ${fieldCheck(sk,'I can apply this skill')} <a href="#${sk.id}">Link to this skill</a>
              </div></details>`).join('')}</div>`).join('')}
        </section>`:''}
      ${show('media')?'<section id="lesson-media"></section>':''}
      ${show('diagram')?`<div id="module-anim-mount"></div><div id="module-diagram-mount"></div>
        ${bundle.fieldSvgs.length?section('Reference architecture',`<div class="stage-switch">${bundle.fieldSvgs.map((d,i)=>`<button class="sim-btn" data-msvg="${i}">${escapeHtml(d.label)}</button>`).join('')}</div>
          <div class="field-svg-frame"><a id="vector-open" target="_blank" rel="noopener"><img id="mod-svg-img" loading="lazy"></a></div>`):''}`:''}
      ${show('code')&&mod.codeExamples.length?section('Implementation examples','<p class="code-guide">Review the <a href="#setup">Python environment and Azure prerequisites</a> before adapting these examples. Replace deployment names and resource identifiers with your own.</p><div id="module-code-list"></div>'):''}
      ${show('lab')?`
        ${window.AI103_TEACH?window.AI103_TEACH.labHtml(id):''}
        ${bundle.cases.map(f=>`<section class="section-card" id="task-${f.lab.id}"><h2 class="section-title">${escapeHtml(f.lab.title)}</h2>
          <div class="prose" id="exercise-${f.id}"></div>${fieldCheck(f.lab,'I completed the lab and verified the result')}</section>`).join('')}
        <div class="study-notice">${id===8?'<a href="#skill-06-4">Review specialist orchestration</a> and <a href="#m06-lab">rehearse a safe tool handoff</a>. ':id===15?'<a href="#capstone">Try the separate Meridian Freight case</a> and demonstrate the recovery paths. ':''}<a href="#lab${stage?'/'+stage:''}">Open ${stage?'stage '+stage:'all'} offline checks →</a></div>`:''}
      ${show('failures')?section('Production failures and guardrails',renderCourseTable({headers:['Failure','Production cause','Prevention and recovery'],rows:mod.failureModes})):''}
      ${show('matrix')&&!stage?section('Service selection','<a href="#matrix">Compare scenarios →</a>'+renderMatrixTableHtml(COURSE.decisionMatrix)):''}
      ${show('quiz')?`<section class="quiz-card" id="module-quiz-mount"></section>${bundle.cases.map(f=>`<section class="quiz-card" id="task-${f.case.id}"></section>`).join('')}`:''}
      <div class="module-footer-nav"><a class="secondary-btn" href="#${id===1?'setup':moduleRoute(id-1)}">← ${id===1?'Setup':'Module '+(id-1)}</a>
        <a class="primary-btn" href="#${isEnd?stageRoute(stage):id===15?'review':moduleRoute(id+1)}">${isEnd?'Stage '+stage+' checkpoint':id===15?'Final review':'Module '+(id+1)} →</a></div>
    </div>`;
    if(show('media'))library.lessonView($('lesson-media'),id);
    AUDIO?.render($('module-audio-mount'),id);
    const toggle=$('toggle-mod-complete');
    function updateToggle(){
      const yes=state.completedModules.includes(id);
      toggle.textContent=yes?'✓ Module complete':'Mark module complete';
      toggle.classList.toggle('active',yes);
      toggle.setAttribute('aria-pressed',String(yes));
    }
    updateToggle();
    toggle.onclick=()=>{
      state.completedModules=state.completedModules.includes(id)?state.completedModules.filter(n=>n!==id):[...state.completedModules,id];
      saveState();updateToggle();renderSidebar();updateProgressUI();
    };
    if($('expand-all')){
      bundle.skills.forEach(sk=>renderFieldMarkdown($('body-'+sk.id),sk.markdown,sk.id));
      const expand=$('expand-all'),items=Array.from(main.querySelectorAll('.skill-accordion'));
      const sync=()=>expand.textContent=items.every(d=>d.open)?'Collapse all':'Expand all';
      items.forEach(d=>d.ontoggle=sync);
      expand.onclick=()=>{const open=items.some(d=>!d.open);items.forEach(d=>d.open=open);sync()};
    }
    if(show('diagram')){
      DIAGRAMS.renderAnimatedConcept($('module-anim-mount'),bundle.animId,{showPicker:false});
      DIAGRAMS.render(mod.diagramId,$('module-diagram-mount'),navigateToModule);
      const btns=main.querySelectorAll('[data-msvg]');
      btns.forEach((btn,i)=>btn.onclick=()=>{
        const sv=bundle.fieldSvgs[i];
        $('vector-open').href=$('mod-svg-img').src=sv.src;
        $('mod-svg-img').alt=sv.label+' · Open full size';
        btns.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});
      });
      btns[0]?.click();
    }
    if(id===15&&$('module-code-list')){
      main.querySelector('.code-guide').innerHTML='Run <a href="labs/release_gate.py" download>release_gate.py</a> offline with Python 3.11 or later. Test all six cases and record the outcome before changing one input.';
    }
    if($('module-code-list')){
      mod.codeExamples.forEach((ex,i)=>{
        const slot=document.createElement('div');$('module-code-list').append(slot);renderCodeCard(slot,ex,'example-'+i);
      });
      window.AI103_TEACH?.attachCodeNotes($('module-code-list'),id);
    }
    if(show('learn')&&window.AI103_TEACH)window.AI103_TEACH.bind(main);
    if(show('lab'))bundle.cases.forEach(f=>renderFieldMarkdown($('exercise-'+f.id),f.lab.markdown,f.lab.id));
    if(show('matrix'))bindMatrixRowButtons(main);
    if(show('quiz')){
      drawCase($('module-quiz-mount'),mod);
      bundle.cases.forEach(f=>drawCase($('task-'+f.case.id),mod,f));
    }
  }

  const isCorrect=(quiz,sel=[])=>sel.length===quiz.correct.length&&quiz.correct.every(k=>sel.includes(k));
  function questionMarkup(q,selection=[],review=false){
    return `<p class="quiz-scenario">${formatInline(q.scenario)}</p><h3>${formatInline(q.question)}</h3>
      <div class="select-hint">Select ${q.correct.length===1?'one answer':q.correct.length+' answers'}</div>
      <div class="quiz-options">${q.options.map(o=>{
        const active=selection.includes(o.key),correct=q.correct.includes(o.key);
        const cls=review?(correct?'correct':active?'wrong':''):active?'selected':'';
        return `<button class="quiz-option ${cls}" data-opt="${o.key}" aria-pressed="${active}" ${review?'disabled':''}><span class="option-key">${o.key}</span><span>${formatInline(o.text)}</span></button>`;
      }).join('')}</div>
      ${review?`<div class="answer-review" tabindex="-1"><strong>${isCorrect(q,selection)?'Correct':'Review this case'} · ${q.correct.join(', ')}</strong><p>Your answer · ${escapeHtml(selection.join(', ')||'Skipped')}</p>${q.rationale.map(s=>`<p>${formatInline(s)}</p>`).join('')}</div>`:''}`;
  }
  function bindOptions(host,q,sel,onchange){
    const btns=host.querySelectorAll('[data-opt]');
    btns.forEach(btn=>btn.onclick=()=>{
      const key=btn.dataset.opt,idx=sel.indexOf(key);
      if(idx>=0)sel.splice(idx,1);
      else if(q.correct.length===1)sel.splice(0,sel.length,key);
      else if(sel.length<q.correct.length)sel.push(key);
      else return notify('Deselect an answer before adding another.');
      btns.forEach(b=>{
        const active=sel.includes(b.dataset.opt);
        b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
      });
      onchange(sel);
    });
  }
  function drawCase(mount,mod,f=null){
    const id=f?f.id:mod.id,bank=f?state.fieldQuizResults:state.quizResults;
    const quiz=getExamQuestions().find(q=>q.qid===(f?'u-fld-':'u-core-')+id).quiz;
    const attempt=bank[id],sel=attempt?(f?[attempt.selected]:attempt.selected):[];
    mount.innerHTML=`<div class="hero-eyebrow">${f?'Field case':'Module case'} · ${escapeHtml(f?f.code:num(id))}</div>
      ${questionMarkup(quiz,sel,!!attempt)}
      <div class="case-buttons"><button class="primary-btn" ${attempt?'':'disabled'}>${attempt?'Try again':'Check answer'}</button>
      ${f&&attempt?fieldCheck(f.case,'I reviewed this case'):''}</div>`;
    const action=mount.querySelector('.primary-btn');
    if(!attempt)bindOptions(mount,quiz,sel,()=>action.disabled=sel.length!==quiz.correct.length);
    action.onclick=()=>{
      if(attempt)delete bank[id];
      else{
        const correct=isCorrect(quiz,sel);
        bank[id]={selected:f?sel[0]:sel,correct};
        if(f&&correct&&!done(f.case.id))state.fieldDone.push(f.case.id);
      }
      saveState();updateProgressUI();drawCase(mount,mod,f);
      mount.querySelector('.answer-review,[data-opt]:enabled')?.focus();
    };
  }


  function renderFieldMarkdown(host, md, prefix) {
    if (!host) return;
    host.innerHTML = "";
    const lines = String(md || "").split("\n");
    let i = 0;
    let codeCounter = 0;

    function flushParagraph(buf) {
      if (!buf.length) return;
      const text = buf.join(" ").trim();
      if (!text) return;
      const p = document.createElement("p");
      p.style.cssText = "color:var(--text-secondary);margin:0 0 12px;";
      p.innerHTML = formatInline(text);
      host.appendChild(p);
    }

    let paraBuf = [];
    while (i < lines.length) {
      const ln = lines[i];

      if (ln.trim().startsWith("```")) {
        flushParagraph(paraBuf); paraBuf = [];
        const lang = ln.trim().slice(3).trim() || "text";
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        const slot = document.createElement("div");
        host.appendChild(slot);
        renderCodeCard(slot, {
          title: lang.toUpperCase() + " Reference",
          language: lang,
          code: codeLines.join("\n")
        }, `${prefix}-code-${codeCounter++}`);
        continue;
      }

      if (ln.trim().startsWith("<details>")) {
        flushParagraph(paraBuf); paraBuf = [];
        const detLines = [];
        while (i < lines.length && !lines[i].trim().startsWith("</details>")) {
          detLines.push(lines[i]);
          i++;
        }
        i++;
        const rawDet = detLines.join("\n");
        const sumM = rawDet.match(/<summary>(.*?)<\/summary>/);
        const sumText = sumM ? sumM[1] : "Details";
        const inner = rawDet.replace(/<\/?details>/g, "").replace(/<summary>.*?<\/summary>/, "").trim();
        const detEl = document.createElement("details");
        detEl.style.cssText = "background:var(--bg-surface-2);border:1px solid var(--border-strong);border-radius:8px;padding:12px 16px;margin:12px 0;";
        detEl.innerHTML = `<summary style="font-weight:700;cursor:pointer;color:var(--accent-azure);">${escapeHtml(sumText)}</summary><div style="margin-top:10px;color:var(--text-secondary);">${formatInline(inner).replace(/\n\n/g, "<br><br>")}</div>`;
        host.appendChild(detEl);
        continue;
      }

      const imgM = ln.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgM) {
        flushParagraph(paraBuf); paraBuf = [];
        const fig = document.createElement("div");
        fig.className = "field-svg-frame";
        const imgSrc = imgM[2].replace(/\.png$/, ".svg");
        fig.innerHTML = `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(imgM[1])}" loading="lazy" />`;
        host.appendChild(fig);
        i++;
        continue;
      }

      const hdM = ln.match(/^(#{2,4})\s+(.+)$/);
      if (hdM) {
        flushParagraph(paraBuf); paraBuf = [];
        const lvl = hdM[1].length;
        const h = document.createElement("h" + lvl);
        h.style.cssText = lvl === 4
          ? "margin:14px 0 8px;font-size:15px;font-weight:700;color:var(--text-primary);"
          : "margin:18px 0 10px;font-size:17px;font-weight:700;color:var(--text-primary);";
        h.innerHTML = formatInline(hdM[2]);
        host.appendChild(h);
        i++;
        continue;
      }

      if (ln.trim().startsWith("> ")) {
        flushParagraph(paraBuf); paraBuf = [];
        const bqLines = [];
        while (i < lines.length && lines[i].trim().startsWith("> ")) {
          bqLines.push(lines[i].trim().slice(2));
          i++;
        }
        const bq = document.createElement("blockquote");
        bq.style.cssText = "margin:12px 0;padding:10px 14px;border-left:3px solid var(--accent-azure);background:var(--bg-surface-2);border-radius:0 8px 8px 0;color:var(--text-secondary);";
        bq.innerHTML = formatInline(bqLines.join(" "));
        host.appendChild(bq);
        continue;
      }

      if (ln.trim().startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|") && lines[i + 1].includes("---")) {
        flushParagraph(paraBuf); paraBuf = [];
        const headers = ln.trim().slice(1, -1).split("|").map(s => s.trim());
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          rows.push(lines[i].trim().slice(1, -1).split("|").map(s => s.trim()));
          i++;
        }
        const wrap = document.createElement("div");
        wrap.innerHTML = renderCourseTable({ headers, rows });
        host.appendChild(wrap);
        continue;
      }

      if (/^\s*(?:[-*]|\d+\.)\s+/.test(ln)) {
        flushParagraph(paraBuf); paraBuf = [];
        const isOrd = /^\s*\d+\./.test(ln);
        const listEl = document.createElement(isOrd ? "ol" : "ul");
        if (isOrd) listEl.start = parseInt(ln,10);
        listEl.style.cssText = "margin:8px 0 14px;padding-left:22px;color:var(--text-secondary);";
        while (i < lines.length && /^\s*(?:[-*]|\d+\.)\s+/.test(lines[i])) {
          const itemTxt = lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, "");
          const li = document.createElement("li");
          li.style.marginBottom = "6px";
          li.innerHTML = formatInline(itemTxt);
          listEl.appendChild(li);
          i++;
        }
        host.appendChild(listEl);
        continue;
      }

      if (!ln.trim()) {
        flushParagraph(paraBuf); paraBuf = [];
        i++;
        continue;
      }

      paraBuf.push(ln.trim());
      i++;
    }
    flushParagraph(paraBuf);
  }

  function renderMatrixView(main, initial) {
    let searchTerm = "";
    let domainFilter = "ALL";
    let wizardKey = "auth";

    const wizardOptions = [
      { key: "auth", label: "Keyless Auth across Foundry, Speech, Language, Search", idx: 0 },
      { key: "latency", label: "Latency targets and processing geography", idx: 1 },
      { key: "router", label: "Dynamic Multi-Model Cost & Quality Routing", idx: 2 },
      { key: "injection", label: "Indirect Prompt Injections inside RAG PDFs", idx: 3 },
      { key: "evals", label: "CI/CD Agent Tool Parameter & Workflow Regression", idx: 4 },
      { key: "json", label: "Structured output with schema validation", idx: 5 },
      { key: "tune", label: "RAG vs SFT vs DPO vs RFT Selection", idx: 6 },
      { key: "search", label: "Exact Part Numbers + Semantic Rank + Entra ACLs", idx: 7 },
      { key: "mcp", label: "Shared Agent Tools + HITL Write Approval vs A2A", idx: 8 },
      { key: "vision", label: "100k Thumbnails / Basic OCR vs Deep Visual QA", idx: 9 },
      { key: "voice", label: "Low-latency speech and barge-in", idx: 10 },
      { key: "extract", label: "Standardized Invoices vs Audio/Video Multimodal", idx: 11 },
      { key: "index", label: "Auto-Sync Blob Updates/Deletes to Vector Chunks", idx: 12 }
    ];

    wizardKey = wizardOptions[initial]?.key || wizardKey;
    function draw() {
      const filtered = COURSE.decisionMatrix.filter(row => {
        const matchDomain = domainFilter === "ALL" || row.domain === domainFilter;
        const text = `${row.domain} ${row.requirement} ${row.choose} ${row.avoid}`.toLowerCase();
        const matchSearch = !searchTerm || text.includes(searchTerm.toLowerCase());
        return matchDomain && matchSearch;
      });

      const wOpt = wizardOptions.find(o => o.key === wizardKey) || wizardOptions[0];
      const wRow = COURSE.decisionMatrix[wOpt.idx];

      main.innerHTML = `
        <div class="content-container">
          <section class="hero-card">
            <div class="hero-eyebrow">Exam-Day Rapid Lookup</div>
            <h1 class="hero-title">Service Selection Decision Matrix</h1>
            <p class="hero-subtitle" style="margin:0;">13 core SDK/architecture rules plus 12 fast exam prompt signals tied directly to Modules 1–15.</p>
          </section>

          <section class="wizard-box">
            <div class="section-header" style="margin-bottom:10px;">
              <h2 class="section-title">Choose an architecture</h2>
              <span class="section-tag">${escapeHtml(wRow.domain)}</span>
            </div>
            <label for="wiz-select" style="display:block;font-size:13px;font-weight:600;margin-bottom:6px;">Scenario requirement</label>
            <select id="wiz-select" class="select-input" style="width:100%;max-width:640px;margin-bottom:14px;">
              ${wizardOptions.map(o => `<option value="${o.key}" ${o.key === wizardKey ? "selected" : ""}>${escapeHtml(o.label)}</option>`).join("")}
            </select>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;">
              <div class="status-banner ok" style="margin:0;">
                <div style="font-size:11px;text-transform:uppercase;margin-bottom:4px;">Recommended approach</div>
                <div style="font-weight:500;color:var(--text-primary);">${escapeHtml(wRow.choose)}</div>
              </div>
              <div class="status-banner error" style="margin:0;">
                <div style="font-size:11px;text-transform:uppercase;margin-bottom:4px;">Why alternatives fail</div>
                <div style="font-weight:500;color:var(--text-primary);">${escapeHtml(wRow.avoid)}</div>
              </div>
            </div>
            <button class="sim-btn" id="wiz-jump" style="margin-top:12px;">Jump to Module ${wRow.moduleId} Deep Dive →</button>
          </section>

          <section class="section-card">
            <div class="matrix-controls">
              <input id="mtx-search" aria-label="Filter rows by keyword" class="text-input" type="text" placeholder="Filter by keyword (e.g., PTU, MCP, SFT, ACL, barge-in, 429)..." value="${escapeHtml(searchTerm)}" />
              <select id="mtx-domain" aria-label="Filter rows by domain" class="select-input">
                <option value="ALL" ${domainFilter === "ALL" ? "selected" : ""}>All Domains</option>
                <option value="Domain 1" ${domainFilter === "Domain 1" ? "selected" : ""}>Domain 1</option>
                <option value="Domain 2" ${domainFilter === "Domain 2" ? "selected" : ""}>Domain 2</option>
                <option value="Domain 3" ${domainFilter === "Domain 3" ? "selected" : ""}>Domain 3</option>
                <option value="Domain 4" ${domainFilter === "Domain 4" ? "selected" : ""}>Domain 4</option>
                <option value="Domain 5" ${domainFilter === "Domain 5" ? "selected" : ""}>Domain 5</option>
              </select>
            </div>
            <div id="mtx-table-host">${renderMatrixTableHtml(filtered)}</div>
          </section>

          <section class="section-card">
            <div class="section-header">
              <h2 class="section-title">Fast Decision Review (12 Exam Question Clues)</h2>
              <span class="section-tag violet">Disqualifiers</span>
            </div>
            ${renderCourseTable({
              headers: ["When the question mentions…", "Verify this invariant…", "Module"],
              rows: [
                ["“Only this geography”", "Where inference and failover run under Global vs Data Zone vs Regional tiers?", "[M2](#module/2)"],
                ["“Works locally, fails in Azure”", "Which Entra principal, token audience, and Private Link DNS route differ?", "[M1](#module/1) & [M3](#module/3)"],
                ["“Green ingestion, wrong answer”", "Did the current authorized source enter candidates before semantic rerank?", "[M3](#module/3) & [M14](#module/14)"],
                ["“Grounded but irrelevant”", "Does the excerpt prove the proposition and directly answer the prompt?", "[M6](#module/6)"],
                ["“Agent already approved”", "Did the reviewer approve these exact draft bytes, recipient, and unexpired TTL?", "[M4](#module/4) & [M7](#module/7)"],
                ["“Unexpected token bill”", "How many model calls, retries, critiques, and reasoning tokens were billed?", "[M5](#module/5)"],
                ["“Preserve exact product pixels”", "Can you composite the original protected region back and verify the final pixels?", "[M10](#module/10)"],
                ["“Image proves event time”", "Which trusted metadata or system of record links the visual to the event?", "[M9](#module/9)"],
                ["“Safe visual score, still unsafe”", "Did you check indirect text injection, rights/license, and watermarks?", "[M9](#module/9)"],
                ["“Polite message, disputed bill”", "Keep sentiment/tone separate from PII redaction and grounded refund facts.", "[M11](#module/11)"],
                ["“Same sentence, wrong number”", "Require a finalized non-partial turn plus latest confirmed state revision.", "[M12](#module/12)"],
                ["“Confidence 0.99 on invoice”", "Does extracted total reconcile arithmetically with source page & line items?", "[M13](#module/13)"]
              ]
            })}
          </section>
        </div>
      `;

      main.querySelector("#wiz-select").onchange = e => { wizardKey = e.target.value; draw(); $("wiz-select").focus({preventScroll:true}); };
      main.querySelector("#wiz-jump").onclick = () => navigateToModule(wRow.moduleId);
      const searchInput = main.querySelector("#mtx-search");
      searchInput.oninput = e => {
        searchTerm = e.target.value;
        const filteredRows = COURSE.decisionMatrix.filter(row => {
          const matchDomain = domainFilter === "ALL" || row.domain === domainFilter;
          const text = `${row.domain} ${row.requirement} ${row.choose} ${row.avoid}`.toLowerCase();
          return matchDomain && (!searchTerm || text.includes(searchTerm.toLowerCase()));
        });
        main.querySelector("#mtx-table-host").innerHTML = renderMatrixTableHtml(filteredRows);
        bindMatrixRowButtons(main);
      };
      main.querySelector("#mtx-domain").onchange = e => { domainFilter = e.target.value; draw(); $("mtx-domain").focus({preventScroll:true}); };
      bindMatrixRowButtons(main);
    }

    draw();
  }

  function bindMatrixRowButtons(root) {
    root.querySelectorAll("[data-mtx-mod]").forEach(btn => {
      btn.onclick = () => navigateToModule(Number(btn.getAttribute("data-mtx-mod")));
    });
  }

  function renderMatrixTableHtml(rows) {
    if (!rows.length) return '<p class="empty">No matches in this domain. Try a broader keyword.</p>';
    return `
      <div class="table-wrap">
        <table class="course-table">
          <thead>
            <tr>
              <th>Domain</th>
              <th>If the Exam Scenario Requires...</th>
              <th>Service, SDK or configuration</th>
              <th>Avoid This Common Trap</th>
              <th>Module</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td><span class="section-tag">${escapeHtml(r.domain)}</span></td>
                <td><strong>${escapeHtml(r.requirement)}</strong></td>
                <td style="color:var(--accent-emerald);">${formatInline(r.choose)}</td>
                <td style="color:var(--accent-rose);">${formatInline(r.avoid)}</td>
                <td><button class="sim-btn" data-mtx-mod="${r.moduleId}">M${r.moduleId}</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function getExamQuestions(examDomainFilter="ALL") {
    const all = COURSE.modules.flatMap(m => {
      const list = [{
        qid: `u-core-${m.id}`,
        badge: `Module ${m.id} Case`,
        domainId: m.domainId,
        domainName: m.domainName,
        title: m.shortTitle,
        quiz: m.quiz
      }];
      const bundle = getUnifiedFieldBundle(m.id);
      bundle.cases.forEach(fm => {
        list.push({
          qid: `u-fld-${fm.id}`,
          badge: `Module ${m.id} (${fm.code})`,
          domainId: m.domainId,
          domainName: m.domainName,
          title: fm.shortTitle,
          quiz: {
            multiSelect: false,
            scenario: fm.case.prompt,
            question: fm.case.title,
            options: fm.case.options,
            correct: [fm.case.correct],
            rationale: [fm.case.rationale]
          }
        });
      });
      return list;
    });

    if (examDomainFilter === "ALL") return all;
    if (examDomainFilter === "FIELD") return all.filter(q=>q.qid.startsWith("u-fld-"));
    return all.filter(q => q.domainId === examDomainFilter);
  }



  function attemptQuestions(attempt){
    const qs=getExamQuestions(attempt.filter);
    const order=attempt.order;
    if(!Array.isArray(order)||order.length!==qs.length||!qs.every(q=>order.includes(q.qid)))return qs;
    return qs.sort((a,b)=>order.indexOf(a.qid)-order.indexOf(b.qid));
  }
  function initExam(){
    const a=state.exam,qs=getExamQuestions(a?.filter);
    if(a&&(!qs.length||!Number.isInteger(a.index)||!qs[a.index]||!a.answers||!Array.isArray(a.flags)||
      (a.deadline!==null&&!Number.isFinite(a.deadline))||!qs.every(q=>!a.answers[q.qid]||Array.isArray(a.answers[q.qid]))))state.exam=null;
    tickExam();
    window.setInterval(tickExam,1000);
  }
  function tickExam(){
    const a=state.exam;
    if(!a||a.submitted||!a.deadline)return;
    const left=Math.ceil((a.deadline-Date.now())/1000);
    if(left<=0){finishExam(true);return}
    if($('exam-time'))$('exam-time').textContent=num(Math.floor(left/60))+':'+num(left%60);
  }
  function finishExam(expired=false){
    const a=state.exam;
    if(!a||a.submitted)return;
    const qs=attemptQuestions(a);
    const incomplete=qs.filter(q=>a.answers[q.qid]?.length!==q.quiz.correct.length).length;
    if(!expired&&incomplete&&!confirm(`${incomplete} incomplete. Submit anyway?`))return;
    a.submitted=true;a.expired=expired;
    const ok=qs.filter(q=>isCorrect(q.quiz,a.answers[q.qid])).length;
    state.history.push({date:new Date().toLocaleDateString(),filter:a.filter,ok,total:qs.length});
    state.history=state.history.slice(-10);saveState();
    if(currentView==='exam'){renderExamSimulatorView(main);main.scrollTop=0;main.focus()}
    else if(currentView==='overview')renderOverviewView(main);
    if(expired)notify('Practice time ended. Your answers have been scored.');
  }
  function historyMarkup(){
    return state.history.length?`<section class="section-card"><h2 class="section-title">Recent attempts</h2>${renderCourseTable({headers:['Date','Scope','Correct'],rows:state.history.slice().reverse().map(h=>[h.date,h.filter==='ALL'?'Entire course':h.filter==='FIELD'?'Field rehearsal':h.filter,h.ok+' / '+h.total])})}</section>`:'';
  }
  function renderExamSimulatorView(main){
    const a=state.exam;
    const page=html=>main.innerHTML=`<div class="content-container study-page exam-page"><div class="hero-eyebrow">AI-103 · Practice</div>${html}</div>`;
    if(!a){
      page(`<h1>Practice exam</h1>
        <section class="section-card prose">
          <h2>Choose your practice session</h2>
          <p>Use all ${caseTotal} cases from the lessons or focus on one domain. You can flag questions, return to earlier answers and review explanations after submission.</p>
          <div class="exam-controls">
            <label class="picker">Question set<select class="select-input" id="exam-domain">
              <option value="ALL">All domains and capstone (${caseTotal})</option>
              <option value="FIELD">Field rehearsal (14)</option>
              ${domainList.map((d,i)=>`<option value="${d.id}">${i+1}. ${domains[i][0]} (${getExamQuestions(d.id).length})</option>`).join('')}
            </select></label>
            <label class="picker">Time limit<select class="select-input" id="exam-duration">
              <option value="0">Untimed</option>${[10,20,45,75,100].map(t=>`<option value="${t}">${t} minutes</option>`).join('')}
            </select></label>
          </div>
          <label class="field-check"><input type="checkbox" id="shuffle-cases">Shuffle question order</label>
          <p>Each case is worth one point. Select every correct option to earn the point. Timed attempts auto-submit at the deadline, including time away from the page. Reopening the course scores an expired session.</p>
          <button class="primary-btn" id="exam-start">Start practice →</button>
        </section>
        <p class="study-notice">These original questions use a different distribution from the certification exam. Your raw score cannot predict the Microsoft scaled result. <a href="#resources">Exam details and scoring →</a></p>${historyMarkup()}`);
      if(location.hash==='#exam/field'){
        $('exam-domain').value='FIELD';
        $('shuffle-cases').checked=true;
      }
      $('exam-start').onclick=()=>{
        const mins=Number($('exam-duration').value);
        const filter=$('exam-domain').value;
        const order=getExamQuestions(filter).map(q=>q.qid);
        if($('shuffle-cases').checked){
          for(let i=order.length-1;i>0;i--){
            const j=Math.floor(Math.random()*(i+1));
            [order[i],order[j]]=[order[j],order[i]];
          }
        }
        state.exam={filter,order,index:0,answers:{},flags:[],submitted:false,deadline:mins?Date.now()+mins*60000:null};
        saveState();renderExamSimulatorView(main);main.scrollTop=0;
      };
      return;
    }
    const qs=attemptQuestions(a);
    const right=q=>isCorrect(q.quiz,a.answers[q.qid]);
    const answered=q=>a.answers[q.qid]?.length===q.quiz.correct.length;
    if(a.submitted){
      const ok=qs.filter(right).length;
      const groups=COURSE.domainMap.map(d=>[d,qs.filter(q=>q.domainId===d.id)]).filter(([,items])=>items.length);
      page(`<h1>${ok} of ${qs.length} correct · ${Math.round(ok/qs.length*100)}%</h1>
        <section class="section-card">
          <h2 class="section-title">${a.expired?'Time expired · ':''}Results by domain</h2>
          <p>Raw practice score. Microsoft reports a separate ${external(links.score,'scaled score')}.</p>
          ${renderCourseTable({headers:['Scope','Correct','Review'],rows:groups.map(([d,items])=>[d.domain,items.filter(right).length+' / '+items.length,items.filter(q=>!right(q)).map(q=>'Q'+(qs.indexOf(q)+1)).join(', ')||'All correct'])})}
          <button class="primary-btn" id="new-attempt">New practice session</button>
          ${a.filter==='FIELD'?'<a class="secondary-btn" href="#review">Return to final review</a>':''}
        </section>
        <section class="section-card">
          <h2 class="section-title">Answer review</h2>
          ${qs.map((q,i)=>{
            const dest=q.qid.startsWith('u-fld-')?q.qid.slice(6)+'-case':moduleRoute(Number(q.qid.slice(7)),'concepts');
            return `<details class="review-item"><summary>${i+1}. ${right(q)?'Correct':answered(q)?'Incorrect':'Incomplete'} · ${escapeHtml(q.title)}${a.flags.includes(q.qid)?' · Flagged':''}</summary>
              ${questionMarkup(q.quiz,a.answers[q.qid],true)}
              <a href="#${dest}">Revisit ${escapeHtml(q.badge)} →</a></details>`;
          }).join('')}
        </section>${historyMarkup()}`);
      $('new-attempt').onclick=()=>{state.exam=null;saveState();renderExamSimulatorView(main);main.scrollTop=0};
      return;
    }
    const q=qs[a.index],sel=a.answers[q.qid]||[];
    const flags=a.flags;
    page(`<div class="exam-head"><h1>Case ${a.index+1} of ${qs.length}</h1><span id="exam-time">${a.deadline?'…':'Untimed'}</span></div>
      <section class="quiz-card" id="exam-question">
        <div class="section-header"><span class="section-tag">${escapeHtml(q.badge)}</span><button class="sim-btn" id="exam-flag"></button></div>
        ${questionMarkup(q.quiz,sel)}
        <div class="case-buttons">
          <button id="exam-prev" class="secondary-btn" ${a.index===0?'disabled':''}>← Back</button>
          ${a.index<qs.length-1?'<button class="primary-btn" id="exam-next">Next case →</button>':'<a class="secondary-btn" href="#exam" id="exam-review">Review selections ↓</a>'}
        </div>
      </section>
      <section class="section-card"><h2 class="section-title" id="attempt-count"></h2>
        <div id="question-grid"></div><div class="case-buttons"><button id="exam-submit" class="primary-btn">Submit answers</button><span>Blue · Answered &nbsp; ⚑ · Flagged</span></div></section>`);
    function move(index){
      a.index=index;saveState();renderExamSimulatorView(main);main.scrollTop=0;main.focus();
    }
    function sync(){
      const flagged=flags.includes(q.qid);
      $('exam-flag').textContent=flagged?'⚑ Remove flag':'Flag for review';
      $('exam-flag').setAttribute('aria-pressed',String(flagged));
      $('attempt-count').textContent=qs.filter(answered).length+' of '+qs.length+' answered';
      $('question-grid').innerHTML=qs.map((item,i)=>`<button class="sim-btn ${answered(item)?'active':''}" aria-label="Case ${i+1}, ${answered(item)?'answered':'incomplete'}${flags.includes(item.qid)?', flagged':''}" ${i===a.index?'aria-current="step"':''}>${i+1}${flags.includes(item.qid)?' ⚑':''}</button>`).join('');
      $('question-grid').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>move(i));
    }
    bindOptions($('exam-question'),q.quiz,sel,()=>{a.answers[q.qid]=sel;saveState();sync()});
    $('exam-prev').onclick=()=>move(a.index-1);
    if($('exam-next'))$('exam-next').onclick=()=>move(a.index+1);
    if($('exam-review'))$('exam-review').onclick=e=>{e.preventDefault();e.stopPropagation();const grid=$('question-grid');grid?.scrollIntoView({block:'nearest',behavior:'smooth'});grid?.firstElementChild?.focus({preventScroll:true});};
    $('exam-flag').onclick=()=>{
      if(flags.includes(q.qid))flags.splice(flags.indexOf(q.qid),1);else flags.push(q.qid);
      saveState();sync();
    };
    $('exam-submit').onclick=()=>finishExam();
    sync();tickExam();
  }

  function buildIndex(){
    const out=[];
    const add=(to,group,title,body='')=>out.push({to,group,title,hay:[title,group,body].join(' ').toLowerCase()});
    add('exam/field','Practice','Shuffled field rehearsal','Final review 14 field cases');
    add('progress','Workspace','Course progress','tracker unfinished checklist milestones');
    for(const [key] of tools)add(key,'Workspace',pageLabels[key],key==='resources'?essentials:'');
    library.index(add);
    for(const [id,p] of Object.entries(FIELD.topSections))add(id,'Study plan',p.title,p.markdown);
    for(const st of FIELD.stages){
      add(st.id,'Objectives',st.title,st.introMarkdown);
      add(st.checkpoint.id,'Checkpoint',st.checkpoint.title,st.checkpoint.markdown);
      for(const f of st.modules){
        for(const item of [...f.skills,f.lab,f.case])add(item.id,'Module '+FIELD_MOD_TO_UNIFIED[f.id]+' · '+f.code,item.title,item.markdown||item.prompt);
      }
    }
    for(const m of COURSE.modules){
      const group='Module '+m.id;
      add(moduleRoute(m.id),group,m.title,JSON.stringify([m.scenario,m.concepts,m.failureModes]));
      add(moduleRoute(m.id,'quiz'),group+' · Case',m.quiz.question,m.quiz.scenario);
      m.codeExamples.forEach(c=>add(moduleRoute(m.id,'code'),group+' · '+c.language,c.title,c.code));
    }
    for(const [mode,list] of [['animated',DIAGRAMS.animatedCatalog],['simulators',DIAGRAMS.catalog],['fieldsvgs',DIAGRAMS.fieldSvgs]])
      list.forEach(d=>add('diagrams/'+mode+'/'+d.id,'Diagrams',d.title,d.desc||d.moduleLabel||''));
    COURSE.decisionMatrix.forEach((r,i)=>add('matrix/'+i,'Decision matrix',r.requirement,r.choose));
    window.AI103_TEACH?.index(add);
    reference.forEach(([word,name,desc,id])=>add(id,'Terminology',word+' · '+name,desc));
    return out;
  }
  let searchIndex;
  function renderSearchResults(query){
    searchIndex??=buildIndex();
    const q=query.trim().toLowerCase();
    const terms=q?q.split(/\s+/):[];
    const hits=searchIndex.filter(x=>terms.every(t=>x.hay.includes(t)));
    const score=x=>{
      const tl=x.title.toLowerCase();
      if(tl.startsWith(q))return 3;
      if(tl.includes(q))return 2;
      if(terms.every(t=>tl.includes(t)))return 1;
      return 0;
    };
    if(q)hits.sort((a,b)=>score(b)-score(a));
    $('search-modal-results').innerHTML=hits.length?hits.slice(0,q?50:10).map(h=>`<a class="search-hit" href="#${h.to}"><span class="search-hit-meta">${escapeHtml(h.group)}</span><span>${escapeHtml(h.title)}</span></a>`).join(''):'<p class="empty">No matches. Try a service name or another keyword.</p>';
  }


  function renderCodeCard(mount, item, uid) {
    let highlightOn = true;
    let copyTimer = null;

    function draw() {
      const lines = item.code.split("\n");
      const hlSet = new Set(highlightOn && item.highlightLines ? item.highlightLines : []);

      mount.innerHTML = `
        <div class="code-card">
          <div class="code-header">
            <div class="code-title">
              <span class="lang-pill">${escapeHtml(item.language)}</span>
              <span>${escapeHtml(item.title)}</span>
            </div>
            <div class="code-actions">
              ${item.highlightLines ? `<button class="code-btn ${highlightOn ? "active" : ""}" id="${uid}-hl">Exam Key Lines</button>` : ""}
              <button class="code-btn" id="${uid}-copy">Copy code</button>
            </div>
          </div>
          ${item.examNote && highlightOn ? `<div style="padding:8px 14px;background:rgba(223,177,91,0.08);border-bottom:1px solid rgba(223,177,91,0.2);font-size:12.5px;color:var(--accent-amber);"><strong>Exam Takeaway:</strong> ${escapeHtml(item.examNote)}</div>` : ""}
          <div class="code-body">
            ${lines.map((ln, idx) => {
              const lnNum = idx + 1;
              return `<div class="code-line ${hlSet.has(lnNum) ? "exam-highlight" : ""}"><span class="line-num">${lnNum}</span><span class="line-code">${highlightSyntax(ln, item.language)}</span></div>`;
            }).join("")}
          </div>
        </div>
      `;

      const copyBtn = mount.querySelector(`#${uid}-copy`);
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(item.code);
          copyBtn.textContent = "Copied ✓";
          clearTimeout(copyTimer);
          copyTimer = setTimeout(() => {
            if (copyBtn.isConnected) copyBtn.textContent = "Copy code";
          }, 1500);
        } catch {
          const range = document.createRange();
          range.selectNodeContents(mount.querySelector(".code-body"));
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          notify("Clipboard access unavailable. Copy the selected code manually.");
        }
      };

      const hlBtn = mount.querySelector(`#${uid}-hl`);
      if (hlBtn) {
        hlBtn.onclick = () => {
          highlightOn = !highlightOn;
          draw();
        };
      }
    }

    draw();
  }


  function renderCourseTable(tableObj) {
    return `
      <div class="table-wrap">
        <table class="course-table">
          <thead>
            <tr>${tableObj.headers.map(h => `<th>${formatInline(h)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${tableObj.rows.map(row => `<tr>${row.map((cell, i) => `<td>${i === 0 ? `<strong>${formatInline(cell)}</strong>` : formatInline(cell)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(str) {
    const safe = escapeHtml(str);
    return safe.replace(
      /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g,
      (token) => {
        if (token.startsWith("`") && token.endsWith("`")) {
          return `<code>${token.slice(1, -1)}</code>`;
        }
        if (token.startsWith("**") && token.endsWith("**")) {
          return `<strong>${formatInlineRaw(token.slice(2, -2))}</strong>`;
        }
        if (token.startsWith("*") && token.endsWith("*")) {
          return `<em>${formatInlineRaw(token.slice(1, -1))}</em>`;
        }
        const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (m) {
          const label = formatInlineRaw(m[1]);
          const url = m[2];
          if (url.startsWith("#")) {
            return `<a href="${url}" data-internal-hash="${url.slice(1)}">${label}</a>`;
          }
          if (url === "Progress.md" || url === "AI-103.md" || /^labs\/(?:README\.md|rehearsal\.py|release_gate\.py|smoke\.py|requirements-core\.txt)$/.test(url)) {
            return `<a href="${url}" download>${label}</a>`;
          }
          if (/^(?:https?:\/\/|labs\/|diagrams\/)/.test(url)) {
            return `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
          }
          return label;
        }
        return token;
      }
    );
  }

  function formatInlineRaw(safeSlice) {
    return safeSlice.replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function highlightSyntax(line, lang) {
    const escaped = escapeHtml(line);
    if (lang === "bash") {
      if (/^\s*#/.test(escaped)) return `<span class="tok-com">${escaped}</span>`;
      return escaped.replace(
        /(&quot;[^&]*&quot;|--[a-zA-Z0-9-]+|\b(?:az|pip|python|source|echo|export)\b)/g,
        (m) => {
          if (m.startsWith("&quot;")) return `<span class="tok-str">${m}</span>`;
          if (m.startsWith("--")) return `<span class="tok-fn">${m}</span>`;
          return `<span class="tok-kw">${m}</span>`;
        }
      );
    }
    if (lang === "yaml" || lang === "json") {
      if (/^\s*#/.test(escaped)) return `<span class="tok-com">${escaped}</span>`;
      return escaped.replace(
        /(&quot;[^&]*&quot;(?=\s*:)|&quot;[^&]*&quot;|^[ \t]*[a-zA-Z0-9_-]+(?=:)|\b(?:true|false|null)\b|\b\d+(?:\.\d+)?\b)/g,
        (m, _g, offset, full) => {
          if (m.startsWith("&quot;")) {
            const after = full.slice(offset + m.length);
            return /^\s*:/.test(after)
              ? `<span class="tok-fn">${m}</span>`
              : `<span class="tok-str">${m}</span>`;
          }
          if (m === "true" || m === "false" || m === "null") {
            return `<span class="tok-kw">${m}</span>`;
          }
          if (/^\d/.test(m)) return `<span class="tok-num">${m}</span>`;
          return `<span class="tok-fn">${m}</span>`;
        }
      );
    }
    const commentIdx = findPythonCommentStart(escaped);
    const codePart = commentIdx >= 0 ? escaped.slice(0, commentIdx) : escaped;
    const comPart = commentIdx >= 0 ? `<span class="tok-com">${escaped.slice(commentIdx)}</span>` : "";

    const formattedCode = codePart.replace(
      /(&quot;(?:[^&]|&(?!quot;))*&quot;|'[^']*'|@[a-zA-Z0-9_.]+|\b(?:import|from|as|def|async|await|class|return|if|elif|else|for|in|try|except|raise|with|not|and|or|True|False|None)\b|\b\d+(?:\.\d+)?\b)/g,
      (m) => {
        if (m.startsWith("&quot;") || m.startsWith("'")) return `<span class="tok-str">${m}</span>`;
        if (m.startsWith("@")) return `<span class="tok-dec">${m}</span>`;
        if (/^\d/.test(m)) return `<span class="tok-num">${m}</span>`;
        return `<span class="tok-kw">${m}</span>`;
      }
    );

    return formattedCode + comPart;
  }

  function findPythonCommentStart(escapedLine) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < escapedLine.length; i++) {
      const ch = escapedLine[i];
      if (ch === "'" && !inDouble) inSingle = !inSingle;
      else if (escapedLine.slice(i, i + 6) === "&quot;" && !inSingle) {
        inDouble = !inDouble;
        i += 5;
      } else if (ch === "#" && !inSingle && !inDouble) {
        return i;
      }
    }
    return -1;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
