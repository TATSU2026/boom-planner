(()=> {
'use strict';
const original=[
 {name:'科菲',img:'kofi',role:'冻结联动',tip:'常带冰冻单位可考虑2命，雪崩命中后有 10 秒集火窗口。',skills:[
 ["主动 · 雪崩","队长移除附近一个冰冻目标身上的冰冻效果并对该目标造成额外伤害。该效果会扩散至附近其他冰冻目标。\n1级 · 能量消耗 7 (+5) · 雪崩伤害 300% +10%"],
 ["被动 · 寒流","为4.0格内的友方单位提供额外生命值。每过2秒，这些单位就会获得额外生命值，数值相当于队长最大生命值的5%。\n10级 · 额外生命值上限 65% +5%"],
 ["1命 · 寒意护体","通过寒流获得的生命值提升至7.5%。"],["2命 · 深度冻结","被雪崩命中的目标受到的伤害提升25%，持续10秒。"],["3命 · 额外训练","队长的主动和被动技能等级提升+2级。"],["4命 · 低温反馈","每有一个目标被雪崩命中，通过寒流获得的生命值就会提升0.2%，持续5秒。"],["5命 · 绝对零度","雪崩触发时，会在每个目标身上附加一枚炸药。当这些目标受到火焰伤害时，炸药会被引爆并造成伤害，数值相当于队长攻击伤害的1000%。"]]},
 {name:'安娜',img:'anna',role:'状态支援',tip:'2命给集火目标挂腐蚀。常用效果加时的玩家可再考虑3命。',skills:[
 ["主动 · 效果加时","发射一枚导弹，使范围内敌人的负面状态效果、友军的增益状态效果持续更长时间。\n10级 · 能量消耗 6 (+4) · 延长时间 7.5秒 +0.5秒"],["被动 · 能量转换","队长受到状态效果影响时会进行充能，每次充能可获得一枚集束弹药。充能有冷却时间。集束弹药会附加到她的攻击中。\n13级 · 充能冷却时间 4.5秒 · 充能攻击 集束弹药"],["1命 · 额外弹药","小分队队员获得状态效果时，队长可额外获得集束弹药。"],["2命 · 腐蚀弹","效果加时还可对目标区域内的敌方目标施加腐蚀效果，持续10秒。被腐蚀的目标会额外受到15%伤害。"],["3命 · 额外训练","队长的主动和被动技能等级提升+2级。"],["4命 · 原样奉还","队长身上的负面效果，也会反作用于效果的施加者。"],["5命 · 净化弹","效果加时还可清除友方目标身上的负面效果。"]]},
 {name:'林尼亚',img:'medic',role:'林尼亚 · 治疗支援',tip:'2命扩大减伤范围，4命为圈内部队增伤，5命解锁信标复活。',skills:[
 ["主动 · 治疗信标","治疗范围内的单位。当队长造成伤害时，下个治疗信标还会附加爆发治疗。爆发治疗总量相当于造成伤害的200%。爆发治疗的数值上限相当于队长最大生命值的300%。\n10级 · 能量消耗 6 (+6) · 持续时间 7.5秒 · 每秒治疗量 126 +7"],["被动 · 纳米机器集群","为队长附近4.0格内的部队提供减伤效果。\n13级 · 伤害减免 42%"],["1命 · 援助之手","治疗信标部署后，爆发治疗提供的治疗量中，超出单位最大生命值的部分将转化为护盾。护盾数值上限为单位最大生命值的30%。"],["2命 · 别怕，我来了！","纳米机器集群的效果范围提升至6.0格。"],["3命 · 额外训练","队长的主动和被动技能等级提升+2级。"],["4命 · 不要怕，动起来！","纳米机器集群还会额外为部队提供25%的伤害加成。"],["5命 · 绝不退场","治疗信标生效范围内的单位被消灭时，他们会被立刻复活！这一效果遵循常规复活的规则。"]]}
];
const $=id=>document.getElementById(id),val=id=>Number($(id).value);
const fullNames=['科菲·恩武努中尉','安娜·施林格尔中尉','林尼亚·弗里斯可达中尉'];
const nicknames=['冷酷法则！','战术戏法！','混乱也是治病良方！'];
const form=$('planner'), storageKey='elite-planner-v4', oldKey='elite-planner-v3';
const inputs=[...form.querySelectorAll('input:not([type=radio]),select')];
const {data,ui}=window.roster;
const ids=['anna','medic','kai','blob','phas','shark','heli','kofi'],u=i=>ui.zh[i];
// L6.2.1: new visitors start with no leaders chosen; later periods are only the player's forecast.
const EMPTY=()=>[null,null,null];
let order=EMPTY(),leaders=[],openSkills=false,observer;
// L6.2.2: phones and tablets (no mouse) — focusing a control inside a tap opens its picker or keyboard.
const touch=matchMedia('(hover: none) and (pointer: coarse)');
let lastPeriod=Planner.cycle().index,check=false;
const pref=form.elements.namedItem('strategy');
const entries=new Map(ids.map(id=>[id,{own:-1,target:'auto'}]));

const code=()=>window.plannerLocale?.language||'zh';
const t=text=>window.plannerLocale?.translate(text)??text;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function leader(id){
 if(!id)return {name:t('未选择队长'),full:t('未选择队长'),tag:'',img:'unknown',skills:[],empty:true};
 const i=Planner.defaults.indexOf(id),lang=code();
 if(i>=0){
   const l=original[i];
   return {...l,name:t(l.name),full:t(fullNames[i]),tag:t(nicknames[i]),skills:l.skills.map(([key,body],j)=>[t(key),t(body)])};
 }
 const l=(data[lang]||data.en)[id];
 return {...l,full:l.name,img:id,skills:l.skills.map(([key,body],j)=>{
  const prefix=j<2?({zh:['主动','被动'],ja:['アクティブ','パッシブ'],en:['Active','Passive']}[lang]?.[j]||l.prefix?.[j]||['◆','◇'][j]):t((j-1)+'命');
  return [prefix+' · '+key,body];
 })};
}
const rank=(n,i)=>n<0?t('未持有'):n===0?t('0命（本体）'):leaders[i].skills[n+1][0];
const badge=n=>n>=0?'<img class="rank-badge" src="assets/rank'+n+'.webp" alt="">':'';
function option(value,label,sel){return '<option value="'+value+'"'+(String(value)===String(sel)?' selected':'')+'>'+escape(label)+'</option>';}
function renderCards(focus){
 observer?.disconnect();
 leaders=order.map(leader);
 const cycle=Planner.cycle(),fmt=new Intl.DateTimeFormat(code(),{month:'short',day:'numeric'});
 $('cards').innerHTML=leaders.map((l,i)=>{
  const id=order[i],date=cycle.start+i*Planner.PERIOD;
  const title=t(u(24+i))+(i?t('（预测）'):'')+' · '+fmt.format(date)+' – '+fmt.format(date+Planner.PERIOD-Planner.GAP);
  const pickLabel=t(u(11));
  const pick=(l.empty?'<option value="" disabled selected>'+escape(t('请选择队长'))+'</option>':'')+ids.map(k=>option(k,leader(k).name,id)).join('');
  if(l.empty)return `<article class="empty"><div class="portrait"><img class="backdrop" src="assets/unknown.webp" alt=""><img class="cover" src="assets/unknown.webp" alt=""><div class="caption"><small>${title}</small><b>${escape(l.full)}</b></div></div>
  <div class="choose"><label><span>${pickLabel}</span><select id="pick${i}" required aria-label="${t(u(24+i))} · ${pickLabel}">${pick}</select></label></div>
  <div class="cardbody"><label>${t('当前命座')}<select id="own${i}" disabled><option>—</option></select></label><label class="goal-picker">${t('目标命座')}<select id="target${i}" disabled><option>—</option></select></label></div></article>`;
  const state=entries.get(id);
  const own=Array.from({length:7},(_,n)=>option(n-1,rank(n-1,i),state.own)).join('');
  const target=option('auto',t('自动推荐'),state.target)+option(-1,t('本期跳过'),state.target)+Array.from({length:6},(_,n)=>option(n,rank(n,i),state.target)).join('');
  const skills=l.skills.map(([k,v])=>'<div class="skill-row"><div class="skill-copy"><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div></div>').join('');
  return `<article><div class="portrait"><img src="assets/${id}.webp" alt="${escape(l.name)}"><div class="caption"><small>${title}</small><b>${escape(l.full)}</b><span>${escape(l.tag)}</span></div></div>
  <div class="choose"><label><span>${pickLabel}</span><select id="pick${i}" aria-label="${t(u(24+i))} · ${pickLabel}">${pick}</select></label></div>
  <button class="skill-toggle" type="button" aria-expanded="${openSkills}" aria-controls="skills0 skills1 skills2">${t(openSkills?'收起技能':'查看技能')}</button>
  <div class="cardbody"><label>${t('当前命座')}<select id="own${i}">${own}</select></label><label class="goal-picker">${t('目标命座')}<select id="target${i}">${target}</select></label>
  <div class="skills" id="skills${i}" ${openSkills?'':'hidden'}>${l.bio?'<p>'+escape(l.bio)+'</p>':''}<dl>${skills}</dl></div></div></article>`;
 }).join('');
 if(typeof ResizeObserver==='function'){
  observer=new ResizeObserver(alignSkills);
  document.querySelectorAll('.skill-copy,.skills>p').forEach(el=>observer.observe(el));
 }
 alignSkills();
 if(focus)$(focus)?.focus({preventScroll:true});
}
function alignSkills(){
 if(!openSkills)return;
 const lists=[...document.querySelectorAll('.skills dl')];
 if(!lists.length)return;
 const columns=new Set(lists.map(l=>l.closest('article').offsetTop)).size===1;
 const tops=lists.map(l=>l.getBoundingClientRect().top);
 lists.forEach((l,i)=>l.style.paddingTop=columns?(Math.max(...tops)-tops[i])+'px':'');
 for(let j=0;j<7;j++){
   const rows=lists.map(l=>l.children[j]);
   const h=columns?Math.max(...rows.map(row=>row.firstElementChild.getBoundingClientRect().height)):0;
   rows.forEach(row=>row.style.minHeight=h?h+'px':'');
 }
}
$('cards').onclick=e=>{
 const button=e.target.closest('.skill-toggle');if(!button)return;
 openSkills=!openSkills;
 document.querySelectorAll('.skill-toggle').forEach(b=>{b.setAttribute('aria-expanded',String(openSkills));b.textContent=t(openSkills?'收起技能':'查看技能');});
 document.querySelectorAll('.skills').forEach(el=>el.hidden=!openSkills);
 alignSkills();
};
function updateCard(el){
 const m=/^(pick|own|target)(\d)$/.exec(el.id);if(!m)return;
 const i=+m[2],old=order[i];
 if(m[1]==='pick'){
  if(!ids.includes(el.value))return;
  const j=order.indexOf(el.value);if(j===i)return;
  if(j!==-1)order[j]=old;
  order[i]=el.value;
  // L6.2.2: on phones, focusing the redrawn dropdown re-opened it after the pick; close it instead.
  if(touch.matches){el.blur();renderCards();}else renderCards(el.id);
 }else if(old)entries.get(old)[m[1]]=m[1]==='own'?Number(el.value):el.value;
}
function rotate(idx){
 const delta=idx-lastPeriod;
 if(!delta)return;
 if(delta>0){
  // Finished periods drop off the front; the newly opened later slots start unchosen.
  const shift=Math.min(delta,3);
  for(const id of order.slice(0,shift))if(id)entries.get(id).target='auto';
  order=order.slice(shift).concat(Array(shift).fill(null));
 }
 lastPeriod=idx;check=true;
}
let formatters,counted=null;
function clock(){
 const now=Date.now(), c=Planner.cycle(now),lang=code();
 if(c.index!==lastPeriod){rotate(c.index);renderCards();saveSettings();schedule();}
 // A page left open recalculates once the income still to come has changed.
 else if(counted!==null&&Planner.incomeLeft(monthlyIncome(),now)!==counted)schedule();
 if(formatters?.lang!==lang){
  const fmt=opts=>new Intl.DateTimeFormat(lang,opts);
  formatters={lang,local:fmt({year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'short'}),
   end:fmt({year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),
   day:new Intl.NumberFormat(lang,{style:'unit',unit:'day',unitDisplay:'short'})};
 }
 $('review').hidden=!check;
 $('local').textContent=formatters.local.format(now);
 $('deadline').textContent=formatters.end.format(c.closed?c.next:c.end);
 $('deadlineLabel').textContent=t(u(c.closed?39:2));
 $('timerLabel').textContent=t(u(c.closed?38:0));
 $('progressLabel').textContent=t(u(c.closed?37:31));
 $('season').classList.toggle('closed',c.closed);
 const s=Math.ceil(c.left/1000);
 $('timer').textContent=(s>=86400?formatters.day.format(Math.floor(s/86400))+' ':'')+[s/3600%24,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
 $('season').dataset.level=c.closed?'pause':s<=86400?'red':s<=259200?'amber':'green';
 $('progressText').textContent=c.day+' / 28';
 $('progress').style.width=(100*c.progress)+'%';

}
$('checked').onclick=()=>{check=false;clock();saveSettings();};
function hint(){
 const i=['combat','balanced','album'].indexOf(pref.value);
 $('strategyHint').textContent=t(u(i<0?36:8+i));
 $('strategy').classList.toggle('chosen',i>=0);
}

const reasons=[
 ['先解锁科菲，获得冻结联动与寒流生命支援。','1命加强寒流提供的生命值。','2命解锁 25% 易伤，适合冰冻队集中输出。','3命提升主动和被动等级，关键机制到位后再补数值。','4命强化雪崩与寒流联动，收益依赖实际命中数量。','5命需要火焰伤害引爆，预算充裕时再投入。'],
 ['先解锁安娜，获得状态延长能力。','1命让队员受到状态效果时也能提供弹药。','2命解锁 15% 腐蚀易伤，适合用余券补强集火输出。','3命提升两项技能等级，进一步强化状态支援。','4命将负面状态反作用于施加者，依赖战场环境。','5命增加友军净化，适合经常受到负面状态的队伍。'],
 ['先解锁林尼亚，获得治疗与减伤。','1命将溢出爆发治疗转成护盾。','2命将减伤范围扩大到 6 格，是通用支援的重要档位。','3命提升治疗与减伤技能等级。','4命为范围内部队提供 25% 伤害加成。','5命解锁信标范围内复活，是优先争取的完整支援档位。']
];
const SAMPLE_COUNT=Planner.SAMPLE_COUNT;
let runId=0,seq=0,timer=0,worker=null;
const pending=new Map();
try{
 if(location.protocol==='file:')throw Error();worker=new Worker('worker.js?v=L6.2.3');
 worker.onmessage=e=>{const p=pending.get(e.data.id);if(!p)return;pending.delete(e.data.id);e.data.error?p.fail():p.done(e.data.result);};
 worker.onerror=()=>{worker=null;for(const [id,p] of pending){pending.delete(id);p.fail();}};
}catch{worker=null;}
function compute(input){
 return new Promise(done=>{
  const local=()=>done(Planner.compute(input));
  if(!worker)return local();
  const id=++seq;pending.set(id,{done,fail:local});worker.postMessage({id,input});
 });
}
function schedule(){runId++;clearTimeout(timer);timer=setTimeout(calculate,200);}
const pct=x=>(x===1?'100':(100*x).toFixed(1))+'%';
function buildResult(r,owned,targets){
 const stop=i=>$('target'+i).value==='-1'||owned[i]===-1?'本期跳过':u(27);
 const label=targets.every(t=>t===null)?'自动推荐':targets.every(t=>t!==null)?'自选目标':'自选目标与自动推荐';
 const detail=(mean,p90,avail,chance)=>'<dl><div><dt>平均所需抽数</dt><dd>'+mean+'抽</dd></div><div><dt class="reserve"><span>建议准备抽数</span><span>（90%成功率）</span></dt><dd>'+p90+'抽</dd></div><div><dt>累计可用抽数</dt><dd>'+avail+'抽</dd></div>'+(typeof chance==='number'?'<div><dt>目标达成概率</dt><dd>'+pct(chance)+'</dd></div>':'')+'</dl>';
 const cards=leaders.map((l,i)=>'<article class="draw-card"><div class="draw-card-header"><img class="draw-avatar" src="assets/'+l.img+'.webp" loading="lazy" decoding="async" alt="'+l.name+'"><div><h4 class="draw-card-name">'+l.name+'</h4><div class="draw-card-goal">'+badge(r.goal[i])+'<span>目标'+(r.goal[i]===owned[i]&&stop(i)===u(27)?owned[i]+'命':r.goal[i]===owned[i]?'本期跳过':r.goal[i]+'命')+'</span></div></div></div><dl><div><dt>当前命座</dt><dd>'+(owned[i]<0?'未持有':owned[i]+'命')+'</dd></div></dl>'+detail(r.estimates[i].mean,r.estimates[i].p90,r.budget[i],r.leaders[i].chance)+'</article>').join('')
  +'<article class="draw-card draw-total"><div class="draw-card-header"><h4 class="draw-card-name">三期合计</h4></div>'+detail(r.total.mean,r.total.p90,r.budget[2])+'</article>';
 const merged=leaders.map((l,i)=>{
   const id=order[i],n=r.goal[i],idx=Planner.defaults.indexOf(id),rule=Planner.policy[id];
   const {next,key}=r.leaders[i];
   const manual=$('target'+i).value!=='auto';
   const line=(text,value)=>'<p class="advice-next"><span>'+text+'</span> <b>'+escape(rank(value.rank,i))+'</b> · <span>'+u(19)+'</span> <b>'+pct(value.chance)+'</b></p>';
   let reason;
   if(manual&&val('target'+i)===-1)reason=u(29);
   else if(n===owned[i]){
    if(manual)reason='本期无需追加抽取。';
    else if(rule.core===undefined)reason=n<0?(pref.value!=='combat'&&next?.chance<.9?u(28):u(14)):u(15);
    else if(!next)reason=u(15);
    else reason=next.chance<.9?u(28):u(14);
   }else if(idx>=0)reason=reasons[idx][n];
   else if(n===0)reason=rule.core===undefined?u(16):u(17);
   else reason=escape(l.skills[n+1][1]);
   const info='<p class="advice-reason">'+reason+'</p>'+(id==='kofi'&&n===3&&!manual?'<p class="advice-reason">'+reasons[0][5]+'</p>':'');
   const showNext=next&&!(rule.core===undefined&&pref.value==='combat'&&!manual)&&(!manual||val('target'+i)!==-1);
   return '<div class="why"><b class="advice-name">'+l.name+'</b>'+info+
     (showNext?line(u(next.rank===rule.core?18:32),next):'')+(key&&showNext?line(u(18),key):'')+'</div>';
 }).join('');

 return '<small>'+label+'</small><div class="recommendations">'+r.goal.map((n,i)=>'<div class="recommendation">'+badge(n)+'<div><b>'+leaders[i].name+'</b><span>'+(n===owned[i]?stop(i):escape(rank(n,i)))+'</span></div></div>').join('')+'</div>'
  +(r.copies[2]===0?'<p class="note">'+u(22)+'</p>':'')
  +(r.chance<.9?'<p class="note">当前预算下，按期达成全部目标的把握低于90%。可以降低自选目标，或增加每月可攒抽数。</p>':'')
  +'<div class="statrow"><div class="stat">'+u(13)+'<b>'+r.monthly+' 抽</b></div><div class="stat">三期可用总抽数<b>'+r.budget[2]+' 抽</b></div><div class="stat">全部目标的模拟达成率<b>'+(r.copies[2]?'模拟达成率'+pct(r.chance):'—')+'</b></div></div>'
  +'<h3 class="draw-title">达到目标需要多少抽</h3><div class="result-cards">'+cards+'</div>'
  +'<p class="note">例如，平均需91抽，建议准备141抽，表示约90%的模拟在141抽以内达标，约10%需要更多抽数。</p><p class="note">累计可用抽数为截至该期结束、扣除花费前的总预算。单期所需抽数从上一目标达成后起算，跳过或已达标计为0抽。三期合计按完整招募过程模拟。</p>'
  +'<h3 class="draw-title">推荐方案说明</h3><div class="advice advice-merged">'+merged+'</div><p class="note">本期按剩余时间折算月收入，后两期各计入一整月。保底跨期继承，200个秘钥碎片折算1抽。</p>';
}
function calculate(){clearTimeout(timer);
 saveSettings();
 const mine=++runId;
 counted=Planner.incomeLeft(monthlyIncome());
 const missingLeader=order.some(id=>!id);
 if(!pref.value||missingLeader||!form.checkValidity()){ $('results').removeAttribute('aria-busy');
   $('results').innerHTML=(!pref.value?'<p>'+u(36)+'</p>':'')+(missingLeader?'<p>请选择三期队长。后两期可按你的预测选择。</p>':'')+($('plan').querySelector(':invalid')?'<p>请填写核心秘钥、秘钥碎片、距离保底次数和保底类型。每月抽数可留空，留空按 0 计算。</p>':'');
   $('state').textContent='填写完整后自动生成建议';
   return false;
 }
 const owned=[0,1,2].map(i=>val('own'+i));
 const targets=owned.map((n,i)=>$('target'+i).value==='auto'?null:Math.max(n,val('target'+i)));
 $('state').textContent='正在计算…';$('results').setAttribute('aria-busy','true');
 compute({ids:order.slice(),mode:pref.value,owned,targets,monthly:monthlyIncome(),current:counted,tickets:val('tickets'),pieces:val('pieces'),remaining:val('remaining'),guaranteed:val('up')===1,count:SAMPLE_COUNT}).then(r=>{
  if(mine!==runId)return;
  $('results').innerHTML=buildResult(r,owned,targets);
  $('results').removeAttribute('aria-busy');$('state').textContent='已自动生成建议';
 });
}
function saveSettings(){
 try{
   const fields=Object.fromEntries(inputs.map(el=>[el.id,el.value]));
   fields.chosenStrategy=pref.value;
   localStorage.setItem(storageKey,JSON.stringify({fields,order,entries:Object.fromEntries(entries),period:lastPeriod,check}));
 }catch{}
}
function restore(){
 try{
   const data=JSON.parse(localStorage.getItem(storageKey)||'null');
   const fields=data?.fields||JSON.parse(localStorage.getItem(oldKey)||'{}');
   // Earlier builds auto-saved combat even when the player never chose it.
   const selected=fields.chosenStrategy??(['balanced','album'].includes(fields.strategy)?fields.strategy:'');
   if(['combat','balanced','album'].includes(selected))pref.value=selected;
   for(const el of inputs)if(el.id in fields){
     const old=el.value;el.value=fields[el.id];
     if(el.tagName==='SELECT'&&el.selectedIndex<0)el.value=old;
   }
   const chosen=data?.order?.filter(Boolean)||[];
   if(data?.order?.length===3&&new Set(chosen).size===chosen.length&&data.order.every(id=>id===null||ids.includes(id)))order=data.order;
   ids.forEach((id,i)=>{
     const state=data?.entries?.[id]||{own:fields['own'+i],target:fields['target'+i]};
     if(/^(?:-1|[0-5])$/.test(state.own))entries.get(id).own=+state.own;
     if(/^(?:auto|-1|[0-5])$/.test(state.target))entries.get(id).target=String(state.target);
   });
   if(Number.isInteger(data?.period)){
     lastPeriod=data.period;check=!!data.check;rotate(Planner.cycle().index);
   }
 }catch{}
}

function sourceTotal(){
 let sum=0;
 for(let i=0;i<8;i++)sum+=val('amount'+i);
 return sum;
}
function monthlyIncome(){return sourceTotal();}
function updateIncome(){
 $('incomeSum').textContent='合计每月 '+sourceTotal()+' 抽';
}
function fillIncome(values){
 values.forEach((value,i)=>{$('amount'+i).value=String(value);});
 updateIncome();
 calculate();
}
let pendingFill=null;
function askFill(values){
 // Only ask when something would actually be overwritten.
 if(sourceTotal()===0)return fillIncome(values);
 pendingFill=values;
 openDialog($('confirmFill'),document.activeElement);
}
$('confirmFillOk').onclick=()=>{$('confirmFill').close();if(pendingFill)fillIncome(pendingFill);pendingFill=null;};
$('fillFree').onclick=()=>askFill([15,10,5,5,0,16,8,10]);
$('fillPaid').onclick=()=>askFill([15,10,5,20,100,38,26,10]);
$('clearIncome').onclick=()=>fillIncome(Array(8).fill(''));
$('resetAll').onclick=()=>openDialog($('confirmReset'),$('resetAll'));
$('confirmResetOk').onclick=()=>{
 $('confirmReset').close();
 try{localStorage.removeItem(storageKey);localStorage.removeItem(oldKey);}catch{}
 form.reset();order=EMPTY();openSkills=false;check=false;
 for(const id of ids)entries.set(id,{own:-1,target:'auto'});
 refresh();
};
function refresh(){
 renderCards();hint();clock();updateIncome();calculate();
}
form.oninput=e=>{
 updateCard(e.target);
 if(e.target.name==='strategy'){hint();calculate();return;}
 updateIncome();saveSettings();schedule();
};
// L6.2.2: with something still empty, "查看 AI 推荐" takes the player to the first empty item and flashes it.
function firstMissing(){
 if(!pref.value)return document.querySelector('#strategy .options');
 const slot=order.findIndex(id=>!id);
 if(slot!==-1)return $('pick'+slot);
 const bad=$('plan').querySelector(':is(input,select):invalid');
 return !bad?null:bad.id==='remaining'?$('remainingBtn'):bad.id==='up'?document.querySelector('.bf-seg'):bad;
}
function nudge(el){
 el.scrollIntoView({behavior:'smooth',block:'center'});
 if(!touch.matches)(el.matches('input,select,button')?el:el.querySelector('input,button'))?.focus({preventScroll:true});
 document.querySelectorAll('.nudge').forEach(n=>n.classList.remove('nudge'));void el.offsetWidth;el.classList.add('nudge');
 clearTimeout(nudge.timer);nudge.timer=setTimeout(()=>el.classList.remove('nudge'),2000);
}
// The browser's own check would stop the click first (and cannot point at the hidden native pickers), so the page does it.
form.noValidate=true;
form.onsubmit=e=>{e.preventDefault();calculate();const missing=firstMissing();if(missing)nudge(missing);else $('results').scrollIntoView({behavior:'smooth'});};
restore();refresh();
document.addEventListener('planner-language',refresh);
setInterval(clock,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)clock();});
window.addEventListener('pageshow',clock);
})();

