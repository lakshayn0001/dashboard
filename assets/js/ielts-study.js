/* global ieltsLessons */
(() => {
  'use strict';

  const root = document.getElementById('ielts-study');
  const key = 'dashboard_ielts_study_v1';
  const total = ieltsLessons.reduce((n,g)=>n+g.lessons.length,0);
  const sampleUrl = 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test';
  const formatUrl = 'https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-';
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const wordCount = text => text.trim().split(/\s+/).filter(Boolean).length;
  const normal = text => text.trim().toLowerCase().replace(/\s+/g,' ');
  const id = (group,number) => group+'-'+number;
  const list = (items,fn) => items.map(fn).join('');
  let saved = {};
  let canSave = true;
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; }
  catch { canSave=false; }
  const done = saved.done || {};
  const notes = saved.notes || {};
  let group = ieltsLessons[saved.group] ? saved.group : 0;
  let number = ieltsLessons[group].lessons[saved.number] ? saved.number : 0;
  let voice = null;
  const current = () => ieltsLessons[group].lessons[number];

  function save() {
    try {
      localStorage.setItem(key,JSON.stringify({group,number,done,notes}));
      canSave = true;
    } catch { canSave=false; }
    root.querySelector('[data-storage]').textContent = canSave
      ? 'Progress and drafts stay in this browser.'
      : 'Storage unavailable. Changes last only while this page stays open.';
  }

  function renderTable(rows) {
    return `<div class="study-table"><table>${list(rows,(row,i)=>
      `<tr>${list(row,(cell,j)=>i && j ? `<td>${esc(cell)}</td>` : `<th scope="${i?'row':'col'}">${esc(cell)}</th>`)}</tr>`)}</table></div>`;
  }

  function checkFields([prompt,options],i) {
    const choices = options ? list(options,(answer,k)=>
      `<label><input type="radio" name="answer-${i}" value="${k}"><span>${esc(answer)}</span></label>`) :
      `<input type="text" autocomplete="off" spellcheck="false" aria-label="Answer ${i+1}" placeholder="Your answer">`;
    return `<fieldset><legend>${i+1}. ${esc(prompt)}</legend>${choices}<p class="feedback" hidden></p></fieldset>`;
  }

  function render() {
    const g = ieltsLessons[group], lesson = current();
    const draft = notes[id(group,number)] || '';
    const next = g.lessons[number+1] || ieltsLessons[group+1]?.lessons[0];
    const source = group < 4 ? g.name.toLowerCase() : 'writing';
    const spoken = g.name==='Speaking';
    root.innerHTML = `
      <div class="study-top">
        <div class="study-switch" role="group" aria-label="Choose a subject">
          ${list(ieltsLessons,(item,k)=>`<button type="button" data-group="${k}" aria-pressed="${k===group}">${item.name}</button>`)}
        </div>
        <div class="study-progress"><span data-count></span><progress max="${total}" aria-label="Lessons completed"></progress></div>
      </div>
      <div class="study-layout">
        <aside>
          <p class="study-label">${g.name} lessons</p>
          <div class="study-lessons">
            ${list(g.lessons,(item,k)=>`<button type="button" data-number="${k}" ${k===number?'aria-current="step"':''}><span></span>${esc(item.title)}</button>`)}
          </div>
          <div class="study-guide">
            <strong>${g.format}</strong><p>${g.guide}</p>
            <a href="${formatUrl+source}" target="_blank" rel="noopener noreferrer">IELTS ${group<4?g.name:'Writing'} format ↗</a>
            <a href="${sampleUrl}" target="_blank" rel="noopener noreferrer">Official sample questions ↗</a>
          </div>
        </aside>
        <article class="study-page" aria-labelledby="study-title">
          <p class="study-label">${g.name} &nbsp; / &nbsp; Lesson ${number+1} of ${g.lessons.length}</p>
          <h2 tabindex="-1" id="study-title">${esc(lesson.title)}</h2>
          <p>${esc(lesson.method)}</p>
          ${lesson.example?`<div class="study-example"><b>Example</b><p>${esc(lesson.example)}</p></div>`:''}
          ${lesson.passage?`<div class="study-passage">${esc(lesson.passage)}</div>`:''}
          ${lesson.table?renderTable(lesson.table):''}
          ${lesson.audio?`<div class="study-audio">
            <button type="button" data-play-lesson>▶ &nbsp; Play listening drill</button>
            <span role="status" data-listen>Preview both questions before playing.</span>
            <details><summary>Read transcript</summary><p>${esc(lesson.audio)}</p></details></div>`:''}
          <form class="study-quiz">
            <h3>Check your understanding</h3>
            ${list(lesson.checks,checkFields)}
            <div class="study-actions"><button type="submit">Check answers</button><span role="status" data-score></span></div>
          </form>
          <div class="study-task">
            <h3>Try it yourself</h3>
            <p>${esc(lesson.drill)}</p>
            <label for="study-notes">${spoken?'Speaking notes':'Your draft'}</label>
            <textarea id="study-notes" rows="${lesson.min?10:3}">${esc(draft)}</textarea>
            <div class="study-actions study-meta"><span data-words></span><span data-storage></span></div>
            <details><summary>${lesson.min?'Compare with a full model answer':'Compare with an example'}</summary>
              <p class="study-model">${esc(lesson.model)}</p>
              ${lesson.review?`<div class="study-example"><b>Review</b><p>${esc(lesson.review)}</p></div>`:''}
            </details>
          </div>
          <div class="study-actions study-end">
            <label><input type="checkbox" data-done> Lesson complete</label>
            <button class="study-next" type="button" data-next>${next?'Next lesson →':'Review progress ↑'}</button>
          </div>
          <a class="study-practice" href="#ielts-app" data-papers="${source}">Go to ${group<4?g.name:'Writing'} practice →</a>
        </article>
      </div>`;
    updateProgress();
    updateDraft();
    save();
  }

  function updateProgress() {
    const count = Object.values(done).filter(Boolean).length;
    root.querySelector('progress').value=count;
    root.querySelector('[data-count]').textContent=count+' / '+total+' complete';
    root.querySelector('[data-done]').checked=!!done[id(group,number)];
    root.querySelectorAll('[data-number]').forEach((btn,k)=>{
      const complete=!!done[id(group,k)];
      btn.dataset.finished=String(complete);
      btn.querySelector('span').textContent=complete?'✓':String(k+1).padStart(2,'0');
      btn.setAttribute('aria-label',ieltsLessons[group].lessons[k].title+(complete?', completed':''));
    });
  }

  function updateDraft() {
    const n=wordCount(root.querySelector('#study-notes').value);
    const min=current().min;
    root.querySelector('[data-words]').textContent = n+(n===1?' word':' words')+
      (min ? (n>=min?' · Target met':' · '+(min-n)+' more to reach '+min) : '');
  }

  function stopAudio() {
    if (!voice) return;
    voice=null;
    window.speechSynthesis.cancel();
    root.querySelector('[data-play-lesson]').textContent='▶  Replay drill';
    root.querySelector('[data-listen]').textContent='Playback stopped.';
  }

  function playAudio() {
    if (voice) return stopAudio();
    const status = root.querySelector('[data-listen]');
    const button = root.querySelector('[data-play-lesson]');
    const fallback = 'Audio unavailable. Open the transcript to continue.';
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent=fallback;
      return;
    }
    if (document.querySelector('#ielts-app [data-clock]')) {
      status.textContent='Finish or leave the timed paper before playing a drill.';
      return;
    }
    const utterance = new SpeechSynthesisUtterance(current().audio);
    voice=utterance;
    utterance.lang='en-GB';
    utterance.rate=0.94;
    const end = message=>{
      if (voice!==utterance) return;
      voice=null;
      status.textContent=message;
      button.textContent='▶  Replay drill';
    };
    utterance.onend=()=>end('Finished. Check the cues in the transcript.');
    utterance.onerror=()=>end(fallback);
    button.textContent='■  Stop';
    status.textContent='Playing with your device’s voice…';
    try { window.speechSynthesis.speak(utterance); }
    catch { end(fallback); }
  }

  function openLesson(g,n) {
    stopAudio();
    group=g;
    number=n;
    render();
    root.querySelector('h2').focus({preventScroll:true});
    const target = window.innerWidth < 760 ? root.querySelector('article') : root;
    target.scrollIntoView({block:'start'});
  }

  function openGroup(g) {
    const first = ieltsLessons[g].lessons.findIndex((_,k)=>!done[id(g,k)]);
    openLesson(g,first<0?0:first);
  }

  root.addEventListener('click',e=>{
    const button=e.target.closest('button, a');
    if (!button) return;
    const data=button.dataset;
    if ('group' in data) openGroup(Number(data.group));
    else if ('number' in data) openLesson(group,Number(data.number));
    else if ('playLesson' in data) playAudio();
    else if ('papers' in data) {
      stopAudio();
      const paper=document.getElementById('papers-'+data.papers);
      button.hash=paper?'#'+paper.id:'#ielts-app';
    } else if ('next' in data) {
      if (number+1<ieltsLessons[group].lessons.length) openLesson(group,number+1);
      else if (group+1<ieltsLessons.length) openLesson(group+1,0);
      else {
        const g=ieltsLessons.findIndex((item,i)=>item.lessons.some((_,k)=>!done[id(i,k)]));
        if (g>=0) openGroup(g);
        root.scrollIntoView();
      }
    }
  });

  root.addEventListener('input',e=>{
    if (e.target.id==='study-notes') {
      notes[id(group,number)]=e.target.value;
      updateDraft();
      save();
    } else if (e.target.hasAttribute('data-done')) {
      done[id(group,number)]=e.target.checked;
      updateProgress();
      save();
    } else if (e.target.closest('fieldset')) {
      e.target.closest('fieldset').querySelector('.feedback').hidden=true;
      root.querySelector('[data-score]').textContent='';
    }
  });

  root.addEventListener('submit',e=>{
    e.preventDefault();
    let score=0;
    const fields=root.querySelectorAll('fieldset');
    current().checks.forEach(([,options,answer,why],i)=>{
      const field=fields[i];
      const value=options?field.querySelector(':checked')?.value:normal(field.querySelector('input').value);
      const right=options?Number(value)===answer:answer.includes(value);
      const feedback=field.querySelector('.feedback');
      const keyText=options?options[answer]:answer[0];
      feedback.hidden=false;
      feedback.dataset.correct=String(right);
      feedback.textContent=!value?'Try this question first.':(right?'Correct. ':'Answer: '+keyText+'. ')+why;
      if (right) score++;
    });
    root.querySelector('[data-score]').textContent=score+' / '+fields.length+' correct';
  });

  document.getElementById('ielts-app').addEventListener('click',e=>{
    if (e.target.closest('[data-start]')) stopAudio();
    const link=e.target.closest('[data-study-module]');
    if (!link) return;
    const g=ieltsLessons.findIndex(item=>item.name.toLowerCase()===link.dataset.studyModule);
    if (g>=0) openGroup(g);
  });
  window.addEventListener('pagehide',stopAudio);
  render();
})();
