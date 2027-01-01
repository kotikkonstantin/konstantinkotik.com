(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), cfg=window.COURSE;
const local=['localhost','127.0.0.1'].includes(location.hostname);
const preview=local||location.protocol==='file:';
const api=local?'/kotik-course':location.hostname==='konstantinkotik.com'&&cfg.active?cfg.api:'';
const inquiry=cfg.inquiries===true;
const params=new URLSearchParams(location.search);
const clean=v=>/^[a-z0-9_.-]{1,64}$/i.test(v||'')?v:'';
const tags=['source','medium','campaign','content'].map(k=>clean(params.get('utm_'+k))).join('|');
let ref={first:tags,last:tags};
try{
 const old=JSON.parse(sessionStorage.getItem('course01')||'null');
 if(old)ref={first:old.first,last:tags==='|||'?old.last:tags};
 sessionStorage.setItem('course01',JSON.stringify(ref));
}catch{}
const searchTag='yandex_direct|cpc|ai_search_01|';
function viewPlace(){
 if(![searchTag+'excel_01',searchTag+'documents_01'].includes(ref.last))return '';
 const type=performance.getEntriesByType?.('navigation')[0]?.type;
 if(type==='reload')return 'ad_reload';
 if(type==='back_forward')return 'ad_history';
 if(tags==='|||')return 'ad_saved';
 // Never include a click identifier in events or in tab storage.
 return params.get('yclid')?.trim()?'ad_marked':'ad_plain';
}
async function post(action,body={}){
 if(!api)throw new Error('Оформление временно недоступно.');
 const r=await fetch(api,{signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(16000):undefined,method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',keepalive:action==='event',body:JSON.stringify({action,...body})});
 const j=await r.json();
 if(!r.ok)throw new Error(j.error||'Не удалось выполнить запрос. Повторите позже.');
 return j;
}
function track(name,place=''){if(api)post('event',{name,place,...ref}).catch(()=>{})}
if(preview){
 const tip=document.createElement('div');tip.className='demo';
 tip.textContent=local?'Демонстрация · используйте адреса @example.com · письма и платежи отключены':'Предпросмотр · без списаний и отправки писем';
 $('body').append(tip);
}
all('[data-event]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.event)));
if($('#copy')){
 track('example');
 $('#copy').onclick=async()=>{
  $('#task').select();
  try{await navigator.clipboard.writeText($('#task').value);$('#copy').textContent='Задание скопировано'}catch{$('#copy').textContent='Скопируйте выделенный текст'}
 };
 $('#key').ontoggle=()=>{if($('#key').open)track('key')};
 return;
}
const form=$('#register'), F=form.elements, submit=$('#register button'), msg=$('#message'), result=$('#result'), resume=$('#resume');

let catalog=null,busy=false,nonce='';
const prices={first:15000,full:69000,rest:54000};
const special=location.hash.match(/^#(order|unsub|rest)-([a-zA-Z0-9_-]{43})$/);
const upgrade=special?.[1]==='rest'?special[2]:'';
const offline=location.protocol==='file:';
const money=p=>prices[p].toLocaleString('ru-RU')+' ₽';
if(['first','full'].includes(params.get('plan')))F.plan.value=params.get('plan');
if(upgrade&&!inquiry){F.plan.replaceChildren(new Option('Занятия 2–8 · 54 000 ₽','rest'));F.plan.disabled=true}
if(!inquiry){$('#buyTerms').hidden=false;F.offer.required=true}
if(preview)F.email.value='student'+Date.now().toString().slice(-6)+'@example.com';
function heading(){
 const p=F.plan.value;
 $('#joinTitle').textContent={first:'Ваша первая встреча',full:'Восемь встреч со мной',rest:'Продолжить курс'}[p];
 $('#joinInfo').textContent={first:'75 минут на вашу задачу. Если решите продолжить, я зачту всю сумму.',full:'Четыре недели. Все восемь занятий по 75 минут я провожу лично.',rest:'Первая встреча уже оплачена. Укажите адрес из первого заказа. Осталось семь индивидуальных занятий.'}[p]+' После оплаты согласуем время по почте.';
 submit.textContent=(preview?'Тест оплаты · ':'Оплатить · ')+money(p);
 if(inquiry){
  $('#joinInfo').textContent=p==='full'?'Все восемь занятий по 75 минут я провожу лично. Обсудим ваш проект и согласуем удобное время.':'На встрече разберём одну задачу за 75 минут. Если решите продолжить, я зачту всю сумму.';
  submit.textContent=preview?'Проверить форму':'Отправить заявку';
 }
 msg.textContent='';
}
F.plan.onchange=()=>{nonce='';heading()};F.email.oninput=()=>nonce='';heading();
function reset(){
 if(busy)return;
 if(special&&special[1]!=='rest'){location.assign('index.html?plan='+F.plan.value+'#join');return}
 if(!upgrade&&location.hash.startsWith('#order-'))history.replaceState(null,'',location.pathname+location.search+'#join');
 form.hidden=false;result.hidden=true;heading()
}
$('#again').onclick=()=>{reset();F.email.focus()};
function show(title,info,cta='',action=null){
 form.hidden=true;result.hidden=false;$('#again').hidden=false;
 all('#result .extra').forEach(x=>x.remove());
 $('#result h3').textContent=title;$('#result p').textContent=info;
 resume.hidden=!cta;resume.textContent=cta;resume.disabled=false;
 resume.onclick=async()=>{resume.disabled=true;try{await action()}catch(e){fail(e)}finally{resume.disabled=false}};
 result.focus({preventScroll:true});result.scrollIntoView({block:'center'});
}
function fail(e){show('Нужна повторная проверка',e.message||'Обновите страницу или напишите нам.')}
function selectRole(role){
 all('[data-role]').forEach(b=>{
  const on=b.dataset.role===role;
  $('#'+b.dataset.role).hidden=!on;b.setAttribute('aria-pressed',String(on));
 });F.role.value=role;
}
all('[data-role]').forEach(b=>b.onclick=()=>{selectRole(b.dataset.role);track('role',b.dataset.role)});
const role=params.get('role');
if(['marketing','manager','support'].includes(role))selectRole(role);
if(inquiry && !special && tags===searchTag+'excel_01' && (!role||role==='manager')){
 // The original Excel ad links directly to #projects. Keep that link working
 // while giving the navigation its own anchor for the three course projects.
 $('#projects').id='examples';
 $('nav a[href="#projects"]').href='#examples';
 $('header').id='projects';
 const hero=$('.hero');
 hero.className='shell excel-lesson';
 hero.replaceChildren($('#excelLesson').content.cloneNode(true));
 document.title='Как проверить отчёт в Excel с помощью ИИ · Константин Котик';
 selectRole('manager');
 const options=all('[data-excel-answer]');
 const prompt=$('#excelPrompt');
 let answered=false;
 options.forEach(btn=>btn.onclick=()=>{
  const right=btn.dataset.excelAnswer==='thu';
  options.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  all('.excel-task tbody tr').forEach(row=>{
   const [,total,late,share]=row.cells;
   share.textContent=Math.round(100*Number(late.textContent)/Number(total.textContent))+'%';
  });
  $('#excelResult').textContent=(right?'Верно. ':'В пятницу опозданий больше, но доля ниже. ')+
   'В четверг 3 из 20 — это 15%, в пятницу 6 из 50 — 12%.';
  prompt.hidden=false;
  if(!answered)track('quiz',right?'excel_right':'excel_retry');
  answered=true;
 });
}
all('[data-path]').forEach(a=>a.onclick=()=>{
 if(!upgrade)F.plan.value=a.dataset.path;nonce='';
 if(a.dataset.place==='excel')selectRole('manager');
 if(a.closest('.project'))F.role.value=a.closest('.project').id;
 reset();track('cta',a.dataset.place);
});
all('.choices button').forEach((b,i)=>b.onclick=()=>{
 all('.choices button').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
 $('#answer').textContent=(i===1?'Верно. ':'Два заказа. ')+'№ 901 упомянут дважды, № 903 опоздал. По № 902 нужно отдельно проверить платёж.';
 track('quiz',i===1?'correct':'incorrect');
});

function extra(label,href,click){
 const el=document.createElement(href?'a':'button');
 el.className='textlink extra';el.style.color='white';el.style.display='block';el.style.marginTop='16px';
 el.textContent=label;if(href)el.href=href;if(click)el.onclick=click;
 $('#again').before(el);
}
async function stage(j){
 const t=j.token;
 if(j.state==='paid'){
  nonce='';
  show(preview?'Тест пройден. Списания не было':'Оплата подтверждена',
  'Чтобы выбрать время, укажите два удобных варианта и свой часовой пояс. Я подтвержу встречу ответным письмом. Пока можете открыть учебное задание.',
  'Открыть задание',()=>location.assign('practice.html'));
  if(!preview)extra('Предложить время по почте ↗','mailto:kotikkonstantin@yandex.ru?subject='+encodeURIComponent('Занятие «ИИ в работе»')+'&body='+encodeURIComponent('Мне удобно … или … по часовому поясу … . Хочу разобрать задачу … .'));
  $('#again').hidden=true;return
 }
 if(j.state==='canceled'){
  nonce='';$('#again').hidden=false;
  return show('Оплата отменена','Заказ не оплачен. Можно вернуться к выбору формата.')
 }
 if(preview){
  const simulate=async state=>stage(offline?{state:state==='succeeded'?'paid':'canceled'}:await post('status',{token:t,simulate:state}));
  show('Проверка оплаты · '+money(j.plan),'Это демонстрация. Данные карты не нужны. Письма не отправляются.','Показать успешную оплату',()=>simulate('succeeded'));
  extra('Показать отмену','',()=>simulate('canceled'));return
 }
 show('Проверяем платёж','Если вы уже оплатили, дождитесь ответа банка. Повторно оплачивать заказ не нужно.','Проверить статус',async()=>stage(await post('status',{token:t})));
 if(j.url)extra('Вернуться к оплате ↗',j.url);
}
async function configure(){
 try{
  catalog=offline?{prices,enabled:true,schedule:'Предпросмотр. Без списаний и отправки писем.',terms:'offer.html'}:await post('catalog',{upgrade});
  if(!Object.keys(prices).every(k=>prices[k]===catalog.prices[k]))throw Error();
  if(inquiry){
   if(!offline&&!catalog.inquiries)throw Error();
   submit.disabled=false;
   return;
  }
  if(!catalog.enabled)throw Error();
  $('#availability').textContent=catalog.schedule;
  $('#offerLink').href=catalog.terms;submit.disabled=false;
 }catch{
  $('#availability').textContent='Форма временно недоступна. Напишите мне напрямую на почту.';
  submit.disabled=true;submit.textContent='Написать на почту';submit.hidden=true;msg.textContent='Записаться можно по ссылке рядом с формой.';
 }
}
F.email.addEventListener('focus',()=>track('start'),{once:true});
form.onsubmit=async e=>{
 e.preventDefault();if(busy||!catalog||submit.disabled||submit.hidden)return;
 busy=true;submit.disabled=true;msg.textContent=inquiry?'Отправляем заявку…':'Открываем оплату…';
 nonce=nonce||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 const plan=F.plan.value;
 try{
  if(inquiry){
   if(!offline)await post('inquire',{email:F.email.value,plan,role:F.role.value,consent:F.consent.checked,website:F.website.value,amount:prices[plan],...ref});
   msg.textContent='';
   show(preview?'Проверка формы завершена':'Заявка получена',preview?'Это предпросмотр. Заявка не отправлена.':'Я напишу на указанную почту в течение одного рабочего дня. Согласуем время и обсудим задачу. Вы ничего не оплатили.', 'Открыть учебный пример',()=>location.assign('practice.html'));
   form.reset();return;
  }
  const j=offline?{state:'pending',plan}:await post('pay',{email:F.email.value,plan,role:F.role.value,consent:F.consent.checked,marketing:false,website:F.website.value,accept:F.offer.checked,amount:prices[plan],nonce,terms:catalog.terms,schedule:catalog.schedule,upgrade,...ref});
  if(!offline&&!upgrade)history.replaceState(null,'','#order-'+j.token);
  if(j.state==='pending'&&j.url&&!preview){location.assign(j.url);return}
  msg.textContent='';await stage(j);
 }catch(err){msg.textContent=/[а-я]/i.test(err.message)?err.message:'Ответ не получен. Проверьте соединение и повторите попытку.'}
 finally{busy=false;submit.disabled=false}
};
if(!special){track('view',viewPlace());configure();return}
const [,kind,token]=special;
if(kind==='rest'&&inquiry){show('Согласуем продолжение по почте','Напишите на kotikkonstantin@yandex.ru с адреса первого заказа. Онлайн-оплата пока закрыта.');return}
if(kind==='rest'){configure();$('#join').scrollIntoView();return}
$('#joinTitle').textContent='ИИ в работе';$('#joinInfo').textContent='Личная ссылка. Не пересылайте её другим людям.';$('#availability').textContent='';
if(kind==='unsub')show('Отписаться от предложений?','Служебные письма о заказе продолжат приходить.','Отписаться',async()=>{await post('unsub',{token});show('Вы отписались','Предложения по этой подписке больше не придут.')});
if(kind==='order'){show('Проверяем заказ…','Дождитесь ответа');post('status',{token}).then(stage).catch(fail)}
$('#again').onclick=()=>{location.replace('index.html#join');location.reload()};
})();
