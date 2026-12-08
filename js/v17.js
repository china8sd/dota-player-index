/* 17.0: режимы игр — Ranked / обычные (unranked) / Turbo / все вместе */
(function(){
  const $=(s,r=document)=>r.querySelector(s);
  const ORDER=[['ranked','Ranked'],['normal','Unranked'],['turbo','Turbo'],['all','Все режимы']];
  const NOTE={
    ranked:'',
    normal:'Обычные игры без рейтинга: уровень соперников и серьёзность матчей разные, поэтому цифры шумнее, чем в Ranked.',
    turbo:'Turbo: матчи короче, золота и опыта больше. Винрейт и герои сопоставимы, а GPM/XPM и сравнение с бенчмарками здесь не считаем.',
    all:'Все режимы вместе (Ranked, Unranked, Turbo). Винрейт и герои показательны, а GPM/XPM и бенчмарки из-за смеси режимов не считаем.'
  };
  const chipsHtml=cur=>ORDER.map(([k,l])=>`<button type="button" class="modeChip${k===cur?' on':''}" data-mode="${k}" aria-pressed="${k===cur}">${l}</button>`).join('');
  function setMode(m){window.__dpiMode=m;try{localStorage.setItem('dpi-mode',m)}catch(e){}}
  function sync(){const cur=window.dpiMode?window.dpiMode():'ranked';document.querySelectorAll('.modeChips,.modeBar').forEach(c=>c.querySelectorAll('.modeChip').forEach(b=>{const on=b.dataset.mode===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));const n=$('#modeNote');if(n){n.textContent=NOTE[cur]||'';n.style.display=NOTE[cur]?'':'none'}}

  // чипы на главной под строкой поиска
  function landing(){
    const s=$('.search');if(!s||$('#modeChipsL'))return;
    const box=document.createElement('div');box.className='modeChips';box.id='modeChipsL';
    box.innerHTML='<span class="mcLbl">Какие игры считать:</span>'+chipsHtml(window.dpiMode?window.dpiMode():'ranked');
    s.after(box);
    box.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;setMode(b.dataset.mode);sync()});
  }
  landing();

  function rerun(){
    const id=(window.__dpiProfile||{}).account_id;if(!id)return;
    const inp=$('#steam'),btn=$('#load');if(!inp||!btn)return;
    inp.value=String(id);btn.disabled=false;btn.click();
  }
  const prev=window.dpiEnhance;
  window.dpiEnhance=function(){prev&&prev();try{
    const app=$('#app');if(!app)return;
    app.querySelectorAll('#modeBar').forEach(x=>x.remove());
    const cur=window.dpiMode?window.dpiMode():'ranked';
    const bar=document.createElement('div');bar.className='modeBar';bar.id='modeBar';
    bar.innerHTML='<span class="mcLbl">Режим игр:</span>'+chipsHtml(cur)+'<div class="mbNote" id="modeNote"></div>';
    bar.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;const m=b.dataset.mode;if(m===(window.dpiMode?window.dpiMode():'ranked'))return;setMode(m);sync();rerun()});
    const anchor=$('#wrapBanner',app)||$('.dpiNav');
    if(anchor)anchor.after(bar);else app.prepend(bar);
    sync();
  }catch(e){console.warn('v17',e)}};
})();
