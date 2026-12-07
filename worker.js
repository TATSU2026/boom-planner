importScripts('engine.js?v=L6.1.3');
onmessage=e=>{
  try{postMessage({id:e.data.id,result:Planner.compute(e.data.input)});}
  catch(err){postMessage({id:e.data.id,error:String(err)});}
};
