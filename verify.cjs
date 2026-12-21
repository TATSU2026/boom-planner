const p=require('./engine'),assert=require('node:assert/strict');
const ms=Date.parse('2026-12-21T08:00:00Z');
for(const offset of [0,1,2,8,12,50]){
 const opening=ms+offset*p.PERIOD, close=opening-1800000;
 const c=p.cycle(close-1000), gap=p.cycle(close), next=p.cycle(opening);
 assert.equal(c.day,28);assert.equal(c.closed,false);assert.equal(c.left,1000);
 assert.equal(gap.index,c.index);assert.equal(gap.closed,true);assert.equal(gap.left,1800000);
 assert.equal(gap.progress,1);assert.equal(gap.next,opening);
 assert.equal(p.cycle(opening-1000).left,1000);
 assert.equal(next.index,c.index+1);assert.equal(next.day,1);
 assert.equal(next.closed,false);assert.equal(next.left,p.PERIOD-1800000);
}
const input={owned:[-1,-1,-1],targets:[null,null,null],monthly:0,tickets:300,pieces:0,remaining:80,guaranteed:false,ids:['kai','phas','shark']},run=(v={})=>p.compute({...input,...v});
assert.deepEqual(run().goal,[0,0,-1]);
assert.deepEqual(run({tickets:3000}).goal,[5,4,-1]);
assert.deepEqual(run({tickets:3000,mode:'balanced'}).goal,[5,4,0]);
assert.deepEqual(run({tickets:3000,ids:p.defaults}).goal,[3,3,5]);
assert.deepEqual(run({tickets:3000,ids:['blob','heli','shark']}).goal,[-1,-1,-1]);
assert.deepEqual(run({tickets:3000,ids:['blob','heli','shark'],mode:'album'}).goal,[0,0,0]);
assert.deepEqual(run({owned:[4,3,0]}).goal,[5,4,0]);
assert.deepEqual(run({tickets:0,targets:[5,null,null]}).goal,[5,-1,-1]);
assert.deepEqual(run({tickets:0,targets:[-1,-1,-1],owned:[3,-1,1]}).goal,[3,-1,1]);
assert.deepEqual(run({tickets:0,pieces:399,monthly:69}).budget,[70,139,208]);
assert.deepEqual(run({tickets:1000,targets:[1,2,3]}).goal,[1,2,3]);
assert.deepEqual(run({tickets:1,remaining:1,guaranteed:true}).goal,[0,-1,-1]);
assert.deepEqual(run({tickets:200,monthly:69}).budget,[269,338,407]);
const real=run({monthly:69,tickets:161,ids:['kai','blob','medic']});
assert.equal(real.chance,.9356);assert.deepEqual(real.goal,[-1,-1,2]);
assert.equal(real.leaders[1].next.chance,.5261);
// L6.2.3: the current event only adds the income still to come (player report: 171 pulls, 67 a month).
const at=s=>p.incomeLeft(67,Date.parse(s));
assert.equal(at('2026-11-23T08:00:00Z'),67);assert.equal(at('2026-12-07T08:00:00Z'),33);
assert.equal(at('2026-12-21T02:57:00Z'),0);assert.equal(at('2026-12-21T07:45:00Z'),0);assert.equal(at('2026-12-21T08:00:00Z'),67);
assert.deepEqual(run({tickets:171,monthly:67,current:0}).budget,[171,238,305]);
assert.deepEqual(run({tickets:171,monthly:67,current:67}).budget,[238,305,372]);
const all=Object.keys(p.policy);let n=0;
for(const a of all)for(const b of all)for(const c of all){
 const ids=[a,b,c];if(new Set(ids).size<3)continue;
 for(const mode of ['combat','album','balanced']){
  const r=run({ids,mode,count:160,monthly:69});
  assert(r.chance>=.9);
  ids.forEach((id,i)=>{const v=r.goal[i];assert(v===-1||p.policy[id].stops.includes(v));if(mode==='combat'&&p.policy[id].core===undefined)assert.equal(v,-1)});
  n++;
 }
}
console.log(n,'order/mode checks and all reference cases passed')

