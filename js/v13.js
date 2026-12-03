/* 13.1: компактная главная — сводка первой, всё остальное свёрнуто, дубли убраны */
(function(){
  // переход к свёрнутому разделу раскрывает его
  const orig=Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView=function(a){try{if(this.classList&&this.classList.contains('col')){this.classList.remove('col');const h=this.querySelector('h2');h&&h.setAttribute('aria-expanded',true)}}catch(e){}return orig.call(this,a)};
  const prev=window.dpiEnhance;window.dpiEnhance=function(){prev&&prev();try{
    const app=document.querySelector('#app');if(!app)return;
    const card=app.querySelector('.pcard'),feed=app.querySelector('.pcFeed');
    if(feed)feed.remove();                       // «Сделай сегодня», тренд, «Что изменилось» — дубли плана и прогресса
    if(card)card.remove();                       // карточка «Сохранить картинку» больше не нужна
  }catch(e){console.warn('v13',e)}}})();
