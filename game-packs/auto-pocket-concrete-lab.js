/* Pocket Concrete Lab — tune four-part mixes for three construction pours. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Concrete Lab','strategy','🧱','Design reliable concrete batches by balancing cement, sand, gravel and water against three changing mix specifications.','Add or remove scoops of each ingredient. Match the four target quantities exactly, then pour the batch. Complete all three pours before time runs out; three rejected batches end the shift.'],
  api => {
   const {base,R,T}=api.art;
   const ingredients=['cement','sand','gravel','water'];
   const labels={cement:'CEMENT',sand:'SAND',gravel:'GRAVEL',water:'WATER'};
   const colors={cement:'#d6b36b',sand:'#e6c98d',gravel:'#9aa7b0',water:'#66bde8'};
   const batches=[
    {name:'GARDEN PATH',target:[3,3,4,2],hint:'A sturdy path needs a stone-rich mix.'},
    {name:'RAINWATER TANK',target:[2,4,4,2],hint:'Keep cement lean; pack the aggregate.'},
    {name:'WORKSHOP SLAB',target:[3,4,3,2],hint:'A balanced slab mix is ready to cast.'}
   ];
   function reset(s){
    s.batch=0;s.mix=[0,0,0,0];s.total=0;s.selected='cement';
    s.rejects=0;s.elapsed=0;s.remaining=110;s.score=0;s.ended=false;
    s.note='Build the first batch. Twelve scoops in total.';
   }
   function act(name,s){
    if(name==='restart'){reset(s);return;}
    if(s.ended)return;
    if(name==='clear'){s.mix=[0,0,0,0];s.total=0;s.note='Batch cleared. Start the mix again.';return;}
    if(name.startsWith('add-')||name.startsWith('remove-')){
     const adding=name.startsWith('add-');
     const ingredient=name.slice(adding?4:7),i=ingredients.indexOf(ingredient);
     if(i<0)return;
     if(adding&&s.total<12&&s.mix[i]<8){s.mix[i]++;s.total++;}
     if(!adding&&s.mix[i]>0){s.mix[i]--;s.total--;}
     s.selected=ingredient;
     s.note=s.total===12?'Twelve scoops loaded. Check the target before pouring.':s.total+'/12 scoops loaded.';
     return;
    }
    if(name==='pour'){
     if(s.total!==12){s.note='A batch must contain exactly twelve scoops.';api.beep(180);return;}
     const target=batches[s.batch].target;
     if(!s.mix.every((v,i)=>v===target[i])){
      s.rejects++;s.note='Rejected: adjust the ingredient balance and try again.';api.beep(155);
      if(s.rejects>=3)api.finish(false,'Three batches were rejected. The pour schedule is lost.');
      return;
     }
     api.addScore(20);api.beep(620);s.batch++;
     if(s.batch===batches.length){api.finish(true,'Three reliable batches poured. The site is ready for construction!');return;}
     s.mix=[0,0,0,0];s.total=0;s.note='Batch accepted. Read the next specification.';
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['CEMENT +','add-cement',true],['CEMENT −','remove-cement',true],
      ['SAND +','add-sand',true],['SAND −','remove-sand',true],
      ['GRAVEL +','add-gravel',true],['GRAVEL −','remove-gravel',true],
      ['WATER +','add-water',true],['WATER −','remove-water',true],
      ['CLEAR BATCH','clear',true],['POUR BATCH','pour',true],['RESTART','restart',true]
     ]);
    },
    action(name){act(name,api.state);},
    update(dt){
     const s=api.state;if(s.ended)return;
     s.elapsed+=dt;s.remaining=Math.max(0,110-s.elapsed);s.t=s.remaining;
     if(s.remaining<=0)api.finish(false,'The concrete delivery window closed before all pours were complete.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The concrete delivery window closed before all pours were complete.');},
    draw(){
     const s=api.state,b=batches[Math.min(s.batch,2)];
     base('#26323a');R(0,0,360,450,'#26323a');
     T('CONCRETE LAB',180,27,21,'#f2d7a0');
     T('POUR '+Math.min(s.batch+1,3)+' / 3',87,54,11,'#b9d9e7');
     T('REJECTS '+s.rejects+' / 3',270,54,11,'#f0a79b');
     R(22,70,316,275,'#35434c',15);
     T(b.name,180,96,16,'#f6dcae');
     T(b.hint,180,119,10,'#d0e1e7');
     T('TARGET MIX · 12 SCOOPS',180,151,11,'#f2d7a0');
     const target=b.target;
     ingredients.forEach((key,i)=>{
      const y=180+i*35;
      T(labels[key],62,y+5,11,colors[key]);
      R(111,y-7,144,15,'#202b32',6);
      if(target[i])R(111,y-7,144*target[i]/8,15,colors[key],6);
      T(String(target[i]),276,y+5,12,'#fff1d2');
      T(String(s.mix[i]),315,y+5,14,s.mix[i]===target[i]?'#a9e3b0':'#ffffff');
     });
     R(39,333,282,1,'#61727b');
     T('LOADED '+s.total+' / 12 SCOOPS',180,361,13,s.total===12?'#a9e3b0':'#f2d7a0');
     T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,389,12,'#f5e7c7');
     T(s.note,180,425,9,s.rejects?'#ffb5a6':'#d3e2e8');
    }
   };
  }
 );
})();
