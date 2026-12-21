'use strict';
const Planner = (() => {
  // Rates by attempt since the previous drop in that category, in percent.
  const expand = rows => rows.flatMap(([count, rate]) => Array(count).fill(rate));
  const lieutenant = expand([[1,1],[4,.2],[4,.25],[5,.3],[5,.35],[5,.4],[5,.45],[5,.5],[5,.55],[5,.6],[5,.65],[5,.7],[4,.75],[1,2.7],[1,4.1],[1,2.5],[1,3],[1,4],[1,5],[1,7],[1,9],[1,11],[1,13],[1,15],[1,17],[1,19],[1,21],[1,23],[1,25],[1,27],[2,30],[3,100]]);
  const sergeant = expand([[1,2.4],[3,.6],[2,.7],[5,.8],[4,.9],[6,1],[1,1.3],[1,1.5],[1,1.7],[1,1.9],[1,2.1],[1,2.3],[1,2.5],[1,4],[2,6],[1,8],[1,9],[1,10],[1,15],[1,20],[2,25],[2,100]]);
  const gadget = [.5,6,8,10,12,14,20,20,20,100];
  const SAMPLE_COUNT=10000, MAX_COPIES=18, PACK_SIZE=40, FRAGMENTS_PER_PULL=200; // 3 leaders x 6 copies (rank 0..5) at most
  let cacheKey='', cached;
  function samples(pity, guaranteed, gear, soldier, count=SAMPLE_COUNT) {
    const key=[pity,guaranteed,gear,soldier,count].join(',');
    if (key===cacheKey) return cached;
    let seed=1;
    const roll=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
    const paths=[];
    for(let trial=0;trial<count;trial++){
      seed=(Math.imul(trial+1,0x9E3779B1)^731931)>>>0||1; roll();roll();roll(); // every trial has its own seed
      let l=pity,g=gear,s=soldier,up=guaranteed,pulls=0;
      const costs=[0];
      while(costs.length<=MAX_COPIES){
        pulls++;
        const a=gadget[Math.min(g++,9)], b=sergeant[Math.min(s++,39)], c=lieutenant[Math.min(l++,79)];
        const r=roll()*100;
        if(a===100 || (b<100 && c<100 && r<a)){g=0;continue;}
        if(b===100 || (c<100 && r<a+b)){s=0;continue;}
        if(c===100 || r<a+b+c){
          l=0;
          if(up || roll()<.5){costs.push(pulls);up=false;}else up=true;
        }
      }
      paths.push(costs);
    }
    cacheKey=key;cached=paths;return paths;
  }
  function limits(stock,fragments,months){
    let tickets=stock, pieces=fragments;
    return months.map(m=>{tickets+=m.tickets;pieces+=m.fragments;return tickets+Math.floor(pieces/FRAGMENTS_PER_PULL);});
  }
  function assess(owned,goal,budget,paths){
    let total=0;
    const copies=goal.map((v,i)=>total+=Math.max(0,v-owned[i]));
    let wins=0,missing=0;
    for(const path of paths){
      const deficit=Math.max(0,...copies.map((n,i)=>(path[n]??Infinity)-budget[i]));
      if(deficit===0)wins++;
      missing+=Math.ceil(deficit/PACK_SIZE);
    }
    return {chance:wins/paths.length,packs:missing/paths.length,copies};
  }
  const DAY=86400000, PERIOD=28*DAY, EPOCH=Date.UTC(2026,10,23,8);
const GAP=30*60*1000;
  function cycle(now=Date.now()){
    const index=Math.floor((now-EPOCH)/PERIOD);
    const start=EPOCH+index*PERIOD, next=start+PERIOD, end=next-GAP;
    const closed=now>=end;
    return {index,start,end,next,closed,day:Math.floor((now-start)/DAY)+1,
      progress:Math.min(1,(now-start)/(PERIOD-GAP)),left:(closed?next:end)-now};
  }
  // The part of the monthly income still to come before the current event closes.
  const incomeLeft=(monthly,now=Date.now())=>Math.round(monthly*(1-cycle(now).progress));
  const policy={
    kofi: {stops:[0,2,3],core:0},
    anna: {stops:[0,1,2,3],core:1},
    medic:{stops:[0,1,2,4,5],core:2},
    kai: {stops:[0,5],core:5},
    phas: {stops:[0,4],core:4},
    blob: {stops:[0]}, shark:{stops:[0]}, heli:{stops:[0]}
  };
  const defaults=['kofi','anna','medic'];
  // Compare only incremental gains, in priority groups. Neither the event
  // number nor a previously owned rank earns points on its own.
  function value(id,own,goal,mode){
    const gain=n=>Number(own<n && goal>=n);
    const base=gain(0), full=mode==='album', pet=policy[id].core===undefined;
    const v=[full*base,0,0,0,0,0,0,0,0,0,-(goal-own)];
    if(id==='medic'){
      v[1]=6*base; v[2]=6*gain(2); v[3]=2*gain(1);
      v[4]=5*gain(4)+gain(5)*(own===4?7:4);
    }
    if(id==='kofi'){v[1]=5*base;v[4]=3*gain(2);v[7]=3*gain(3);}
    if(id==='anna'){v[2]=4*gain(1);v[3]=3*base;v[7]=4*gain(2);v[9]=gain(3);}
    if(id==='kai'||id==='phas'){
      const core=policy[id].core, finish=gain(core), near=own===core-1;
      v[5]=near*finish*(id==='kai'?5:4);
      v[6]=2*base;
      v[9]=finish*(id==='kai'?4:3);
    }
    if(pet && mode!=='combat')v[8]=base;
    return v;
  }
  function compare(a,b){
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];
    return 0;
  }
  function planTargets(owned,targets,budget,paths,ids=defaults,mode='combat'){
    const fixed=targets.map((t,i)=>t===null?owned[i]:Math.max(t,owned[i]));
    const choices=ids.map((id,i)=>{
      if(targets[i]!==null)return [fixed[i]];
      const p=policy[id],ranks=mode==='combat'&&p.core===undefined?[]:p.stops;
      return [owned[i],...ranks.filter(n=>n>owned[i])];
    });
    let goal=fixed, best=null, bestChance=-1;
    const minimum=assess(owned,fixed,budget,paths);
    // Never add risk if even the user-specified goals are below threshold.
    if(minimum.chance>=.9){
      for(const a of choices[0])for(const b of choices[1])for(const c of choices[2]){
        const option=[a,b,c];
        const score=option.map((g,i)=>value(ids[i],owned[i],g,mode))
          .reduce((u,v)=>u.map((n,j)=>n+v[j]));
        
        const cmp=best?compare(score,best):1;
        if(cmp<0)continue;
        const {chance}=assess(owned,option,budget,paths);
        if(chance>=.9 && (cmp>0||chance>bestChance||(chance===bestChance&&compare(option,goal)>0))){
          goal=option;best=score;bestChance=chance;
        }
      }
    }
    return {goal,...assess(owned,goal,budget,paths)};
  }
  function recommend(owned,budget,paths,ids,mode){
    return planTargets(owned,[null,null,null],budget,paths,ids,mode);
  }


  function drawStats(paths, start, end) {
    const draws = paths.map(path => path[end] - path[start]).sort((a,b) => a-b);
    const sum = draws.reduce((total,n) => total+n, 0);
    return {mean: Math.round(sum/draws.length), p90: draws[Math.ceil(.9*draws.length)-1]};
  }
  // One call for the whole page: plain data in, plain data out (also used inside the Web Worker).
  function compute({owned,targets,monthly,tickets,pieces,remaining,guaranteed,count=SAMPLE_COUNT,ids=defaults,mode='combat',current=monthly}) {
    // The stock already holds what the current event has paid out so far, so that event only adds `current`.
    const budget=limits(tickets,pieces,[current,monthly,monthly].map(tickets=>({tickets,fragments:0})));
    const paths=samples(80-remaining,guaranteed,0,0,count);
    const rec=planTargets(owned,targets,budget,paths,ids,mode);
    const estimates=rec.copies.map((end,i)=>drawStats(paths,i?rec.copies[i-1]:0,end));
    const total=drawStats(paths,0,rec.copies[2]);
    const leaders=rec.goal.map((g,i)=>{
      const end=rec.copies[i], needs=end>(i?rec.copies[i-1]:0);
      const chance=needs?paths.filter(path=>rec.copies.slice(0,i+1).every((n,k)=>path[n]<=budget[k])).length/paths.length:null;
      const {stops,core}=policy[ids[i]];
      const rank=stops.find(r=>r>g);
      const assessAt=rank=>({rank,chance:assess(owned,rec.goal.map((v,j)=>j===i?rank:v),budget,paths).chance});
      const next=rank!==undefined?assessAt(rank):null;
      const key=core>g&&core!==rank?assessAt(core):null;
      return {chance,next,key};
    });
    return {goal:rec.goal,chance:rec.chance,copies:rec.copies,budget,estimates,total,leaders,monthly,count:paths.length};
  }
  return {samples,limits,assess,recommend,planTargets,drawStats,compute,cycle,incomeLeft,GAP,policy,defaults,PERIOD,SAMPLE_COUNT};
})();
if(typeof module!=='undefined')module.exports=Planner;
