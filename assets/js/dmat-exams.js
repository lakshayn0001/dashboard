/* global dmatCore, dmatCases */
(() => {
  'use strict';
  const screen = document.getElementById('screen');
  const sections = ['Figure sequences','Mathematical equations','Latin squares','General Academic Module'];
  const topics = ['Numbers & rules','Science & engineering','Business','Studies & arguments'];
  const minutes = [25,25,25,90];
  const letters = 'ABCDEF';
  const pad = n => String(n).padStart(2,'0');
  const paperName = p => 'Exam '+pad(p+1);
  const markup = list => list.join('');
  const escape = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const keys = p => 'dashboard_dmat_exam_v1_'+p;
  const saved = dmatCore.map((_,p)=>{
    try { return JSON.parse(localStorage.getItem(keys(p))); }
    catch { document.getElementById('storage').hidden=false; return null; }
  });
  let paper, run, section, pos, timed=true, view='home';
  function save() {
    saved[paper]=run;
    try { localStorage.setItem(keys(paper),JSON.stringify(run)); }
    catch { document.getElementById('storage').hidden=false; }
  }

  function academic(raw,p) {
    // Stable answer order even when resuming in a new tab.
    let seed = 6324+p;
    return raw.trim().split('\n\n').flatMap((block,k)=>{
      const [title,source,...lines] = block.split('\n');
      const [passage,...table] = source.split('~');
      return lines.map(line=>{
        const [prompt,key,b,c,d,reason] = line.split('|').map(s=>s.trim());
        const options=[key,b,c,d];
        for (let i=3;i>0;i--) {
          seed = (Math.imul(seed,1664525)+1013904223)>>>0;
          const j=Math.floor(seed/4294967296*(i+1));
          [options[i],options[j]]=[options[j],options[i]];
        }
        return {title,passage,table,prompt,options,topic:topics[Math.floor(k/3)],
          key:[letters[options.indexOf(key)]],steps:[reason]};
      });
    });
  }
  const papers = dmatCore.map((core,p)=>[...core,academic(dmatCases[p],p)]);
  const current = () => papers[paper][section];
  const response = i => run.answers[section][i] || [];
  const complete = (q,i) => q.key.every((_,j)=>response(i)[j]);
  const correct = (q,i) => q.key.every((x,j)=>x===response(i)[j]);
  const count = predicate => current().filter(predicate).length;
  const review = () => section < run.done;
  function button(action,text,cls='',extra='') {
    return `<button type="button" data-action="${action}" class="${cls}" ${extra}>${text}</button>`;
  }
  function display(html) {
    screen.innerHTML=html;
    window.scrollTo(0,0);
    screen.querySelector('h1')?.focus({preventScroll:true});
  }
  function bar(text,action='home',back='All exams') {
    return `<div class="bar">${button(action,'← '+back,'link')}<span>${text}</span></div>`;
  }
  function home() {
    view='home';
    display(`<div class="bar"><a href="dmat.html">← dMAT course</a><span>Core + General Academic</span></div>
      <div class="hero"><div>
      <span class="eyebrow">dMAT &nbsp; / &nbsp; Extreme difficulty</span>
      <h1 tabindex="-1">Practice exams</h1>
      <p>Five original papers. Each includes 120 questions, worked solutions and a score for each section.</p></div>
      <div class="mode">${[true,false].map(m=>button('mode:'+Number(m),m?'Timed':'Untimed','',`aria-pressed="${timed===m}"`)).join('')}</div></div>
      <div class="schedule">${markup(sections.map((name,s)=>`<div><b>${minutes[s]} min</b><span>${name} · ${papers[0][s].length}</span></div>`))}</div>
      <p class="note">${timed?'165 minutes of work. Start each section separately. A running clock continues if you leave.':'Take as long as you need. The times above are pacing targets.'} Allow a 30-minute break after Core. Saved attempts keep their original mode.</p>
      <div class="list">${markup(saved.map((r,p)=>{
        const finished=r?.done===4;
        const status=!r?'Ready to start':finished ? `${r.scores.reduce((a,b)=>a+b,0)} / 120 correct` :
          r.active ? `${sections[r.done]} · ${r.deadline && r.deadline<=Date.now()?'Time up':'In progress'}` :
          `${r.done} of 4 sections submitted`;
        return `<article class="row">
          <div class="number">${pad(p+1)}</div>
          <div class="grow"><h2>${paperName(p)} ${r?`<small>${r.timed?'Timed':'Untimed'}</small>`:''}</h2>
          <div class="muted">${status}</div></div>
          <div class="ticks" aria-label="${r?.done||0} sections submitted">${markup(sections.map((_,s)=>`<i class="${r?.done>s?'filled':''}"></i>`))}</div>
          ${button('open:'+p,finished?'Results':r?'Resume':'Start exam','primary')}</article>`;
      }))}</div>
      <p class="note">Progress is saved in this browser. Each complete correct response earns one point. No penalties or partial credit. Practice scores are raw counts with no official scale conversion.</p>`);
  }
  function open(p) {
    paper=p;
    run=saved[p];
    if (!run) return start();
    if (run.active) {
      section=run.done;
      pos=run.pos;
      question();
    } else summary();
  }
  function start() {
    run={done:0,active:false,timed,answers:[{},{},{},{}],flags:[{},{},{},{}],scores:[],totals:[]};
    begin();
  }
  function begin() {
    section=run.done;
    run.active=true;
    pos=run.pos=0;
    run.deadline=run.timed ? Date.now()+minutes[section]*60000 : null;
    save();
    question();
  }
  function submit(expired=false) {
    run.scores.push(count(correct));
    run.totals.push(count(complete));
    run.done++;
    run.active=false;
    run.deadline=null;
    save();
    summary(expired);
  }
  function summary(expired=false) {
    view='summary';
    const total=run.scores.reduce((a,b)=>a+b,0);
    const finished=run.done===4;
    display(bar(paperName(paper)+' · '+(run.timed?'Timed':'Untimed'))+`
      <div class="hero"><div><div class="eyebrow">${expired?'Time up · ':''}${finished?'Exam complete':'Section submitted'}</div>
      <h1 tabindex="-1">${total} / ${run.done===4?120:run.done*20} correct</h1>
      <p>${finished?'Choose a section to review your answers.':run.done===3?'Core complete. Take a 30-minute break before starting the General Academic Module.':'The next section starts when you’re ready.'}</p></div>
      ${finished?button('retry','Retake exam'):button('begin','Start '+sections[run.done]+' →','primary')}</div>
      <div class="list">${markup(sections.map((name,s)=>`<article class="row">
      <div class="grow"><h2>${name}</h2><div class="muted">${s<run.done?`${run.totals[s]} answered · ${papers[paper][s].length-run.totals[s]} incomplete` : minutes[s]+' min · Upcoming'}</div></div>
      ${s<run.done?`<strong>${run.scores[s]} / ${papers[paper][s].length}</strong>${button('review:'+s,'Review')}`:''}</article>`))}</div>
      <p class="note">A point requires the full answer. These raw counts do not predict your scaled dMAT score.</p>`);
  }
  function clock() {
    if (!['question','confirm'].includes(view) || review() || !run.deadline) return false;
    const left=Math.ceil((run.deadline-Date.now())/1000);
    if (left<=0) { submit(true); return true; }
    const el=document.getElementById('timer');
    if (el) {
      el.textContent=pad(Math.floor(left/60))+':'+pad(left%60);
      el.classList.toggle('urgent',left<=120);
    }
    return false;
  }
  function figure([a,b,angle,fill]) {
    const x=i=>i%5*20+10, y=i=>Math.floor(i/5)*20+10;
    const label=(i)=>'row '+(1+Math.floor(i/5))+', column '+(1+i%5);
    return `<svg viewBox="0 0 100 100" role="img" aria-label="Triangle ${label(a)} pointing ${['up','up right','right','down right','down','down left','left','up left'][angle]}, ${['white','grey','black'][fill]} disc ${label(b)}">
      <path stroke="#c7cdd3" stroke-width="0.9" d="M20 0v100 M40 0v100 M60 0v100 M80 0v100 M0 20h100 M0 40h100 M0 60h100 M0 80h100"/>
      <path transform="translate(${x(a)} ${y(a)}) rotate(${angle*45})" d="M0 -9L7 6L0 3L-7 6Z" fill="#1356ab"/>
      <circle cx="${x(b)}" cy="${y(b)}" r="6.6" stroke="#182233" stroke-width="1.7" fill="${['#fff','#939ba6','#182233'][fill]}"/>
    </svg>`;
  }
  function choices(values,j=0,pictures=false) {
    return `<div class="options ${pictures?'pictures':section===2?'alphabet':''}">${markup(values.map((value,i)=>{
      const id=letters[i], selected=response(pos)[j]===id;
      const answer=review() && current()[pos].key[j]===id;
      return button('choose:'+j+':'+id,`<b>${id}</b>${pictures?figure(value):escape(value)}`,
        answer?'right':selected?(review()?'wrong':'chosen'):'',`aria-pressed="${selected}" ${review()?'disabled':''}`);
    }))}</div>`;
  }
  function task(q) {
    if (section===0) return `<h2>Choose both missing frames</h2>
      <details><summary>Movement and colour rules</summary>One shape follows the outer or inner square ring. The other moves straight or diagonally, reflecting at walls with leftover steps. Moves and 45° turns can be constant, alternate or grow by one step. Disc fills cycle through two or three shades, sometimes in pairs.</details>
      <div class="frames">${markup(q.frames.map((f,i)=>`<div>${figure(f)}${i+1}</div>`))}</div>
      ${markup(q.choices.map((a,j)=>`<h3>Frame ${j+5}</h3>${choices(a,j,true)}`))}`;
    if (section===1) return `<h2>Solve for all four letters</h2><p>Use whole numbers from 1 to 20. Values may repeat.</p>
      <div class="math">${q.lines.map(escape).join('<br>')}</div>
      <div class="inputs">${markup(q.key.map((_,j)=>`<label>${letters[j]}<input inputmode="numeric" autocomplete="off" maxlength="2" data-slot="${j}" value="${escape(response(pos)[j]||'')}" ${review()?'disabled':''}></label>`))}</div>`;
    if (section===2) return `<h2>Which letter belongs at the question mark?</h2>
      <p>Each row and column contains A, B, C, D and E exactly once.</p>
      <div class="latin">${markup([...q.grid].map(c=>`<span class="${c==='?'?'target':''}">${c==='.'?'':c}</span>`))}</div>
      ${choices(Array(5).fill(''))}`;
    return `<div class="passage"><div class="eyebrow">${q.topic} · Case ${1+Math.floor(pos/5)} of 12</div>
      <h2>${escape(q.title)}</h2><p>${escape(q.passage)}</p>
      ${q.table.length?`<div class="data"><table>${markup(q.table.map((r,i)=>`<tr>${markup(r.split(',').map(x=>i?`<td>${escape(x)}</td>`:`<th>${escape(x)}</th>`))}</tr>`))}</table></div>`:''}</div>
      <h2>${escape(q.prompt)}</h2>${choices(q.options)}`;
  }
  function solution(q) {
    const format=values=>q.key.map((_,j)=>(section===0?'Frame '+(5+j)+' · ':section===1?letters[j]+' = ':'')+(values[j]||'—')).join('   /   ');
    return `<div class="solution"><h2>${correct(q,pos)?'Correct':complete(q,pos)?'Incorrect':'Incomplete'}</h2>
      <p>Your answer &nbsp; ${escape(format(response(pos)))}</p>
      <strong>Key &nbsp; ${escape(format(q.key))}</strong>
      ${section===2?'<p>Count rows from the top and columns from the left. Each step lists cells forced by the previous steps.</p>':''}
      <ol>${markup(q.steps.map(step=>`<li>${escape(step)}</li>`))}</ol></div>`;
  }
  function palette() {
    document.getElementById('map').innerHTML=`<b>${review()?count(correct)+' correct':count(complete)+' answered'} / ${current().length}</b>
      <div class="grid">${markup(current().map((q,i)=>{
        const state=review()?(correct(q,i)?'right':'wrong'):complete(q,i)?'chosen':'';
        const flag=run.flags[section][i];
        return button('go:'+i,i+1,state+(flag?' flagged':''),`aria-label="Question ${i+1} ${state==='chosen'?'answered':state} ${flag?'flagged':''}" ${pos===i?'aria-current="step"':''}`);
      }))}</div><div class="muted">${review()?'Green = correct · Red = missed':'Green = answered'} · Orange dot = flagged</div>
      ${review()?button('miss','Next missed question','',count(correct)===current().length?'disabled':''):button('finish','Finish section')}`;
  }
  function question() {
    view='question';
    if (clock()) return;
    const q=current()[pos];
    const checking=review();
    display(bar(paperName(paper)+' · '+(checking?'Review':'Section '+(section+1)+' of 4'),checking?'summary':'home',checking?'Results':'All exams')+`
      <div class="heading"><h1 tabindex="-1">${sections[section]}</h1><strong id="timer">${checking?'Review':run.timed?'':'Untimed'}</strong></div>
      <div class="layout"><article class="card"><div class="controls"><b>Question ${pos+1} / ${current().length}</b>
      ${checking?'':button('flag',run.flags[section][pos]?'⚑ Flagged':'⚐ Flag','link')}</div>
      ${task(q)}${checking?solution(q):''}
      <div class="controls bottom">${button('prev','Previous','',pos===0?'disabled':'')}
      ${checking?'':button('clear','Clear','link')}
      ${pos+1<current().length?button('next','Next →','primary'):checking?button('summary','Results','primary'):button('finish','Finish section','primary')}</div>
      </article><aside id="map" class="card"></aside></div>`);
    palette();
    clock();
  }
  function confirmEnd() {
    view='confirm';
    const blanks=current().length-count(complete);
    const flags=current().filter((q,i)=>run.flags[section][i]).length;
    display(bar(sections[section],'back','Return to questions')+`<article class="card">
      <div class="controls"><h1 tabindex="-1">Submit section?</h1><strong id="timer"></strong></div>
      <p>${blanks} incomplete · ${flags} flagged. Submission locks this section and reveals the solutions.</p>
      <div class="controls bottom">${button('back','Keep working')}${button('submit','Submit section','primary')}</div></article>`);
    clock();
  }
  screen.addEventListener('input',e=>{
    if (!e.target.matches('[data-slot]') || clock() || review()) return;
    const el=e.target;
    el.value=el.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,2);
    if (+el.value>20) el.value=el.value[0];
    (run.answers[section][pos]??=[])[el.dataset.slot]=el.value;
    save();
    palette();
  });
  screen.addEventListener('click',e=>{
    const el=e.target.closest('[data-action]');
    if (!el || clock()) return;
    const [act,n,value]=el.dataset.action.split(':');
    switch (act) {
      case 'home': return home();
      case 'mode': timed=!!+n; return home();
      case 'open': return open(+n);
      case 'begin': return begin();
      case 'summary': return summary();
      case 'review': section=+n; pos=0; return question();
      case 'retry':
        view='retry';
        return display(bar(paperName(paper),'summary','Results')+`<article class="card"><h1 tabindex="-1">Replace this result?</h1>
          <p>Starting again replaces the saved answers and score for this exam. The questions stay the same.</p>
          <div class="controls bottom">${button('restart:1','Start timed','primary')}${button('restart:0','Start untimed')}</div></article>`);
      case 'restart': timed=!!+n; return start();
      case 'finish': return confirmEnd();
      case 'submit': return submit();
      case 'back': return question();
      case 'miss':
        do { pos=(pos+1)%current().length; } while (correct(current()[pos],pos));
        return question();
      case 'choose':
        if (review()) return;
        (run.answers[section][pos]??=[])[+n]=value;
        for (const option of el.parentNode.children) {
          option.classList.toggle('chosen',option===el);
          option.setAttribute('aria-pressed',option===el);
        }
        save();
        return palette();
      case 'flag':
        run.flags[section][pos]=!run.flags[section][pos];
        el.textContent=run.flags[section][pos]?'⚑ Flagged':'⚐ Flag';
        save();
        return palette();
      case 'clear': delete run.answers[section][pos]; break;
      case 'next': pos++; break;
      case 'prev': pos--; break;
      case 'go': pos=+n; break;
      default: return;
    }
    if (!review()) { run.pos=pos; save(); }
    question();
  });
  window.addEventListener('storage',e=>{
    const p=papers.findIndex((_,i)=>keys(i)===e.key);
    if (p<0) return;
    saved[p]=JSON.parse(e.newValue);
    if (view==='home' || p===paper) home();
  });
  setInterval(clock,500);
  home();
})();
