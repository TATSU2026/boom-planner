importScripts('engine.js?v=P6.3.8');
onmessage=e=>{
  try{postMessage({id:e.data.id,result:Planner.compute(e.data.input)});}
  catch(err){postMessage({id:e.data.id,error:String(err)});}
};