function openDialog(dialog,opener){
 dialog._opener=opener||document.activeElement;
 dialog.showModal();
}
document.querySelectorAll('dialog').forEach(dialog=>{
 // Close when the grey area outside the dialog is clicked.
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{const o=dialog._opener;dialog._opener=null;if(o&&o.isConnected)o.focus({preventScroll:true});});
});
document.querySelectorAll('[data-open-dialog]').forEach(button=>{
 button.onclick=()=>openDialog(document.getElementById(button.dataset.openDialog),button);
});
document.querySelectorAll('[data-close-dialog]').forEach(button=>{
 button.onclick=()=>button.closest('dialog').close();
});

// ---- L6.1.4 budget pickers (the hidden native selects keep the value, validation and saving)
(()=>{
 const rem=document.getElementById('remaining'),up=document.getElementById('up');
 const trig=document.getElementById('remainingBtn'),grid=document.getElementById('remainingGrid');
 const cells=[...grid.querySelectorAll('button')],seg=[...document.querySelectorAll('.bf-seg button')];
 function sync(){
  trig.querySelector('.bf-value').textContent=rem.value;
  for(const c of cells)c.setAttribute('aria-pressed',String(c.dataset.v===rem.value));
  for(const s of seg)s.setAttribute('aria-pressed',String(s.dataset.v===up.value));
 }
 function set(sel,v){sel.value=v;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));sync();}
 function open(){
  grid.hidden=false;trig.setAttribute('aria-expanded','true');
  (cells.find(c=>c.dataset.v===rem.value)||cells[0]).focus();
 }
 function close(focus){
  if(grid.hidden)return;
  grid.hidden=true;trig.setAttribute('aria-expanded','false');
  if(focus)trig.focus();
 }
 trig.addEventListener('click',e=>{e.preventDefault();grid.hidden?open():close(true);});
 grid.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();set(rem,b.dataset.v);close(true);});
 grid.addEventListener('keydown',e=>{
  const i=cells.indexOf(document.activeElement);if(i<0)return;
  const rtl=document.documentElement.dir==='rtl';
  const step={ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1,ArrowDown:10,ArrowUp:-10}[e.key];
  if(step){e.preventDefault();cells[Math.min(cells.length-1,Math.max(0,i+step))].focus();}
  else if(e.key==='Escape'){e.preventDefault();close(true);}
  else if(e.key==='Tab')close(false);
 });
 document.addEventListener('click',e=>{if(!e.target.closest('.bf-picker'))close(false);});
 for(const s of seg)s.addEventListener('click',e=>{e.preventDefault();set(up,s.dataset.v);});
 const form=document.getElementById('planner');
// Only the boxes themselves respond: clicks on the label text or the empty part of a row do nothing
 // (otherwise the browser forwards them to the first control in the row, including the hidden native select).
 for(const row of document.querySelectorAll('#plan .budget-fields > .fields > label')){
  row.addEventListener('click',e=>{if(!e.target.closest('input,button,.bf-picker,.bf-seg'))e.preventDefault();});
 }
 form.addEventListener('input',sync);
 form.addEventListener('reset',()=>setTimeout(sync));
 sync();
})();
