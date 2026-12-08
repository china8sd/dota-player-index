/* 14.0: сравнение с бенчмарками OpenDota по героям, динамика между визитами, разбор смертей */
(function(){
  const $=(s,r=document)=>r.querySelector(s);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=(x,d=0)=>Number.isFinite(x)?x.toFixed(d):'—';
  const aid=()=>String((window.__dpiProfile||{}).account_id||'x');
  const win=m=>(m.player_slot<128)===!!m.radiant_win;

  // ---------- 1. ДИНАМИКА МЕЖДУ ВИЗИТАМИ ----------
  const DK=()=>'dpi-dyn-'+aid()+((window.dpiMode&&window.dpiMode()!=='ranked')?'-'+window.dpiMode():'');
  const readDyn=()=>{try{const a=JSON.parse(localStorage.getItem(DK())||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
  const writeDyn=a=>{try{localStorage.setItem(DK(),JSON.stringify(a.slice(-40)))}catch(e){}};
  function trainStats(){try{const s=JSON.parse(localStorage.getItem('dpi-train-'+aid())||'null');if(!s||!s.tasks)return {att:0,ok:0,done:0};
    let att=0,ok=0,done=0;Object.values(s.tasks).forEach(t=>{const a=t.attempts||[];att+=a.length;ok+=a.filter(x=>x.ok).length;if(t.done)done++});return {att,ok,done}}catch(e){return {att:0,ok:0,done:0}}}
  function snapshot(c){const t=trainStats();return {t:Date.now(),idx:c.index,wr:c.wr,games:c.games,att:t.att,ok:t.ok,done:t.done}}
  function ago(ms){const d=Math.floor(ms/864e5);if(d>=1)return d+' дн. назад';const h=Math.floor(ms/36e5);return h>=1?h+' ч назад':'недавно'}
  function dynBar(c){
    const hist=readDyn(),now=snapshot(c),SAME=30*60*1000;
    let prev=null;
    for(let i=hist.length-1;i>=0;i--){if(now.t-hist[i].t>SAME){prev=hist[i];break}}
    // текущий визит: заменяем свежий снимок, иначе добавляем
    if(hist.length&&now.t-hist[hist.length-1].t<=SAME)hist[hist.length-1]=now;else hist.push(now);
    writeDyn(hist);
    const el=document.createElement('section');el.className='card dynBar';el.id='dynBar';
    if(!prev){el.classList.add('first');el.innerHTML='<b>Мы запомнили твой результат.</b> <span>Зайди через несколько игр — покажем, как изменились индекс, винрейт и тренировки.</span>';return el}
    const d=(a,b,dec,unit)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return '<i>—</i>';const x=b-a,s=x>0.0001?'up':x<-0.0001?'down':'eq';return `<i class="${s}">${num(a,dec)}${unit} → ${num(b,dec)}${unit} <em>${x>0?'+':''}${num(x,dec)}${unit}</em></i>`};
    const dt=now.att-prev.att,dok=now.ok-prev.ok;
    el.innerHTML=`<div class="dynHead"><b>С прошлого визита</b><span>${ago(now.t-prev.t)}</span></div>
      <div class="dynGrid">
        <div><small>Индекс</small>${d(prev.idx,now.idx,0,'')}</div>
        <div><small>Винрейт</small>${d(prev.wr,now.wr,1,'%')}</div>
        <div><small>Тренировки</small><i class="${dt>0?'up':'eq'}">${dt>0?'+'+dt+' попыт.'+(dok>0?' ('+dok+' успешных)':''):'без изменений'}</i></div>
      </div>
      <small class="dynNote">Сравнение идёт с твоим прошлым визитом, при каждом заходе сайт запоминает результат (хранится только в этом браузере).</small>`;
    return el;
  }
  // дописываем в снимок тренировки, сделанные уже после загрузки
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden'||!window.__dpiCurrent)return;const h=readDyn();if(!h.length)return;const t=trainStats();const l=h[h.length-1];l.att=t.att;l.ok=t.ok;l.done=t.done;writeDyn(h)});

  // ---------- 2. РАЗБОР СМЕРТЕЙ ----------
  function deathCard(ms){
    const g=ms.filter(m=>Number.isFinite(m.deaths)&&m.duration>0);if(g.length<10)return null;
    const avg=g.reduce((a,m)=>a+m.deaths,0)/g.length,pm=g.reduce((a,m)=>a+m.deaths/(m.duration/60),0)/g.length;
    if(pm<0.2&&avg<7)return null;
    const el=document.createElement('section');el.className='card deathCard';el.id='deathCard';
    el.innerHTML=`<div class="deathHead"><b>Ты часто умираешь: ${num(avg,1)} раз за игру</b><span>${num(pm,2)} в минуту</span></div>
      <p>После каждой смерти остановись на пару секунд и подумай, <b>почему ты умер именно в этот момент</b> и <b>что мог сделать лучше</b>:</p>
      <ol><li>Зачем я был именно там и почему именно тогда?</li><li>Что я видел на миникарте и что упустил?</li><li>Что можно было сделать иначе: не идти, дождаться команду, использовать TP или защиту, отступить раньше?</li></ol>
      <p class="deathTip">Не пытайся исправить всё сразу: выбери одну повторяющуюся причину смертей и следи только за ней ближайшие 5 игр.</p>
      <button type="button" class="btn secondary" onclick="window.dpiOpenTrain&&window.dpiOpenTrain()">Открыть тренировку</button>`;
    return el;
  }

  // ---------- 3. БЕНЧМАРКИ ----------
  const MET=[['gold_per_min','GPM',m=>m.gold_per_min],['xp_per_min','XPM',m=>m.xp_per_min],['last_hits_per_min','Last hits / мин',m=>m.duration>0?m.last_hits/(m.duration/60):NaN],['hero_damage_per_min','Урон героям / мин',m=>m.duration>0?m.hero_damage/(m.duration/60):NaN]];
  function pctOf(tab,x){
    const t=(tab||[]).filter(r=>Number.isFinite(Number(r.value))&&Number.isFinite(Number(r.percentile))).map(r=>({p:Number(r.percentile)*100,v:Number(r.value)})).sort((a,b)=>a.p-b.p);
    if(!t.length||!Number.isFinite(x))return null;
    if(x<=t[0].v)return Math.max(1,t[0].v>0?t[0].p*Math.max(0,x)/t[0].v:t[0].p);
    for(let i=1;i<t.length;i++)if(x<=t[i].v){const a=t[i-1],b=t[i];return b.v===a.v?b.p:a.p+(b.p-a.p)*(x-a.v)/(b.v-a.v)}
    return 99;
  }
  async function getBench(id){
    const k='dpi-bm-'+id;
    try{const c=JSON.parse(localStorage.getItem(k)||'null');if(c&&Date.now()-c.t<864e5&&c.d)return c.d}catch(e){}
    const r=await window.get('/benchmarks?hero_id='+id,4);const d=r&&r.result?r.result:null;
    if(d)try{localStorage.setItem(k,JSON.stringify({t:Date.now(),d}))}catch(e){}
    return d;
  }
  const col=p=>p<35?'low':p>=65?'high':'mid';
  async function fillBench(box,ms,token){
    const info=window.__dpiHeroInfo||new Map();
    const by={};ms.forEach(m=>{(by[m.hero_id]=by[m.hero_id]||[]).push(m)});
    const heroes=Object.entries(by).sort((a,b)=>b[1].length-a[1].length).slice(0,5);
    await new Promise(r=>setTimeout(r,2500));
    const res=[];
    for(const [id,arr] of heroes){let b=null;try{b=await getBench(id)}catch(e){}res.push({id:Number(id),arr,b})}
    if(token!==aid()||!document.body.contains(box))return;
    const ok=res.filter(r=>r.b);
    if(!ok.length){box.innerHTML='<p class="sub">Не удалось загрузить бенчмарки OpenDota. Попробуй обновить страницу позже.</p>';return}
    const rows=ok.map(r=>({id:r.id,n:r.arr.length,p:MET.map(([k,,f])=>{const vals=r.arr.map(f).filter(Number.isFinite);if(!vals.length)return null;const v=vals.reduce((a,b)=>a+b,0)/vals.length;return pctOf(r.b[k],v)})}));
    const total=MET.map((_,i)=>{let s=0,w=0;rows.forEach(r=>{if(Number.isFinite(r.p[i])){s+=r.p[i]*r.n;w+=r.n}});return w?s/w:null});
    const valid=total.map((p,i)=>({p,i})).filter(x=>Number.isFinite(x.p)).sort((a,b)=>a.p-b.p);
    const weak=valid[0],best=valid[valid.length-1];
    const sum=weak?`<div class="benchSum"><b>Слабее всего: ${MET[weak.i][1]}</b> — ${Math.round(weak.p)}-й перцентиль. ${weak.p<45?'Здесь больше всего роста: подтягивай этот показатель в первую очередь.':'Это самое слабое место, но оно не хуже среднего.'}${best&&best.i!==weak.i?` Сильнее всего: ${MET[best.i][1]} (${Math.round(best.p)}-й).`:''}</div>`:'';
    const bars=total.map((p,i)=>Number.isFinite(p)?`<div class="benchRow"><span>${MET[i][1]}</span><div class="benchTrack"><i class="${col(p)}" style="width:${Math.max(3,Math.min(100,p))}%"></i><u></u></div><b class="${col(p)}">${Math.round(p)}</b></div>`:'').join('');
    const img=id=>{const h=info.get(id);const s=h&&(window.heroImage?window.heroImage(h):'');return s?`<img src="${esc(s)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:''};
    const table=`<div class="benchTableWrap"><table class="benchTable"><thead><tr><th>Герой</th><th>Игр</th>${MET.map(m=>`<th>${m[1]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><td><span class="benchHero">${img(r.id)}${esc((info.get(r.id)||{}).localized_name||('Hero '+r.id))}</span></td><td>${r.n}</td>${r.p.map(p=>Number.isFinite(p)?`<td class="${col(p)}">${Math.round(p)}</td>`:'<td>—</td>').join('')}</tr>`).join('')}</tbody></table></div>`;
    box.innerHTML=`<p class="sub">Показатель — перцентиль: «${'80'}» значит, что ты показываешь больше, чем 80% игроков на этих же героях. 50 — середина.</p>${sum}<div class="benchBars">${bars}</div><h3 class="benchH">По героям</h3>${table}<p class="notice">Данные — бенчмарки OpenDota по каждому герою (паблик-матчи, все ранги вместе): отдельных бенчмарков по рангу у OpenDota нет. Считаются средние значения по твоим играм на герое из последних ${ms.length}, поэтому на 1–3 играх цифры шумные.</p>`;
  }
  function benchSection(ms){
    const sec=document.createElement('section');sec.className='card section col';sec.id='bench';
    sec.innerHTML='<h2>СРАВНЕНИЕ С ДРУГИМИ ИГРОКАМИ ЭТИХ ГЕРОЕВ</h2><div id="benchBody"><p class="sub">Загружаем бенчмарки OpenDota…</p></div>';
    const h=sec.querySelector('h2');h.setAttribute('role','button');h.tabIndex=0;h.style.cursor='pointer';
    const tg=()=>{sec.classList.toggle('col');h.setAttribute('aria-expanded',!sec.classList.contains('col'))};
    h.onclick=tg;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tg()}};
    const mode=window.dpiMode?window.dpiMode():'ranked';
    if(mode==='turbo'||mode==='all'){sec.querySelector('#benchBody').innerHTML='<p class="sub">В режимах Turbo и «все режимы» сравнение с бенчмарками не считаем: бенчмарки OpenDota сняты на обычных матчах, а в Turbo золота и опыта значительно больше, цифры были бы несопоставимы. Переключись на Ranked или Unranked.</p>';return sec}
    const token=aid();
    fillBench(sec.querySelector('#benchBody'),ms,token).catch(()=>{const b=sec.querySelector('#benchBody');if(b)b.innerHTML='<p class="sub">Не удалось загрузить бенчмарки.</p>'});
    return sec;
  }

  const prev=window.dpiEnhance;
  window.dpiEnhance=function(){prev&&prev();try{
    const app=$('#app'),c=window.__dpiCurrent,ms=window.__dpiMatches||[];if(!app||!c)return;
    const anchor=$('#topSum',app);if(!anchor)return;
    app.querySelectorAll('#dynBar,#deathCard,#bench').forEach(x=>x.remove());
    const dyn=dynBar(c);anchor.after(dyn);
    const dc=deathCard(ms);if(dc)dyn.after(dc);
    const form=$('#form',app);const sec=benchSection(ms);(form?form.after(sec):app.appendChild(sec));
    const nav=$('.dpiNav');if(nav&&!nav.querySelector('.dpiBench')){const b=document.createElement('button');b.type='button';b.className='dpiBench';b.textContent='Сравнение';b.onclick=()=>sec.scrollIntoView({behavior:'smooth',block:'start'});const f=[...nav.children].find(x=>/Форма/.test(x.textContent));f?f.after(b):nav.appendChild(b)}
  }catch(e){console.warn('v14',e)}};
})();
