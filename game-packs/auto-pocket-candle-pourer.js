/* Pocket Candle Pourer — prepare clean-burning candles with the right wax, flow and wick. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Candle Pourer','strategy','🕯️','Pour three small-batch candles by balancing wax temperature, pour flow and wick choice.','Match the temperature and pour flow shown on each order card, then choose cotton or wood wick and pour. A bad pour ruins a batch; three ruined batches end the shift.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const orders=[
   {name:'AURORA',temp:74,flow:3,wick:0,color:'#f4c96b',scent:'CITRUS'},
   {name:'HARBOR',temp:82,flow:2,wick:1,color:'#8ab6c9',scent:'SEA SALT'},
   {name:'ORCHARD',temp:77,flow:4,wick:0,color:'#c6a0d8',scent:'APPLE BLOSSOM'}
  ];
  function reset(s){s.batch=0;s.temp=70;s.flow=2;s.wick=0;s.flaws=0;s.poured=[];s.note='Set the wax temperature and flow, then pour.';s.t=120;s.ended=false;}
  function adjust(s,key,delta,min,max){if(!s.ended)s[key]=Math.max(min,Math.min(max,s[key]+delta));}
  function pour(s){
   if(s.ended)return;
   const o=orders[s.batch];
   if(s.temp===o.temp&&s.flow===o.flow&&s.wick===o.wick){
    s.poured.push(s.batch);api.addScore(40);api.beep(560+s.batch*70);s.batch++;
    if(s.batch===orders.length){api.finish(true,'Three clean-burning candles poured and ready for the shelf.');return;}
    s.temp=70;s.flow=2;s.wick=0;s.note='Batch accepted. Prepare '+orders[s.batch].name+'.';
   }else{
    s.flaws++;api.beep(145);
    if(s.temp!==o.temp)s.note=s.temp<o.temp?'Wax too cool. Raise the temperature.':'Wax too hot. Lower the temperature.';
    else if(s.flow!==o.flow)s.note=s.flow<o.flow?'Pour is too slow. Increase flow.':'Pour is too fast. Reduce flow.';
    else s.note='Wrong wick for this blend. Toggle the wick choice.';
    if(s.flaws>=3)api.finish(false,'Three batches were spoiled by poor pours.');
   }
  }
  return{
   init(){reset(api.state);api.controls([['TEMP −','temp-down',true],['TEMP +','temp-up',true],['FLOW −','flow-down',true],['FLOW +','flow-up',true],['TOGGLE WICK','wick-toggle',true],['POUR CANDLE','pour',true],['RESTART','restart']]);},
   action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
    if(name==='temp-down')adjust(s,'temp',-1,60,90);
    if(name==='temp-up')adjust(s,'temp',1,60,90);
    if(name==='flow-down')adjust(s,'flow',-1,1,5);
    if(name==='flow-up')adjust(s,'flow',1,1,5);
    if(name==='wick-toggle')s.wick=1-s.wick;
    if(name==='pour')pour(s);
   },
   update(dt){const s=api.state;if(s.ended)return;s.t=Math.max(0,s.t-dt);if(s.t===0)api.finish(false,'The wax cooled before the shift was complete.');},
   timeout(){if(!api.state.ended)api.finish(false,'The wax cooled before the shift was complete.');},
   draw(){const s=api.state,o=orders[Math.min(s.batch,2)];base('#28253a');T('POCKET CANDLE POURER',180,29,19,'#ffe7b3');T('BATCH '+Math.min(s.batch+1,3)+'/3 · '+o.name,180,57,12,'#c5d9ec');
    R(24,78,312,118,'#3c3b52',15);T('ORDER CARD · '+o.scent,180,101,11,'#ffe3a2');T('TARGET  '+o.temp+'°C  ·  FLOW '+o.flow,180,131,15,'#ffffff');T('WICK  '+(o.wick?'WOOD':'COTTON'),180,160,12,'#b9d9e8');
    R(24,211,312,165,'#353348',15);R(132,233,96,118,'#d8d2c8',13);R(140,244,80,100,o.color,8);R(140,244,80,Math.max(8,100-(s.batch*14)),'#fff4d7',8);L(180,230,180,214,'#fff2d0',3);O(180,211,5,'#ffc96a');T('YOUR CANDLE',180,369,9,'#e4d8f2');
    R(31,390,298,39,'#49445f',8);T('TEMP '+s.temp+'°C   FLOW '+s.flow+'   '+(s.wick?'WOOD':'COTTON'),180,414,13,'#ffffff');T('SPOILED '+s.flaws+'/3 · '+Math.ceil(s.t)+'s',180,441,9,'#f6dca2');T(s.note,180,185,9,'#fff0ca');
   }
  };
 });})();
