// One searchable collection feeds the library, the lesson tabs and global search.
window.createCourseLibrary = ({course, icon, escapeHtml: esc, notify}) => {
  const {videos, modules, extras} = window.AI103_MATERIALS;
  const player = window.AI103_VIDEO;
  const key = 'ai103_media_v1';
  const number = n => String(n).padStart(2,'0');
  const time = n => number(Math.floor(n/60))+':'+number(n%60);
  const lesson = id => course.modules.find(m => m.id === id);
  const guide = id => modules.find(item => item.module === id);
  const byId = id => videos.find(v => v.id === id);
  const sourceName = v => v.ep ? 'AI-103 · Episode '+v.ep : 'Microsoft session';
  const navTitle = {videos:'Videos',github:'GitHub',learn:'Learn & practice'};
  const resources = type => [
    ...modules.map(item => ({
      module:item.module, title:type === 'github' ? item.repoLabel : item.learnLabel,
      url:type === 'github' ? item.repo : item.learn, note:item.apply
    })),
    ...extras.filter(x => x.type === type)
  ];
  function readRecord() {
    let data;
    try { data = JSON.parse(localStorage.getItem(key) || '{}'); } catch { /* session only */ }
    const list = value => new Set(Array.isArray(value) ? value.filter(byId) : []);
    return {
      watched:list(data?.watched), saved:list(data?.saved),
      last:byId(data?.last)?.id, offsets:Object.fromEntries(
        Object.entries(data?.offsets || {}).filter(([id,n])=>byId(id)&&Number.isSafeInteger(n)&&n>0))
    };
  }
  let record = readRecord(), warned = false;
  const save = () => {
    try {
      localStorage.setItem(key,JSON.stringify({...record,watched:[...record.watched],saved:[...record.saved]}));
    } catch {
      if (!warned) notify('Video history is available only in this tab.');
      warned = true;
    }
  };
  window.addEventListener('storage', e => { if (e.key === key) record = readRecord(); });

  function index(add) {
    for (const v of videos) {
      add('library/'+v.id, 'Video · Module '+v.module, v.title,
        ['YouTube',v.channel,sourceName(v),v.watch,lesson(v.module).shortTitle].join(' '));
    }
    for (const type of ['github','learn']) for (const r of resources(type)) {
      add('library/'+type+(r.module?'/'+r.module:''), navTitle[type]+(r.module?' · Module '+r.module:''),
        r.title, [r.url,r.note,r.module && lesson(r.module).shortTitle].join(' '));
    }
  }
  function referenceLink(type, title, url) {
    const label = type === 'github' ? 'GitHub' : 'Microsoft Learn';
    return `<a class="media-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
      <span class="source-icon">${icon(type==='github'?'code':'book',19)}</span>
      <span><small>${label}</small><strong>${esc(title)}</strong></span>${icon('external',16)}</a>`;
  }
  function render(main,section,part) {
    const mode = section === 'github' || section === 'learn' ? section : 'videos';
    const current = byId(section) || byId(record.last) || videos[0];
    const counts = {videos:videos.length,github:resources('github').length,learn:resources('learn').length};
    main.innerHTML = `<div class="content-container media-page">
      <div class="hero-eyebrow">AI-103 · Study library</div>
      <h1>Videos &amp; resources</h1>
      <nav class="module-tabs" aria-label="Resource type">
        ${Object.entries(navTitle).map(([key,label])=>`<a class="mod-tab-btn ${key===mode?'active':''}"
        href="#library${key==='videos'?'':'/'+key}" ${mode===key?'aria-current="page"':''}>${label} <span>${counts[key]}</span></a>`).join('')}
      </nav>
      <div id="media-host"></div></div>`;
    const host = main.querySelector('#media-host');
    if (mode === 'videos') mount(host, current);
    else directory(host,mode,Number(part));
  }
  function directory(host,type,requested) {
    const github = type === 'github', list = resources(type);
    if (!github) list.sort((a,b) => Number(!!a.module)-Number(!!b.module));
    const pinned = list.find(r => r.module === requested);
    if (pinned) list.unshift(list.splice(list.indexOf(pinned),1)[0]);
    host.innerHTML = `<section class="media-directory">
      <div class="media-tools">
        <label>${icon('search',17)}<input type="search" placeholder="Search ${github?'samples and repositories':'guides and practice tools'}" aria-label="Filter resources"></label>
        <select aria-label="Resource domain"><option value="">All domains</option>
          <option value="general">Course-wide</option>
          ${course.domainMap.map(d=>`<option value="${d.id}">${esc(d.domain)}</option>`).join('')}
        </select>
      </div>
      <p class="media-info">${github?'Read the sample and its prerequisites before running it. Azure deployments can incur charges.':'Use the sandbox to practice the exam controls or choose a guide for your module.'} External resources open in a new tab.</p>
      <div class="resource-count" role="status"></div><div class="resource-grid"></div></section>`;
    const search = host.querySelector('input'), select = host.querySelector('select');
    const draw = () => {
      const items = list.filter(item=>{
        const m = lesson(item.module);
        const domain = m?.domainId || 'general';
        const text = [item.title,item.note,item.url,m?.title,m?'Module '+m.id:'Course-wide'].join(' ');
        return (!select.value || select.value===domain) && matches(text,search.value);
      });
      host.querySelector('.resource-count').textContent = items.length ? items.length+' of '+list.length+' resources' : 'No matches. Try another keyword or domain.';
      host.querySelector('.resource-grid').innerHTML = items.map(r=>{
        const m = lesson(r.module);
        const origin = github ? r.url.split('/').slice(3,5).join('/') : new URL(r.url).hostname;
        return `<article class="resource-entry ${r===pinned?'is-pinned':''}">
          <div class="resource-context">${m?'Module '+number(m.id):'Course-wide'}</div>
          <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ${icon('external',16)}</a>
          <small>${esc(origin)}</small><p>${esc(r.note)}</p>
          ${m?`<a href="#module/${m.id}/media">${icon('play',15)} Module ${m.id} videos ${icon('right',14)}</a>`:''}
        </article>`;
      }).join('');
    };
    search.oninput = select.onchange = draw;
    draw();
  }
  function matches(body,query) {
    const lower = body.toLowerCase();
    return query.trim().toLowerCase().split(/\s+/).every(t=>lower.includes(t));
  }
  function lessonView(host,id) {
    const primary = videos.find(v=>v.module === id);
    const last = byId(record.last);
    mount(host,last?.module === id ? last : primary,id);
  }

  function mount(host, initial, moduleId) {
    const scoped = !!moduleId;
    const choices = scoped ? videos.filter(v=>v.module===moduleId) : videos;
    let selected = initial;
    host.className = 'media-area'+(scoped?' in-lesson':'');
    host.innerHTML = `${scoped?`<div class="section-header"><h2 class="section-title">Videos &amp; resources</h2><a href="#library">All videos ${icon('right',15)}</a></div>`:''}
      <div class="media-layout">
        <div class="media-main"></div>
        <aside class="media-queue" aria-label="${scoped?'Lesson videos':'Video playlist'}">
          <div class="queue-heading"><h2>${scoped?'In this module':'Playlist'}</h2><span class="queue-count"></span></div>
          ${scoped?'':`<div class="queue-filters">
            <label>${icon('search',16)}<input type="search" placeholder="Find a video or module" aria-label="Search videos"></label>
            <select aria-label="Filter videos">
              <option value="">All videos</option>
              <option value="series">AI-103 series</option>
              <option value="extra">Additional sessions</option>
              <option value="saved">Saved for later</option>
              <option value="todo">Unwatched</option>
              <option value="done">Watched</option>
              <optgroup label="Module">${course.modules.map(m=>`<option value="${m.id}">${number(m.id)} · ${esc(m.shortTitle)}</option>`).join('')}</optgroup>
            </select>
          </div>`}
          <div class="queue-list" aria-label="Available videos" role="group"></div>
          ${scoped?'':`<div class="queue-footer" role="status"></div>`}
        </aside>
      </div>
      <div class="media-related"></div>`;
    const find = sel => host.querySelector(sel);
    const list = find('.queue-list'), panel = find('.media-main');
    const search = find('input[type=search]'), filter = find('select');
    function visible(v) {
      const f = filter?.value;
      if (f === 'saved' && !record.saved.has(v.id)) return false;
      if ((f === 'series' && !v.ep) || (f === 'extra' && v.ep)) return false;
      if ((f === 'todo' && record.watched.has(v.id)) || (f === 'done' && !record.watched.has(v.id))) return false;
      if (Number(f) && Number(f)!==v.module) return false;
      return matches([v.title,v.channel,v.watch,sourceName(v),'Module '+v.module,lesson(v.module).shortTitle].join(' '),search?.value||'');
    }
    function queue(reveal=false) {
      const oldTop = list.scrollTop;
      const items = choices.filter(visible);
      find('.queue-count').textContent=items.length+' video'+(items.length===1?'':'s');
      if (!scoped) find('.queue-footer').textContent=record.watched.size+' of '+videos.length+' watched · '+record.saved.size+' saved';
      list.innerHTML = items.map(v=>{
        const current = v.id===selected.id;
        const watched = record.watched.has(v.id), saved = record.saved.has(v.id);
        return `<button type="button" class="queue-entry" data-video="${v.id}" ${current?'aria-current="true"':''}>
          <span class="queue-num">${watched?icon('check',16):v.ep?number(v.ep):icon('play',15)}</span>
          <span class="queue-title"><small>${v.ep?'Episode '+v.ep:'Extra'} · Module ${number(v.module)}${watched?' · Watched':''}</small>
          ${esc(v.title)}</span>${saved?icon('bookmark',15):''}</button>`;
      }).join('') || '<div class="queue-empty">No matching videos.<br><button class="sim-btn" data-clear>Show all videos</button></div>';
      list.scrollTop=oldTop;
      const active=list.querySelector('[aria-current]');
      if(reveal && active)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight/3);
    }
    function actionLabels(){
      const saveBtn = find('[data-save]'), doneBtn = find('[data-watched]');
      const saved = record.saved.has(selected.id), watched = record.watched.has(selected.id);
      saveBtn.setAttribute('aria-pressed',String(saved));
      doneBtn.setAttribute('aria-pressed',String(watched));
      saveBtn.innerHTML=icon('bookmark',16)+(saved?'Saved':'Save');
      doneBtn.innerHTML=icon('check',16)+(watched?'Watched':'Mark watched');
      saveBtn.title=saved?'Remove from saved videos':'Save for later';
      doneBtn.title=watched?'Mark as unwatched':'Mark as watched';
    }
    function show(v) {
      selected=v;
      const m=lesson(v.module), item=guide(v.module);
      const offset=record.offsets[v.id]||0;
      const tag=v.ep?'AI-103 · Episode '+v.ep:'Additional session';
      panel.innerHTML=`<article class="video-card">
        <div class="video-stage">
          <button type="button" class="video-poster" aria-label="${offset?'Resume':'Play'} ${esc(v.title)}">
            <span class="poster-tag">${tag}</span>
            <span class="poster-action">${icon('play',28)}</span>
            <strong>${offset?'Resume at '+time(offset):'Play video'}</strong>
            <span class="poster-provider">YouTube · ${esc(v.channel)}</span>
          </button>
        </div>
        <div class="video-message" role="status" hidden></div>
        <div class="video-body">
          <div class="media-byline">${esc(v.channel)} · ${tag}</div>
          <h2 tabindex="-1">${esc(v.title)}</h2>
          <p>${esc(v.watch)}${v.ep===23?' <a href="https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/retired-models" target="_blank" rel="noopener noreferrer">Retired models ↗</a>':''}</p>
          <div class="media-jumps">
            <button data-time="0">${icon('play',14)} Start</button>
            ${v.jumps.map(([start,label])=>`<button data-time="${start}">${esc(label)} <span>${time(start)}</span></button>`).join('')}
          </div>
          <div class="video-actions">
            <button class="sim-btn" data-save></button><button class="sim-btn" data-watched></button>
            ${scoped?'':`<a class="video-lesson" href="#module/${m.id}">Module ${m.id} ${icon('arrow',16)}</a>`}
          </div>
        </div>
      </article>`;
      find('.media-related').innerHTML=`<section class="media-exercise">
        <div class="media-byline">Apply it · Module ${number(m.id)}</div>
        <h3>${esc(m.shortTitle)}</h3>
        <p>${esc(item.apply)}</p>
        <div class="source-row">
          ${referenceLink('github',item.repoLabel,item.repo)}
          ${referenceLink('learn',item.learnLabel,item.learn)}
          <a class="media-source" href="#module/${m.id}/lab">
            <span class="source-icon">${icon('lab',19)}</span><span><small>In this course</small><strong>Practice in the lab</strong></span>${icon('right',16)}</a>
        </div></section>
        <details class="media-help"><summary>About playback and offline study</summary>
          <p>Videos stream from YouTube inside this page when you press play. The player receives this site’s origin. Captions, speed and fullscreen are available through the player when supported. Watch history is stored in this browser separately from course progress.</p>
          <p>If playback is blocked, use the <a href="#module/${m.id}/diagram">local diagrams</a> and <a href="#module/${m.id}/code">code examples</a>. For error 153, open the course via localhost and check your browser’s referrer settings. You can finish every lesson without a YouTube account.</p>
        </details>`;
      const message=find('.video-message');
      function status(kind) {
        const messages={
          local:`<strong>Play videos through the local course server.</strong> On Mac, double-click <code>Start Course.command</code> in the course folder. Or run <code>python3 -m http.server 8765 --bind 127.0.0.1</code> there. If the server is running, <a href="http://localhost:8765/#library/${v.id}">open this video in the local course</a>.`,
          offline:'Video needs an internet connection. Reconnect and press Start, or continue with the offline lesson.',
          referrer:'YouTube did not receive a site origin. Open the course on localhost and check the playback help below.',
          manual:'Press play inside the YouTube player to start.',
          unavailable:'YouTube could not play this video here. Try Start again, choose another session or continue with the offline lesson.'
        };
        message.hidden=!kind;
        message.innerHTML=messages[kind]||'';
      }
      function start(seconds) {
        status('');
        record.last=v.id;
        save();
        player.start({host:find('.video-stage'),video:v,offset:seconds,status,
          remember(seconds) {
            if(seconds>=5)record.offsets[v.id]=seconds;
            else delete record.offsets[v.id];
            save();
          },
          complete() {
            delete record.offsets[v.id];
            record.watched.add(v.id);
            save();actionLabels();queue();
          }
        });
      }
      find('.video-poster').onclick=()=>start(offset);
      panel.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>start(Number(b.dataset.time)));
      function toggle(set) {
        if (set.has(v.id)) set.delete(v.id);
        else set.add(v.id);
        save();actionLabels();queue();
      }
      find('[data-save]').onclick=()=>toggle(record.saved);
      find('[data-watched]').onclick=()=>toggle(record.watched);
      if (location.protocol === 'file:') status('local');
      actionLabels();
    }
    list.onclick=e=>{
      if (e.target.closest('[data-clear]')) {
        search.value='';filter.value='';queue(true);search.focus();return;
      }
      const choice=byId(e.target.closest('[data-video]')?.dataset.video);
      if(!choice)return;
      if(selected.id!==choice.id){
        player.close();
        show(choice);
        queue();
        if(!scoped)history.replaceState(null,'','#library/'+choice.id);
      }
      const focus = find('.video-poster') || find('iframe');
      focus?.focus({preventScroll:true});
      const pos=panel.getBoundingClientRect();
      if(pos.top<64 || pos.top>window.innerHeight/2)panel.scrollIntoView({block:'start'});
    };
    if(!scoped){
      search.oninput=filter.onchange=()=>{queue();list.scrollTop=0};
    }
    show(initial);queue(true);
  }
  return {index, render, lessonView, count:videos.length};
};

