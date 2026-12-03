/* Dota Player Index 9.0 — «Тренировка твоей роли»: каталог, сигналы, подбор, хранилище, интерфейс */
(function(){
const AX=['farm','fight','survival','map','objectives','tempo','consistency'];
const AXN={farm:'Фарм',fight:'Драки',survival:'Выживание',map:'Карта',objectives:'Объекты',tempo:'Темп',consistency:'Стабильность'};
const RN={1:'Позиция 1 · Керри',2:'Позиция 2 · Мид',3:'Позиция 3 · Оффлейн',4:'Позиция 4 · Софт-саппорт',5:'Позиция 5 · Хард-саппорт'};
const VN={lobby:'Лобби · ручной ввод',review:'Разбор матчей · ручной ввод'};
const VNOTE={lobby:'Пустое лобби тренирует механику. OpenDota его не видит, результат вводишь ты. Решения против соперника и командную игру оно не проверяет, для этого есть уровень 3 в реальных матчах.',review:'Это ручной разбор: автоматически навык проверить нельзя, результат вводишь ты.'};
const LB='Пустое лобби, без ботов, читов и дополнительного золота, обычный закуп и билд';
// --- КАТАЛОГ: id, роль (0 = любая), название, связанные слабые зоны, тип проверки, герой, условия, ограничения, длительность, критерий, цель, больше=лучше, что вводить
const K=(id,r,t,sg,v,h,c,l,d,ok,g,hi,u,rel)=>({id,r,t,sg,v,h,c,l,d,ok,g,hi,u,rel}); // rel: цель — побить собственный лучший результат (без выдуманных нормативов)
const CAT=[
K('u_goal',0,'Один матч — одна цель',[],'review','Герой из твоего пула','Перед ranked-матчем запиши одну цель (например, «не умирать до 10-й минуты»). После матча честно отметь результат.','Только одна цель на матч','1 матч','Цель выполнена',1,1,'1 — выполнена, 0 — нет'),
K('u_deaths3',0,'Разбор трёх смертей',['survival','consistency'],'review','Герой последнего матча','После матча найди три смерти и для каждой запиши причину: позиция, информация, решение. Отметь, сколько из них можно было избежать.','Разбирай только свои смерти, без оправданий','10–15 мин','Разобрано 3 смерти с записанной причиной',3,1,'разобрано смертей (0–3)'),
K('c_lh10',1,'Чистые ластхиты',['farm'],'lobby','Твой основной керри','Фарми линию 10 минут. '+LB+'. Записывай ластхиты на 10:00.','Не бей вышки, не фарми лес','10 мин','Ластхитов на 10:00 не меньше стартовой цели (подстрой её под героя, рекорд сравнивай с собой)',60,1,'ластхитов на 10:00'),
K('c_route',1,'Маршрут фарма',['farm','tempo'],'lobby','Керри с хорошим фармом из пула','Заранее спланируй маршрут линия → лагеря → линия. '+LB+'. Записывай добитых крипов на 15:00.','Без простоя дольше 5 секунд','15 мин','Добито не меньше стартовой цели (для героя подстрой)',110,1,'крипов на 15:00'),
K('c_safe',1,'Безопасный фарм',['survival'],'review','Герой из пула','В ranked-матче перед каждым выходом в лес или на линию смотри миникарту. После матча посчитай смерти во время фарма.','Считай только смерти на фарме','1 матч','Не больше 1 смерти на фарме за матч',1,0,'смертей на фарме'),
K('c_fight',1,'Фарм или драка',['fight','objectives'],'review','Герой последнего матча','Разбери 5 моментов из реального матча, где ты выбирал между фармом и дракой. Оцени: готовность к бою, важность цели, цену потерянного фарма.','Только реальные моменты из матчей','20 мин','Из 5 моментов верное решение в 4',4,1,'верных решений из 5'),
K('c_500',1,'500 крипов за 20 минут',['farm'],'lobby','Luna (продвинутый вариант)','Фарми 20 минут. '+LB+', без атак по вышкам. Записывай крипов на 10-й, 15-й и 20-й минутах, в поле ниже вводи итог на 20:00.','Это сложная цель, а не норма для каждого игрока','20 мин','500 крипов на 20:00',500,1,'крипов на 20:00'),
K('m_lane',2,'Чистая линия',['farm'],'lobby','Твой основной мидер','10 минут на линии. '+LB+'. Фиксируй фарм на 5-й и 10-й минутах, в поле вводи итог на 10:00.','Нормативы зависят от героя: подстрой цель','10 мин','Добито не меньше стартовой цели',65,1,'крипов на 10:00'),
K('m_mana',2,'Контроль маны',['fight','tempo'],'lobby','Мидер с мана-зависимыми способностями','Фарми 10 минут и осознанно применяй способности. Считай, сколько раз остался без маны в нужный момент.','Не пользуйся фонтаном, чтобы «сбросить» ошибку','10 мин','Не более 2 раз без маны',2,0,'раз без маны'),
K('m_rot',2,'Цена ротации',['map','survival'],'review','Мидер из пула','Разбери 3 ротации из реальных матчей: что потеряно на линии (крипы, опыт, руны), что получено (убийство, пространство).','Оценивай итог, а не намерение','20 мин','Все 3 ротации оценены с цифрами',3,1,'разобрано ротаций'),
K('o_lane',3,'Линия под контролем',['farm','survival'],'lobby','Твой основной оффлейнер','10 минут на линии. '+LB+'. Фиксируй фарм на 5-й и 10-й минутах, вводи итог на 10:00.','Нормативы оффлейнера ниже, чем у керри','10 мин','Добито не меньше стартовой цели',45,1,'крипов на 10:00'),
K('o_combo',3,'Комбо без ошибок',['fight'],'lobby','Оффлейнер с инициацией','Выполни основную комбинацию 10 раз подряд. '+LB+'. Считай чистые повторения.','Засчитывай только безошибочные повторения','10 мин','10 из 10 повторений',10,1,'чистых повторений из 10'),
K('o_inout',3,'Вход и выход из драки',['fight','survival','map'],'review','Оффлейнер из пула','Разбери 5 драк: вошёл ли ты по плану, использовал ли контроль, был ли выход. Оценивай пользу команде, а не только счёт убийств.','Смерть ради пространства не считается ошибкой','20 мин','Не менее 4 из 5 драк с понятным планом',4,1,'драк с планом из 5'),
K('o_deaths',3,'Польза смертей',['survival'],'review','Оффлейнер из пула','Разбери 3 смерти: принесла ли она пользу команде, были ли использованы способности противника, получено ли пространство, можно ли было безопаснее.','Не оценивай только по числу смертей','15 мин','Разобрано 3 смерти по четырём вопросам',3,1,'разобрано смертей'),
K('p4_combo',4,'Комбо на автомате',['fight'],'lobby','Earth Spirit, Tusk, Hoodwink, Rubick или Mirana','Десять повторений комбинации. '+LB+'.','Только безошибочные повторения','10 мин','10 из 10 повторений',10,1,'чистых повторений из 10'),
K('p4_route',4,'Маршрут ганга',['map','tempo'],'lobby','Софт-саппорт с мобильностью','Отработай переходы между линиями и возврат на защитную позицию. '+LB+'.','Количество перемещений само по себе не качество','10 мин','5 из 5 проходов без остановки',5,1,'чистых проходов из 5'),
K('p4_ctrl',4,'Контроль без лишних смертей',['survival','fight'],'review','Софт-саппорт из пула','После применения контроля сразу занимай безопасную позицию. После матча посчитай смерти сразу после контроля.','Считай только смерти в течение 5 секунд после контроля','1 матч','Не более 1 такой смерти за матч',1,0,'смертей после контроля'),
K('p5_pos',5,'Позиционирование саппорта',['survival','map'],'lobby','Твой основной хард-саппорт','Изучи дистанции способностей и пути отхода. '+LB+'. Займи безопасную позицию 10 раз.','Без требования нулевых смертей в матчах','10 мин','Не менее 8 из 10 позиций выбраны верно',8,1,'верных позиций из 10'),
K('p5_save',5,'Спаси союзника',['fight'],'lobby','Oracle, Dazzle, Shadow Demon или схожий','Отработай защитную комбинацию 10 раз (в лобби на себе, цель в матче другая). '+LB+'.','Это механика, не решение «когда спасать»','10 мин','9 из 10 в нужный момент',9,1,'удачных из 10'),
K('p5_vision',5,'Маршрут обзора',['map'],'lobby','Хард-саппорт из пула','Запомни 6 ключевых участков карты и проходы. '+LB+'. Поставь варды в запомненные точки.','Без подсказок','10 мин','6 из 6 точек',6,1,'точек из 6'),
K('p5_deaths',5,'Меньше смертей без пользы',['survival'],'review','Хард-саппорт из пула','Разбери 3 смерти: спас ли ты союзника, выиграл ли время, использовал ли способности противника.','Смерть ради спасения не ошибка','15 мин','Разобрано 3 смерти по трём вопросам',3,1,'разобрано смертей')
,K('c_timing',1,'Тайминг предмета',['farm','tempo'],'lobby','Твой основной керри','Выбери ключевой предмет билда и собери его как можно раньше. '+LB+'. Записывай минуту готовности предмета.','Один предмет и один билд во всех попытках. Тайминги зависят от патча, сравнивай только с собой','15–20 мин','Минута готовности меньше твоего лучшего результата',0,0,'минута готовности предмета',1),
K('m_rune',2,'Руна по расписанию',['map','tempo'],'lobby','Мидер из пула','Запиши, когда и где появляются руны на текущем патче. '+LB+'. Забирай каждую руну вовремя и считай, сколько удалось.','Расписание рун зависит от патча, сверься с игрой','15 мин','Забрано вовремя больше рун, чем в лучшей попытке',0,1,'рун забрано вовремя',1),
K('m_power',2,'Тайминг силы героя',['tempo','fight'],'lobby','Мидер с чётким таймингом силы','Определи ключевой уровень, способность и предмет героя. '+LB+'. Записывай минуту, когда достигнуто всё три.','Сравнивай только со своими попытками на этом герое','15 мин','Минута меньше твоей лучшей',0,0,'минута достижения тайминга',1),
K('o_prep',3,'Подготовка к командной драке',['fight','map'],'review','Оффлейнер из пула','Перед каждой командной дракой проверяй: способности и предметы готовы, здоровье и мана, положение союзников, план входа. После матча отметь, в скольких драках проверил всё.','Считай только командные драки','1 матч','В 4 из 5 драк проверены все пункты',4,1,'драк с полной проверкой из 5'),
K('p4_moves',4,'Три осмысленных перемещения',['map','tempo'],'review','Софт-саппорт из пула','Перед матчем запланируй три перемещения: помощь мидеру, переход между линиями, возврат на защитную позицию. После матча отметь, сколько принесло пользу.','Количество перемещений само по себе не качество','1 матч','Пользу принесли минимум 2 из 3',2,1,'полезных перемещений из 3'),
K('p4_help',4,'Полезность без убийств',['fight','map'],'review','Софт-саппорт из пула','Разбери 5 драк: был ли контроль, помощь союзнику или участие в цели, независимо от убийств.','Оценивай вклад, а не KDA','20 мин','Вклад был в 4 из 5 драк',4,1,'драк с вкладом из 5'),
K('p4_leave',4,'Когда уходить с линии',['map','survival'],'review','Софт-саппорт из пула','Разбери 3 ухода с линии: помог ли уход и остался ли союзник в безопасности.','Смотри на итог для линии и для команды','15 мин','Минимум 2 из 3 ухода были верными',2,1,'верных уходов из 3'),
K('p5_help',5,'Помогай керри',['map','tempo'],'review','Хард-саппорт из пула','Разбери 5 моментов матча: обеспечил ли ты безопасный фарм керри и своевременную помощь (стак, вард, отвлечение).','Керри-метрики к позиции 5 не применяются','20 мин','Помощь была своевременной в 4 из 5 моментов',4,1,'моментов из 5'),
K('p5_prep',5,'Подготовка к следующей драке',['fight','survival'],'review','Хард-саппорт из пула','Перед каждой дракой проверяй защитные способности, предметы, ману и позицию. После матча отметь, в скольких драках проверил всё.','Считай только командные драки','1 матч','В 4 из 5 драк проверены все пункты',4,1,'драк с проверкой из 5'),
K('u_hero',0,'Знай своего героя',['fight','tempo'],'lobby','Герой, на котором хочешь прибавить','Для каждой способности вспомни дальность, расход маны и взаимодействие с предметами, затем проверь в лобби. '+LB+'.','Проверяй по игре, а не по памяти','15 мин','Верно названо больше, чем в лучшей попытке',0,1,'верных характеристик',1),
K('u_time',0,'Не теряй время',['tempo','consistency'],'review','Герой из пула','В ranked-матче играй как обычно, затем по повтору посчитай простои дольше 5 секунд без полезного действия.','Считай по повтору, а не по ощущению','1 матч','Простоев меньше, чем в лучшем матче',0,0,'простоев дольше 5 секунд',1)
,K('c_map',1,'Сюрпризы на фарме',['survival','map'],'review','Керри из пула','В ranked-матче перед выходом на фарм смотри миникарту. После матча посчитай, сколько раз тебя застали врасплох.','Считай только внезапные появления противника','1 матч','Сюрпризов меньше, чем в лучшем матче',0,0,'неожиданных встреч за матч',1),
K('c_obj',1,'Давление на объекты',['objectives'],'review','Керри из пула','После готовности ключевого предмета отмечай цели (башня, Рошан), в которых участвовал. После матча посчитай.','Считай только цели после ключевого предмета','1 матч','Целей больше, чем в лучшем матче',0,1,'целей с твоим участием',1),
K('m_deaths',2,'Мид без лишних смертей',['survival'],'review','Мидер из пула','В ranked-матче следи за картой и рунами. После матча посчитай смерти до 10-й минуты.','Только смерти до 10:00','1 матч','Не более 1 смерти до 10-й минуты',1,0,'смертей до 10:00'),
K('m_obj',2,'Мид и объекты',['objectives','map'],'review','Мидер из пула','После победы на линии отмечай, как использовал преимущество: давление на башню, помощь на другой линии. После матча посчитай удачные случаи.','Считай только реальные решения из матчей','1 матч','Не менее 2 удачных решений',2,1,'удачных решений'),
K('o_map',3,'Давление с карты',['map','objectives'],'review','Оффлейнер из пула','Разбери 3 момента, где ты создавал пространство: инициация, давление на башню, отвлечение.','Оценивай результат для команды','20 мин','Минимум 2 из 3 дали пространство',2,1,'моментов с пространством из 3'),
K('o_item',3,'Ключевой предмет вовремя',['tempo','farm'],'lobby','Оффлейнер из пула','Выбери ключевой предмет героя и собери его как можно раньше. '+LB+'. Записывай минуту готовности.','Один предмет и билд во всех попытках, сравнивай только с собой','15–20 мин','Минута меньше твоей лучшей',0,0,'минута готовности предмета',1),
K('p4_obj',4,'Саппорт и цели',['objectives','map'],'review','Софт-саппорт из пула','Разбери 3 цели (башня, Рошан), где ты помогал: обзор, контроль, своевременное прибытие.','Считай только свои действия','15 мин','Помощь была своевременной в 2 из 3',2,1,'целей с помощью из 3'),
K('p5_obj',5,'Обзор перед целью',['objectives','map'],'review','Хард-саппорт из пула','Перед башней или Рошаном проверяй, стоит ли обзор. После матча посчитай, в скольких целях он был.','Считай только цели с участием команды','1 матч','Обзор был минимум в 2 из 3 целей',2,1,'целей с обзором из 3'),
K('m_wave',2,'Контроль волны',['farm'],'lobby','Твой основной мидер','Держи волну ближе к своей башне и добивай крипов. '+LB+'. Записывай ластхиты на 10:00.','Сравнивай только со своими попытками на этом герое','10 мин','Больше добитых крипов, чем в лучшей попытке',0,1,'крипов на 10:00',1),
K('p4_prep',4,'Подготовка к цели',['objectives','map'],'review','Софт-саппорт из пула','Перед башней или Рошаном заранее проверь обзор, свои способности и путь подхода. После матча посчитай цели, к которым подошёл подготовленным.','Считай только цели с участием команды','1 матч','Подготовлен к 2 из 3 целей',2,1,'подготовленных целей из 3'),
K('p5_ward',5,'Варды вокруг цели',['objectives','map'],'lobby','Хард-саппорт из пула','Расставь обзор вокруг трёх целей (башня, яма Рошана, лагерь) по памяти. '+LB+'. Считай верно выбранные точки.','Без подсказок и карты со схемой','10 мин','Верных точек больше, чем в лучшей попытке',0,1,'верных точек',1),
K('p5_items',5,'Тайминг ключевого предмета',['tempo'],'review','Хард-саппорт из пула','В ranked-матче запиши минуту готовности ключевого предмета, не жертвуя вардами. После матча сравни с прошлым.','Тайминги зависят от патча, сравнивай только с собой','1 матч','Минута меньше твоей лучшей',0,0,'минута готовности предмета',1)
];
const VARS={farm:['Только линия, без лагерей','Линия и один лагерь между волнами','Герой с другим типом атаки (ближний или дальний)','Сначала запиши план маршрута, потом выполняй'],combo:['Основной герой','Другой герой из твоего пула','Пауза 3 секунды между повторениями, как под давлением','Без взгляда на панель способностей, по хоткеям'],lobby:['Обычный режим','Герой из пула, которого играешь реже','Сначала письменный план, затем выполнение','Хоткеи без мыши по панели'],review:['Разбери последний матч','Разбери проигранный матч','Разбери матч на другом герое','Разбери выигранный матч: ошибки бывают и там'],none:null};
const VT={c_lh10:'farm',c_route:'farm',m_lane:'farm',o_lane:'farm',c_500:'none',o_combo:'combo',p4_combo:'combo',p5_save:'combo'};
const variant=(t,n)=>{const a=VARS[VT[t.id]||t.v];return a?a[n%a.length]:''};
const byId=Object.fromEntries(CAT.map(t=>[t.id,t]));
// --- СИГНАЛЫ: только оси индекса, посчитанные по каждой игре (матчи короче 15 минут не считаются)
const med=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!a.length)return NaN;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
function signals(ms){
  const g=ms.filter(m=>Number(m.duration)>=900),per=g.map(m=>{try{return calc([m]).axes}catch(e){return null}}).filter(Boolean),out={n:per.length};
  AX.forEach(a=>{const v=per.map(x=>x[a]).filter(Number.isFinite);out[a]={n:v.length,med:med(v),share:v.length?v.filter(x=>x<50).length/v.length:0}});return out}
// --- ПОДБОР: слабая зона = медиана < 45 и в 60%+ игр ниже 50, не менее 12 игр с данными
function general(role,s,used){
  const all=CAT.filter(t=>(t.r===role||t.r===0)&&!used.has(t.id)&&!(s.tasks[t.id]&&s.tasks[t.id].done));if(!all.length)return null;
  const sk=s.skipped||[];let f=all.filter(t=>!sk.includes(t.id));
  if(!f.length){s.skipped=[];f=all} // все задания просмотрены, начинаем новый круг
  return f.find(t=>s.tasks[t.id]&&s.tasks[t.id].attempts.length)||f[Math.floor(Date.now()/6048e5)%f.length]}
function select(sig,role,s){
  const weak=AX.filter(a=>sig[a].n>=12&&sig[a].med<45&&sig[a].share>=.6).sort((a,b)=>sig[a].med-sig[b].med);
  const picks=[],used=new Set();
  const wk=Math.floor(Date.now()/6048e5),sk=s.skipped||[];
  weak.forEach((a,ai)=>{if(picks.length>=2)return;
    const base=t=>!used.has(t.id)&&t.sg.includes(a)&&!(s.tasks[t.id]&&s.tasks[t.id].done),pool=(f)=>{let c=CAT.filter(t=>f(t)&&t.r===role);return c.length?c:CAT.filter(t=>f(t)&&t.r===0)};
    let c=pool(t=>base(t)&&!sk.includes(t.id));
    if(!c.length){const g=general(role,s,used);if(g){used.add(g.id);picks.push({t:g,why:`Для зоны «${AXN[a]}» других заданий не осталось. Это альтернатива из каталога твоей роли, не связанная напрямую со слабой зоной.`})}return}
    const t=c.find(x=>s.tasks[x.id]&&s.tasks[x.id].attempts.length)||c[(wk+ai)%c.length]; // начатое не отнимаем, иначе меняем раз в неделю
    used.add(t.id);picks.push({t,why:`${AXN[a]}: медиана ${Math.round(sig[a].med)}/100, ниже 50 в ${Math.round(sig[a].share*100)}% игр (${sig[a].n} игр). Источник: данные OpenDota.`})});
  return {weak,picks}}
// --- ХРАНИЛИЩЕ
const key=()=>'dpi-train-'+((window.__dpiProfile||{}).account_id||'x');
const load=()=>{try{const s=JSON.parse(localStorage.getItem(key())||'null');if(s&&s.v===1)return s}catch(e){}return {v:1,role:0,tasks:{}}};
const save=s=>{try{localStorage.setItem(key(),JSON.stringify(s))}catch(e){}};
const okVal=(t,v,st)=>{if(t.rel){const p=st.attempts.map(a=>a.val);if(!p.length)return false;return t.hi?v>Math.max(...p):v<Math.min(...p)}return t.hi?v>=t.g:v<=t.g};
const L1ok=st=>st.attempts.some(a=>a.l===1&&a.ok);
function stable(st){const l2=st.attempts.filter(a=>a.l===2).slice(-4);const good=l2.filter(a=>a.ok);return {ok:good.length>=3&&new Set(good.map(a=>new Date(a.t).toDateString())).size>=2,good:good.length,of:l2.length}}
function transfer(ms,ax,t3){
  if(!ax)return {state:'manual'};
  const all=ms.filter(m=>m.start_time).sort((a,b)=>b.start_time-a.start_time);if(!all.length)return {state:'nodates'};
  const after=all.filter(m=>m.start_time*1000>t3).reverse().slice(0,5),before=all.filter(m=>m.start_time*1000<=t3).slice(0,15);
  if(before.length<10)return {state:'nobase'};if(after.length<5)return {state:'wait',have:after.length};
  const ev=a=>({v:med(a.map(m=>{try{return calc([m]).axes[ax]}catch(e){return NaN}})),d:med(a.map(m=>Number(m.deaths)))});
  const b=ev(before),a=ev(after);return {state:'done',b,a,ok:a.v-b.v>=8&&a.d<=b.d*1.15}}
// --- ИНТЕРФЕЙС
const fmt=v=>Number.isFinite(v)?Math.round(v*10)/10:'—';
function card(t,why,s,ms,main){
  const st=s.tasks[t.id]||(s.tasks[t.id]={lvl:1,attempts:[],t3:null,done:null}),att=st.attempts,last=att[att.length-1];
  const vals=att.map(a=>a.val),best=vals.length?(t.hi?Math.max(...vals):Math.min(...vals)):null;
  const lv=st.done?'пройдено':['','Уровень 1 · базовый','Уровень 2 · стабильность','Уровень 3 · реальные матчи'][st.lvl];
  let prog='';
  if(st.lvl===1)prog=t.rel?'Первая попытка задаёт твою базу. Дальше нужно побить свой лучший результат.':`Цель: ${t.hi?'не меньше':'не больше'} ${t.g}. После первой успешной попытки можно перейти к стабильности.`;
  if(st.lvl===2){const z=stable(st);prog=`Стабильность: цель в 3 из последних 4 попыток и минимум в 2 разных дня. Сейчас ${z.good} из ${z.of}.`}
  if(st.lvl===3)prog='Уровень 3: сыграй ranked-матчи с этой целью, затем запиши хотя бы одну попытку на этом уровне (оценка по итогам реальных матчей). После этого появится кнопка подтверждения.';
  let tr='';
  if(st.lvl===3){const r=transfer(ms,t.sg[0],st.t3||Date.now());
    tr=({manual:'Автоматической проверки для этого навыка нет: оцени перенос ручным разбором 5 матчей.',nodates:'В данных нет дат матчей, перенос автоматически не проверить.',nobase:'Мало матчей до назначения для базы (нужно 10), автоматическая проверка недоступна.',wait:`Нужно 5 ranked-игр после перехода на уровень 3, сыграно ${r.have||0}.`,
      done:()=>`Ось «${AXN[t.sg[0]]}»: медиана до ${fmt(r.b.v)} → после ${fmt(r.a.v)}, смерти ${fmt(r.b.d)} → ${fmt(r.a.d)}. ${r.ok?'Улучшение подтверждено данными OpenDota (+8 и больше, смерти не выросли).':'Улучшение не подтверждено.'}`})[r.state];if(typeof tr==='function')tr=tr();tr=`<p class="trSrc">${tr}</p>`}
  const can=(st.lvl===1&&L1ok(st))?[2,'Перейти на уровень 2']:(st.lvl===2&&stable(st).ok)?[3,'Перейти на уровень 3']:(st.lvl===3&&att.some(a=>a.l===3))?[4,'Подтвердить: навык перенёсся']:null;
  const spark=(()=>{const a=att.slice(-20);if(a.length<2)return'';const v=a.map(x=>x.val),gl=t.rel?[]:[t.g],lo=Math.min(...v,...gl),hi=Math.max(...v,...gl),sp=(hi-lo)||1,X=i=>6+i*(288/(a.length-1)),Y=x=>54-(x-lo)/sp*44;
    return `<svg class="trSpark" viewBox="0 0 300 60" role="img" aria-label="Динамика попыток">${t.rel?'':`<line x1="0" x2="300" y1="${Y(t.g)}" y2="${Y(t.g)}" stroke="currentColor" stroke-dasharray="4 4" opacity=".4"/>`}<polyline fill="none" stroke="var(--gold)" stroke-width="2.5" points="${a.map((x,i)=>X(i)+','+Y(x.val)).join(' ')}"/>${a.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.val)}" r="3.5" fill="${x.ok?'var(--green)':'var(--gold)'}"/>`).join('')}</svg>`})();
  const pool=(window.__dpiPool||[]).slice(0,3).join(', ');
  return `<article class="trCard${main?' main':''}" data-id="${t.id}"><div class="trHead"><h3>${t.t}</h3><span class="trTag">${main?'Основное':'Дополнительное'}</span></div>
  <div class="trMeta"><span>${t.r?RN[t.r]:'Любая роль'}</span><span>${lv}</span><span>${VN[t.v]}</span><span>${t.d}</span></div>
  <p><b>Почему назначено.</b> ${why||'Общее задание, не связано с найденной слабостью.'}</p>
  <p><b>Герой.</b> ${t.h}${pool?`. Из твоего пула: ${esc(pool)}`:''}</p>
  <p><b>Условия.</b> ${t.c}</p>${variant(t,att.length)?`<p><b>Вариант.</b> ${variant(t,att.length)}</p>`:''}<p><b>Ограничения.</b> ${t.l}</p><p><b>Критерий успеха.</b> ${t.ok}</p>
  <p class="trNote">${VNOTE[t.v]}</p>
  <div class="trStats"><div><small>Прошлый</small><b>${last?last.val:'—'}</b></div><div><small>Рекорд</small><b>${best==null?'—':best}</b></div><div><small>Попыток</small><b>${att.length}</b></div></div>
  ${spark}<div class="trHist">${att.slice(-8).map(a=>`<i class="${a.ok?'ok':''}" title="${new Date(a.t).toLocaleDateString('ru-RU')} · ур.${a.l} · ${esc(a.hero||'')}">${a.val}</i>`).join('')}</div>
  <p class="trProg">${prog}</p>${tr}
  <div class="trForm"><input type="number" step="any" inputmode="decimal" placeholder="${t.u}" aria-label="${t.u}"><input type="text" placeholder="Герой" list="trHeroes"><button class="btn" data-a="add">Записать попытку</button><button class="btn secondary" data-a="skip">Другое задание</button>${can?`<button class="btn secondary" data-a="up" data-to="${can[0]}">${can[1]}</button>`:''}</div></article>`}
// --- ОКНО: предложение сбоку и само окно с заданиями (раздел на главной больше не показывается)
function ensureOverlay(){let ov=document.querySelector('#trOverlay');if(ov)return ov;ov=document.createElement('div');ov.id='trOverlay';ov.className='trOverlay';
  ov.innerHTML='<div class="trWin" role="dialog" aria-modal="true" aria-label="Тренировка твоей роли"><button type="button" class="trClose" aria-label="Закрыть">×</button><div class="trBody"></div></div>';
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.trClose'))closeTrain()});document.body.appendChild(ov);return ov}
function openTrain(){const ov=ensureOverlay();run();ov.classList.add('open');document.body.classList.add('trOpen');hideOffer()}
function closeTrain(){const ov=document.querySelector('#trOverlay');if(ov)ov.classList.remove('open');document.body.classList.remove('trOpen')}
function resetTrain(){closeTrain();const t=document.querySelector('#train');if(t)t.remove();hideOffer()}
function hideOffer(){const o=document.querySelector('#trOffer');if(!o)return;o.classList.remove('show');setTimeout(()=>o.remove(),350)}
function showOffer(){
  const id=(window.__dpiProfile||{}).account_id||'x',k='dpi-train-offer-'+id;
  try{if(sessionStorage.getItem(k))return}catch(e){}
  document.querySelectorAll('#trOffer').forEach(x=>x.remove());
  const o=document.createElement('aside');o.id='trOffer';o.className='trOffer';o.setAttribute('role','dialog');o.setAttribute('aria-label','Тренировка твоей роли');
  o.innerHTML='<button type="button" class="trOfferX" data-o="no" aria-label="Закрыть">×</button><b>Хочешь тренировку своей роли?</b><p>Короткие задания под твою роль и слабые зоны'+(window.__dpiRole?' · '+esc(window.__dpiRole):'')+'.</p><div class="trOfferBtns"><button type="button" class="btn" data-o="yes">Да, открыть</button><button type="button" class="btn secondary" data-o="no">Не сейчас</button></div>';
  o.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;try{sessionStorage.setItem(k,'1')}catch(_){}if(b.dataset.o==='yes')openTrain();else hideOffer()});
  document.body.appendChild(o);setTimeout(()=>o.classList.add('show'),1200)}
window.dpiOpenTrain=()=>openTrain();
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTrain()});
(function(){const l=document.querySelector('#landing');if(!l||!window.MutationObserver)return;new MutationObserver(()=>{if(l.style.display!=='none')resetTrain()}).observe(l,{attributes:true,attributeFilter:['style']})})();
function paint(){
  const app=document.querySelector('#app'),ms=window.__dpiMatches||[];let sec=document.querySelector('#train');
  if(!sec){sec=document.createElement('section');sec.id='train';sec.className='card trainSec';ensureOverlay().querySelector('.trBody').appendChild(sec)}
  const s=load(),auto=roleKeyFrom(ms),role=s.role||auto,info=(typeof roleInfoFrom==='function')?roleInfoFrom(ms):{};DPI_ROLE=role||DPI_ROLE;const sig=signals(ms);
  window.__dpiPool=(()=>{const c={};ms.forEach(m=>{c[m.hero_id]=(c[m.hero_id]||0)+1});return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id])=>((window.__dpiHeroes||[]).find(h=>Number(h.id)===Number(id))||{}).name).filter(Boolean)})();
  let body;
  if(!role)body='<p class="notice">Роль определена как смешанная, поэтому задания не назначаются. Выбери позицию вручную выше.</p>';
  else if(sig.n<12)body=`<p class="notice">Недостаточно данных: нужно минимум 12 ranked-игр длиннее 15 минут, сейчас ${sig.n}. Случайные задания не назначаются.</p>`;
  else{const r=select(sig,role,s);
    const nomap=r.weak.filter(a=>!CAT.some(t=>t.sg.includes(a)&&(t.r===role||t.r===0)&&!(s.tasks[t.id]&&s.tasks[t.id].done)));
    body=`<p class="trSrc">Оценка по нормам роли «${RN[role]}». Слабые зоны: ${r.weak.length?r.weak.map(a=>AXN[a]+' '+Math.round(sig[a].med)+'/100').join(', '):'не найдены'}.${nomap.length?' Для зон «'+nomap.map(a=>AXN[a]).join(', ')+'» новых заданий нет: все пройдены или в каталоге этой роли их пока нет.':''}</p>`+(r.picks.length?r.picks.map((p,i)=>card(p.t,p.why,s,ms,i===0)).join(''):`<p class="notice">Устойчивой слабой зоны не найдено: ни одна ось не ниже 45 стабильно. Можно взять общее задание.</p>${(g=>g?card(g,'',s,ms,false):'')(general(role,s,new Set()))}`);
    if(info.parsedShare!=null&&info.parsedShare<.7)body+=`<p class="trSrc">Разобрано матчей OpenDota: ${Math.round(info.parsedShare*100)}%. Часть сигналов считается неточнее.</p>`}
  const dn=Object.keys(s.tasks).filter(id=>s.tasks[id].done&&byId[id]).map(id=>byId[id].t),doneP=dn.length?'<p class="trSrc">Пройдено: '+dn.join(', ')+'. История этих заданий сохранена и попадёт в экспорт.</p>':'';
  const sk0=(s.skipped||[]).filter(id=>byId[id]&&!(s.tasks[id]&&s.tasks[id].done)),skP=sk0.length?'<p class="trSrc">Отложено: '+sk0.map(id=>`<button class="btn secondary" data-a="unskip" data-id="${id}">Вернуть «${byId[id].t}»</button>`).join(' ')+'</p>':'';
  const at0=Object.values(s.tasks).flatMap(t=>t.attempts.map(a=>a.t)),remind=(at0.length&&Date.now()-(s.lastExport||Math.min(...at0))>14*864e5)?'<p class="trSrc trWarn">Резервной копии давно не было, а история хранится только в этом браузере. <button class="btn secondary" data-a="exp">Сделать экспорт</button></p>':'';
  sec.innerHTML=`<h2>Персональный тренер</h2><div class="trTop"><label>Роль: <select data-a="role"><option value="0">Авто (${auto?RN[auto]:'не определена'})</option>${[1,2,3,4,5].map(i=>`<option value="${i}"${s.role===i?' selected':''}>${RN[i]}</option>`).join('')}</select></label>
  <span><button class="btn secondary" data-a="exp">Экспорт истории</button> <button class="btn secondary" data-a="imp">Импорт</button></span></div>${body}
  <datalist id="trHeroes">${(window.__dpiHeroes||[]).map(h=>`<option value="${esc(h.name)}">`).join('')}</datalist>
  ${doneP}${skP}${remind}<p class="trSrc">Подбор: данные OpenDota. Результаты тренировок: ручной ввод, хранятся только в этом браузере.</p>`;
  save(s)}
const run=()=>{const r0=DPI_ROLE;try{paint()}catch(e){console.warn('train',e);const x=document.querySelector('#train');if(x)x.innerHTML='<h2>Персональный тренер</h2><p class="notice">Раздел не смог отобразиться ('+esc(String(e.message))+'). Данные не потеряны, они лежат в браузере.</p>'}finally{DPI_ROLE=r0}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#train [data-a]');if(!b)return;const a=b.dataset.a,s=load();
  if(a==='add'){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}const c=b.closest('.trCard'),t=byId[c.dataset.id],v=parseFloat(c.querySelector('input[type=number]').value);if(!Number.isFinite(v))return;
    const st=s.tasks[t.id]||(s.tasks[t.id]={lvl:1,attempts:[],t3:null,done:null});st.attempts.push({t:Date.now(),val:v,hero:c.querySelector('input[type=text]').value.trim(),l:st.lvl,ok:okVal(t,v,st)});save(s);run()}
  if(a==='unskip'){s.skipped=(s.skipped||[]).filter(x=>x!==b.dataset.id);save(s);run()}
  if(a==='skip'){const id=b.closest('.trCard').dataset.id;s.skipped=(s.skipped||[]).concat(id);save(s);run()}
  if(a==='up'){const c=b.closest('.trCard'),st=s.tasks[c.dataset.id],to=Number(b.dataset.to);if(to===4)st.done=Date.now();else{st.lvl=to;if(to===3)st.t3=Date.now()}save(s);run()}
  if(a==='exp'){s.lastExport=Date.now();save(s);const u=document.createElement('a');u.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,1)],{type:'application/json'}));u.download='dpi-training.json';u.click();run()}
  if(a==='imp'){const t=prompt('Вставь JSON истории (экспорт из этого сайта):');if(!t)return;try{const j=JSON.parse(t);if(j.v!==1||typeof j.tasks!=='object')throw 0;save(j);run()}catch(_){alert('Файл не подходит: ожидается экспорт версии 1')}}});
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('#train select[data-a=role]')){const s=load();s.role=Number(e.target.value);save(s);run()}});
const prev=window.dpiEnhance;window.dpiEnhance=function(){prev&&prev();resetTrain();showOffer()};
})();
