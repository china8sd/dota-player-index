/* 16.0: «Итоги года» — один запрос списка матчей за год + список напарников, без разбора каждого матча */
(function(){
  const $=(s,r=document)=>r.querySelector(s);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtN=n=>Number(n).toLocaleString('ru-RU');
  const pct=(w,g)=>g?w/g*100:0;
  const MON=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
  const MONF=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
  const WD=['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'];
  const WDN=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
  const heroWord=n=>{const a=n%100,b=n%10;return (a>=11&&a<=14)?'героев':b===1?'героя':(b>=2&&b<=4)?'героя':'героев'};
  const BUCKETS=[['Ночь','00–06',0,6],['Утро','06–12',6,12],['День','12–18',12,18],['Вечер','18–24',18,24]];
  const aid=()=>String((window.__dpiProfile||{}).account_id||'');
  const winOf=m=>(m.player_slot<128)===!!m.radiant_win;
  const cache=new Map();
  let state=null; // {slides, i, el}

  function targetYear(){const n=new Date();return n.getMonth()===0?n.getFullYear()-1:n.getFullYear()}

  async function loadYear(id){
    const year=targetYear();
    const key=id+':'+year;
    if(cache.has(key))return cache.get(key);
    const days=Math.ceil((Date.now()-new Date(year,0,1).getTime())/864e5)+2;
    const [rows,peers]=await Promise.all([
      window.get('/players/'+id+'/matches?date='+days+'&significant=0',0,{cache:false}),
      window.get('/players/'+id+'/peers?date='+days+'&significant=0',4,{cache:false}).catch(()=>[])
    ]);
    const ms=(Array.isArray(rows)?rows:[]).filter(m=>m&&m.duration>0&&m.start_time&&(m.lobby_type===0||m.lobby_type===7)&&new Date(m.start_time*1000).getFullYear()===year).sort((a,b)=>a.start_time-b.start_time);
    const out={year,ms,peers:Array.isArray(peers)?peers:[]};
    cache.set(key,out);return out;
  }

  // ---------- РАСЧЁТ ----------
  function compute(d){
    const ms=d.ms,info=window.__dpiHeroInfo||new Map(),me=Number(aid());
    const g=ms.length;if(!g)return null;
    const wins=ms.filter(winOf).length,secs=ms.reduce((a,m)=>a+m.duration,0);
    // герои
    const H={};ms.forEach(m=>{const h=H[m.hero_id]||(H[m.hero_id]={id:Number(m.hero_id),g:0,w:0});h.g++;if(winOf(m))h.w++});
    const hs=Object.values(H).sort((a,b)=>b.g-a.g||b.w-a.w);
    const minG=hs.filter(h=>h.g>=10).length>=2?10:hs.filter(h=>h.g>=5).length>=2?5:3;
    const pool=hs.filter(h=>h.g>=minG);
    const bestH=pool.slice().sort((a,b)=>pct(b.w,b.g)-pct(a.w,a.g)||b.g-a.g)[0];
    const worstH=pool.slice().sort((a,b)=>pct(a.w,a.g)-pct(b.w,b.g)||b.g-a.g)[0];
    // месяцы
    const M=Array.from({length:12},()=>({g:0,w:0}));ms.forEach(m=>{const k=new Date(m.start_time*1000).getMonth();M[k].g++;if(winOf(m))M[k].w++});
    const minM=Math.max(8,Math.round(g*0.03));
    const mc=M.map((x,i)=>({...x,i})).filter(x=>x.g>=minM);
    const busyM=M.map((x,i)=>({...x,i})).sort((a,b)=>b.g-a.g)[0];
    const bestM=mc.slice().sort((a,b)=>pct(b.w,b.g)-pct(a.w,a.g))[0],worstM=mc.slice().sort((a,b)=>pct(a.w,a.g)-pct(b.w,b.g))[0];
    // дни недели и время суток
    const D=Array.from({length:7},()=>({g:0,w:0})),B=BUCKETS.map(()=>({g:0,w:0}));
    ms.forEach(m=>{const dt=new Date(m.start_time*1000);const wd=(dt.getDay()+6)%7,hr=dt.getHours(),bi=BUCKETS.findIndex(b=>hr>=b[2]&&hr<b[3]);D[wd].g++;B[bi].g++;if(winOf(m)){D[wd].w++;B[bi].w++}});
    const favD=D.map((x,i)=>({...x,i})).sort((a,b)=>b.g-a.g)[0],favB=B.map((x,i)=>({...x,i})).sort((a,b)=>b.g-a.g)[0];
    // серии
    let cw=0,cl=0,bw=0,bl=0;ms.forEach(m=>{if(winOf(m)){cw++;cl=0}else{cl++;cw=0}bw=Math.max(bw,cw);bl=Math.max(bl,cl)});
    const longest=ms.reduce((a,m)=>m.duration>a.duration?m:a,ms[0]);
    const kills=ms.filter(m=>Number.isFinite(m.kills)),deaths=ms.filter(m=>Number.isFinite(m.deaths));
    const maxK=kills.length?kills.reduce((a,m)=>m.kills>a.kills?m:a,kills[0]):null,maxD=deaths.length?deaths.reduce((a,m)=>m.deaths>a.deaths?m:a,deaths[0]):null;
    const avg=k=>{const a=ms.filter(m=>Number.isFinite(m[k]));return a.length?a.reduce((s,m)=>s+m[k],0)/a.length:null};
    // напарники
    const peers=(d.peers||[]).filter(p=>Number(p.account_id)!==me&&Number(p.with_games)>=5).sort((a,b)=>b.with_games-a.with_games).slice(0,3);
    // режимы
    const gm=a=>({g:a.length,w:a.filter(winOf).length});
    const mRanked=gm(ms.filter(m=>m.lobby_type===7)),mTurbo=gm(ms.filter(m=>m.game_mode===23)),mNormal=gm(ms.filter(m=>m.lobby_type===0&&m.game_mode!==23));
    const ranked=ms.filter(m=>m.lobby_type===7),rw=ranked.filter(winOf).length;
    const partyKnown=ms.filter(m=>Number.isFinite(m.party_size));
    const solo=partyKnown.filter(m=>m.party_size<=1),party=partyKnown.filter(m=>m.party_size>1);
    return {year:d.year,g,wins,secs,hours:Math.round(secs/3600),hs,bestH,worstH,minG,M,busyM,bestM,worstM,minM,D,B,favD,favB,bw,bl,longest,maxK,maxD,k:avg('kills'),de:avg('deaths'),a:avg('assists'),peers,ranked:ranked.length,rw,mRanked,mTurbo,mNormal,
      solo:{g:solo.length,w:solo.filter(winOf).length},party:{g:party.length,w:party.filter(winOf).length},partyKnown:partyKnown.length};
  }

  // ---------- СЛАЙДЫ ----------
  const hInfo=id=>(window.__dpiHeroInfo||new Map()).get(Number(id))||{};
  const hName=id=>hInfo(id).localized_name||('Герой '+id);
  const hImg=id=>{const h=hInfo(id);const s=window.heroImage?window.heroImage(h):'';return s?`<img class="wrHeroImg" src="${esc(s)}" alt="" onerror="this.style.visibility='hidden'">`:'<span class="wrHeroImg"></span>'};
  const big=(n,sfx='')=>`<div class="wrBig" data-count="${n}" data-sfx="${esc(sfx)}">${typeof n==='number'?fmtN(n):esc(n)}${esc(sfx)}</div>`;
  const dur=s=>{const m=Math.round(s/60);return m>=60?Math.floor(m/60)+' ч '+(m%60)+' мин':m+' мин'};
  const gif=(n,pix)=>`<img class="wrGif${pix?' pix':''}" src="assets/wrap-${n}.gif" alt="">`;
  const wrCol=p=>p>=52?'good':p<48?'bad':'mid';

  function slides(s,name){
    const L=[];
    const wr=pct(s.wins,s.g);
    L.push(`<div class="wrKicker">ИТОГИ ${s.year}</div>${gif(1,true)}<h2 class="wrTitle wrMain">DOTA WRAPPED</h2><div class="wrName">${esc(name||'Твой год')}</div><p class="wrSub">${fmtN(s.g)} игр за год. Листай — покажем, как ты играл.</p>`);
    L.push(`<div class="wrKicker">ТЫ СЫГРАЛ</div>${gif(2,false)}${big(s.g,' игр')}<p class="wrSub">Это около <b>${fmtN(s.hours)} часов</b> в матчах${s.hours>=48?` — больше ${Math.floor(s.hours/24)} суток подряд`:''}.</p><div class="wrRow"><div><b class="good">${fmtN(s.wins)}</b><span>побед</span></div><div><b class="bad">${fmtN(s.g-s.wins)}</b><span>поражений</span></div><div><b class="${wrCol(wr)}">${wr.toFixed(1)}%</b><span>винрейт</span></div></div>`);
    if(s.hs.length){const top=s.hs[0];const tp=pct(top.w,top.g);
      L.push(`<div class="wrKicker">ГЕРОЙ ГОДА</div><div class="wrHero">${hImg(top.id)}<div><div class="wrHeroName">${esc(hName(top.id))}</div><div class="wrHeroMeta">${top.g} игр · <span class="${wrCol(tp)}">${tp.toFixed(0)}% винрейт</span></div></div></div><p class="wrSub">Ты сыграл им ${(top.g/s.g*100).toFixed(0)}% всех игр года. Всего за год ты брал ${s.hs.length} ${heroWord(s.hs.length)}.</p>${(s.bestH||s.worstH)?`<div class="wrPair">${s.bestH?`<div class="wrMini"><small>ЛУЧШИЙ ПО ВИНРЕЙТУ</small>${hImg(s.bestH.id)}<b>${esc(hName(s.bestH.id))}</b><span class="good">${pct(s.bestH.w,s.bestH.g).toFixed(0)}% · ${s.bestH.g} игр</span></div>`:''}${s.worstH&&(!s.bestH||s.worstH.id!==s.bestH.id)?`<div class="wrMini"><small>ХУЖЕ ВСЕГО ИДЁТ</small>${hImg(s.worstH.id)}<b>${esc(hName(s.worstH.id))}</b><span class="bad">${pct(s.worstH.w,s.worstH.g).toFixed(0)}% · ${s.worstH.g} игр</span></div>`:''}</div><div class="wrNote">Считаем героев от ${s.minG} игр.</div>`:''}`)}
    const mx=Math.max(...s.M.map(x=>x.g),1);
    L.push(`<div class="wrKicker">ТВОИ МЕСЯЦЫ</div><div class="wrBars">${s.M.map((x,i)=>`<div class="wrBar${x.g?'':' empty'}" title="${MON[i]}: ${x.g} игр"><i class="${x.g>=s.minM?wrCol(pct(x.w,x.g)):'mid'}" style="height:${Math.max(3,x.g/mx*100)}%"></i><span>${MON[i]}</span></div>`).join('')}</div><p class="wrSub">Больше всего ты играл в <b>${MONF[s.busyM.i]}</b> — ${s.busyM.g} игр.${s.bestM?` Лучше всего шло в <b>${MONF[s.bestM.i]}</b>: ${pct(s.bestM.w,s.bestM.g).toFixed(0)}% побед.`:''}${s.worstM&&s.bestM&&s.worstM.i!==s.bestM.i?` Тяжелее всего — <b>${MONF[s.worstM.i]}</b> (${pct(s.worstM.w,s.worstM.g).toFixed(0)}%).`:''}</p>`);
    const bm=Math.max(...s.B.map(x=>x.g),1);
    L.push(`<div class="wrKicker">КОГДА ТЫ ИГРАЕШЬ</div><div class="wrBig sm">${WDN[s.favD.i]}</div><p class="wrSub">Чаще всего ты играл в ${WD[s.favD.i]} (${s.favD.g} игр), а время суток — <b>${BUCKETS[s.favB.i][0].toLowerCase()}</b>.</p><div class="wrBuckets">${s.B.map((x,i)=>`<div class="${i===s.favB.i?'fav':''}"><div class="wrBTrack"><i style="height:${Math.max(4,x.g/bm*100)}%"></i></div><b>${BUCKETS[i][0]}</b><small>${BUCKETS[i][1]}</small><span class="${x.g>=10?wrCol(pct(x.w,x.g)):''}">${x.g>=10?pct(x.w,x.g).toFixed(0)+'%':'—'}</span></div>`).join('')}</div><div class="wrNote">Время — по часовому поясу твоего устройства.</div>`);
    L.push(`<div class="wrKicker">СЕРИИ И РЕКОРДЫ</div>${gif(3,true)}<div class="wrRecs"><div><b class="good">${s.bw}</b><span>побед подряд — лучшая серия</span></div><div><b class="bad">${s.bl}</b><span>поражений подряд — самая тёмная полоса</span></div><div><b>${dur(s.longest.duration)}</b><span>самый долгий матч · ${esc(hName(s.longest.hero_id))}</span></div>${s.maxK?`<div><b>${s.maxK.kills}</b><span>убийств в одном матче · ${esc(hName(s.maxK.hero_id))}</span></div>`:''}</div>`);
    if(s.k!=null)L.push(`<div class="wrKicker">СРЕДНИЙ МАТЧ</div>${gif(4,false)}<div class="wrKDA"><div><b>${s.k.toFixed(1)}</b><span>убийств</span></div><div><b class="bad">${s.de.toFixed(1)}</b><span>смертей</span></div><div><b>${s.a.toFixed(1)}</b><span>ассистов</span></div></div><p class="wrSub">${s.maxD&&s.maxD.deaths>=15?`Рекорд смертей за год — <b>${s.maxD.deaths}</b> (${esc(hName(s.maxD.hero_id))}). `:''}${s.de>=7?'Смертей многовато: в новом году попробуй после каждой смерти разбирать, что можно было сделать иначе.':'Хороший баланс убийств и смертей.'}</p>`);
    if(s.peers.length){const pr=s.peers[0];L.push(`<div class="wrKicker">НАПАРНИК ГОДА</div><div class="wrPeer">${pr.avatar?`<img src="${esc(pr.avatar)}" alt="" onerror="this.style.visibility='hidden'">`:'<span></span>'}<div><div class="wrHeroName">${esc(pr.personaname||('Игрок '+pr.account_id))}</div><div class="wrHeroMeta">${pr.with_games} игр вместе · <span class="${wrCol(pct(pr.with_win,pr.with_games))}">${pct(pr.with_win,pr.with_games).toFixed(0)}% побед</span></div></div></div>${s.peers.length>1?`<div class="wrPeers">${s.peers.slice(1).map(p=>`<div>${esc(p.personaname||('Игрок '+p.account_id))}<span>${p.with_games} игр · ${pct(p.with_win,p.with_games).toFixed(0)}%</span></div>`).join('')}</div>`:''}<p class="wrSub">Вы чаще всего оказывались в одной команде.</p>`)}
    const modes=[];
    const mt=(n,o)=>o.g?`<div><b>${fmtN(o.g)}</b><span>${n}${o.g>=10?` · <i class="${wrCol(pct(o.w,o.g))}">${pct(o.w,o.g).toFixed(0)}%</i>`:''}</span></div>`:'';
    const mm=[mt('Ranked',s.mRanked),mt('Unranked',s.mNormal),mt('Turbo',s.mTurbo)].filter(Boolean);
    if(mm.length>1||s.mTurbo.g||s.mNormal.g)modes.push(mm.join(''));
    if(s.partyKnown>20&&(s.solo.g||s.party.g))modes.push(`<div><b>${fmtN(s.solo.g)}</b><span>соло${s.solo.g>=10?` · <i class="${wrCol(pct(s.solo.w,s.solo.g))}">${pct(s.solo.w,s.solo.g).toFixed(0)}%</i>`:''}</span></div><div><b>${fmtN(s.party.g)}</b><span>в пати${s.party.g>=10?` · <i class="${wrCol(pct(s.party.w,s.party.g))}">${pct(s.party.w,s.party.g).toFixed(0)}%</i>`:''}</span></div>`);
    if(modes.length)L.push(`<div class="wrKicker">КАК ТЫ ИГРАЕШЬ</div><div class="wrRecs">${modes.join('')}</div>`);
    L.push(`<div class="wrKicker">ИТОГ ${s.year}</div><div class="wrFinal"><div><b>${fmtN(s.g)}</b><span>игр</span></div><div><b>${fmtN(s.hours)}</b><span>часов</span></div><div><b class="${wrCol(wr)}">${wr.toFixed(1)}%</b><span>винрейт</span></div>${s.hs[0]?`<div class="full">${hImg(s.hs[0].id)}<span>герой года — ${esc(hName(s.hs[0].id))}</span></div>`:''}</div><div class="wrActions"><button type="button" class="btn" data-w="copy">Скопировать итоги</button><button type="button" class="btn secondary" data-w="close">Закрыть</button></div><div class="wrNote" id="wrCopied"></div>`);
    return L;
  }
  function summaryText(s,name){
    const top=s.hs[0];
    return `Мой ${s.year} в Dota 2${name?' ('+name+')':''}: ${fmtN(s.g)} игр, ~${fmtN(s.hours)} ч, винрейт ${pct(s.wins,s.g).toFixed(1)}%.${top?` Герой года — ${hName(top.id)} (${top.g} игр).`:''} Лучшая серия: ${s.bw} побед подряд.\nПосмотри свои итоги: ${location.origin}${location.pathname}`;
  }

  // ---------- ОКНО ----------
  function overlay(){
    let el=$('#wrapOverlay');if(el)return el;
    el=document.createElement('div');el.id='wrapOverlay';el.className='wrapOverlay';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Итоги года');
    el.innerHTML='<div class="wrapStage"><div class="wrapProg"></div><button type="button" class="wrapX" data-w="close" aria-label="Закрыть">×</button><div class="wrapBody"></div><button type="button" class="wrapNav prev" data-w="prev" aria-label="Назад">‹</button><button type="button" class="wrapNav next" data-w="next" aria-label="Дальше">›</button></div>';
    el.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){act(b.dataset.w);return}if(e.target===el)close();
      const st=e.target.closest('.wrapBody');if(st&&state&&state.slides&&!e.target.closest('button,a')){const r=st.getBoundingClientRect();act(e.clientX<r.left+r.width*0.3?'prev':'next')}});
    document.body.appendChild(el);return el;
  }
  function close(){const el=$('#wrapOverlay');if(el)el.classList.remove('open');document.body.classList.remove('wrapOpen');state=null}
  function act(a){
    if(a==='close')return close();
    if(a==='copy'&&state){const t=state.text;const done=ok=>{const n=$('#wrapCopied');if(n)n.textContent=ok?'Скопировано — можно вставлять в чат.':'Не удалось скопировать: выдели и скопируй вручную.\n'+t};
      (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>done(true),()=>done(false)):Promise.resolve(done(false)));return}
    if(!state||!state.slides)return;
    if(a==='next')show(Math.min(state.slides.length-1,state.i+1));
    if(a==='prev')show(Math.max(0,state.i-1));
    if(a==='retry')open();
  }
  function show(i){
    const el=overlay();state.i=i;const body=$('.wrapBody',el);
    body.innerHTML=`<div class="wrapSlide" key="${i}">${state.slides[i]}</div>`;
    $('.wrapProg',el).innerHTML=state.slides.map((_,k)=>`<i class="${k<i?'done':k===i?'now':''}"></i>`).join('');
    el.querySelector('.prev').style.visibility=i?'visible':'hidden';el.querySelector('.next').style.visibility=i<state.slides.length-1?'visible':'hidden';
    body.querySelectorAll('[data-count]').forEach(n=>{const to=Number(n.dataset.count);if(!Number.isFinite(to))return;const sfx=n.dataset.sfx||'',t0=performance.now(),D=900;
      (function f(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);n.textContent=fmtN(Math.round(to*e))+sfx;if(k<1)requestAnimationFrame(f)})(t0)});
  }
  function loadingHtml(){return '<div class="wrapLoad"><div class="loadGifs" aria-hidden="true"><img src="assets/load-1.gif" alt=""><img src="assets/load-2.gif" alt=""><img src="assets/load-3.gif" alt=""></div><div class="wrTitle sm">Собираем твой год…</div><p class="wrSub">Берём список матчей за год — отдельные матчи разбирать не нужно.</p></div>'}
  async function open(){
    const el=overlay();el.classList.add('open');document.body.classList.add('wrapOpen');
    const id=aid();state={slides:null,i:0};
    $('.wrapBody',el).innerHTML=loadingHtml();$('.wrapProg',el).innerHTML='';el.querySelector('.prev').style.visibility=el.querySelector('.next').style.visibility='hidden';
    try{
      const d=await loadYear(id);
      if(!$('#wrapOverlay.open')||aid()!==id)return;
      const s=compute(d);
      if(!s||s.g<5){$('.wrapBody',el).innerHTML=`<div class="wrapLoad"><div class="wrTitle sm">За ${d.year} год матчей почти нет</div><p class="wrSub">Либо профиль скрыт (в Dota 2 включи «Публиковать данные о матчах»), либо OpenDota ещё не видел твои игры. Попробуй позже.</p><button type="button" class="btn secondary" data-w="close">Закрыть</button></div>`;return}
      const name=(window.__dpiProfile||{}).personaname||'';
      state={slides:slides(s,name),i:0,text:summaryText(s,name)};show(0);
    }catch(e){
      if(!$('#wrapOverlay.open'))return;
      $('.wrapBody',el).innerHTML=`<div class="wrapLoad"><div class="wrTitle sm">Не удалось собрать итоги</div><p class="wrSub">OpenDota не ответил или ограничил запросы. Подожди минуту и попробуй снова.</p><button type="button" class="btn" data-w="retry">Повторить</button> <button type="button" class="btn secondary" data-w="close">Закрыть</button></div>`;
      state={slides:null,i:0};
    }
  }
  document.addEventListener('keydown',e=>{if(!$('#wrapOverlay.open'))return;if(e.key==='Escape')close();else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();act('next')}else if(e.key==='ArrowLeft')act('prev')});
  let sx=null;document.addEventListener('touchstart',e=>{if($('#wrapOverlay.open'))sx=e.touches[0].clientX},{passive:true});
  document.addEventListener('touchend',e=>{if(sx==null||!$('#wrapOverlay.open'))return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)act(dx<0?'next':'prev')},{passive:true});
  window.dpiOpenYear=open;

  const prev=window.dpiEnhance;
  window.dpiEnhance=function(){prev&&prev();try{
    close();cache.forEach((v,k)=>{if(!k.startsWith(aid()+':'))cache.delete(k)});
    const app=$('#app'),anchor=app&&$('#topSum',app);if(!anchor)return;
    app.querySelectorAll('#wrapBanner').forEach(x=>x.remove());
    const y=targetYear(),b=document.createElement('section');b.className='card wrapBanner';b.id='wrapBanner';
    b.innerHTML=`<div class="wbText"><div class="wbKick">DOTA WRAPPED ${y}</div><div class="wbTitle">Посмотри свой год в Dota 2</div><div class="wbSub">Игры, герой года, лучшие месяцы, серии и напарники</div></div><button type="button" class="btn">Открыть итоги</button>`;
    b.querySelector('.btn').onclick=open;
    const nav=$('.dpiNav');if(nav)nav.after(b);else anchor.before(b);if(nav&&!nav.querySelector('.dpiYear')){const n=document.createElement('button');n.type='button';n.className='dpiYear';n.textContent='Итоги года';n.onclick=open;const t=nav.querySelector('.dpiCoach');t?t.after(n):nav.appendChild(n)}
  }catch(e){console.warn('v16',e)}};
})();
