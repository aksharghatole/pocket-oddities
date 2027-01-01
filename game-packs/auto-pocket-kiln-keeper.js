/* Pocket Kiln Keeper — guide three ceramic firings through peak, soak and safe cooling. */
(() => {
  'use strict';
  const recipes = [
    {name:'EARTHENWARE CUP',cone:'Cone 06',peak:980,soak:2,safe:200},
    {name:'STONEWARE BOWL',cone:'Cone 6',peak:1220,soak:3,safe:150},
    {name:'PORCELAIN VASE',cone:'Cone 9',peak:1280,soak:4,safe:100}
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  window.PocketOddities.register(
    ['Pocket Kiln Keeper','strategy','🏺','Fire three ceramic pieces by hitting each kiln peak, holding the soak and cooling safely before unloading.','Read the firing card. Raise the kiln to its exact peak in 10°C steps, hold for the required minutes, then cool in 100°C steps until the safe-unload temperature is reached. Tap FIRE PIECE to unload. Three firing mistakes or an expired timer ends the shift.'],
    api => {
      const {base,R,O,T}=api.art, C=api.colors;
      function setPiece(s,i){
        const r=recipes[i];
        s.piece=i;s.temp=r.peak-20;s.soaked=0;s.phase='HEAT';
        s.note='Raise the kiln to exactly '+r.peak+'°C.';
      }
      function miss(s,message){
        s.faults++;s.note=message+' · '+s.faults+'/3 mistakes.';
        api.beep(170);
        if(s.faults>=3)api.finish(false,'Three firing mistakes spoiled the batch. Review the kiln card and try again.');
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){init();return;}
        if(s.ended)return;
        const r=recipes[s.piece];
        if(name==='hot'){
          if(s.phase!=='HEAT')return;
          s.temp=clamp(s.temp+10,700,1320);s.note='Kiln temperature: '+s.temp+'°C.';
        }else if(name==='cold'){
          if(s.phase!=='HEAT')return;
          s.temp=clamp(s.temp-10,700,1320);s.note='Kiln temperature: '+s.temp+'°C.';
        }else if(name==='soak'){
          if(s.phase!=='HEAT')return;
          if(s.temp!==r.peak){miss(s,'Soak rejected: peak must be exactly '+r.peak+'°C');return;}
          s.soaked=Math.min(r.soak,s.soaked+1);
          s.note='Soak '+s.soaked+'/'+r.soak+' minutes at peak.';
          if(s.soaked===r.soak){s.phase='COOL';s.note='Soak complete. Cool the kiln to '+r.safe+'°C or below.';api.beep(520);}
        }else if(name==='cool'){
          if(s.phase!=='COOL'){miss(s,'Cooling started before the soak was complete');return;}
          s.temp=Math.max(20,s.temp-100);s.note='Controlled cooling: '+s.temp+'°C.';
        }else if(name==='fire'){
          if(s.phase!=='COOL'||s.temp>r.safe){miss(s,'Unload too hot: reach '+r.safe+'°C or below');return;}
          api.addScore(20);s.completed[s.piece]=true;
          if(s.piece===recipes.length-1){api.finish(true,'All three pieces survived their firing curves. Beautiful work!');return;}
          setPiece(s,s.piece+1);
        }
      }
      function init(){
        const s=api.state;
        Object.assign(s,{score:0,elapsed:0,t:120,ended:false,level:1,piece:0,temp:960,soaked:0,phase:'HEAT',faults:0,completed:[false,false,false],note:''});
        setPiece(s,0);
        api.controls([
          ['HEAT +10°C','hot',true],['HEAT -10°C','cold',true],
          ['SOAK 1 MIN','soak',true],['COOL 100°C','cool',true],
          ['FIRE PIECE','fire',true],['RESTART KILN','restart',false]
        ]);
      }
      return {
        init,action,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)api.finish(false,'The kiln shift ended before the last piece was safely unloaded.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The kiln shift ended before the last piece was safely unloaded.');},
        draw(){
          const s=api.state,r=recipes[s.piece];
          base('#171b29');
          R(22,82,316,190,'#30384b',14);
          T('POCKET KILN KEEPER',180,34,18,C.white);
          T('PIECE '+(s.piece+1)+'/3 · '+r.name,180,61,11,C.yellow);
          T(r.cone+' FIRING CARD',180,104,12,C.mint);
          T('PEAK '+r.peak+'°C  ·  SOAK '+r.soak+' MIN',180,130,12,C.white);
          T('SAFE UNLOAD ≤ '+r.safe+'°C',180,153,11,C.yellow);
          R(54,178,252,28,'#151b28',8);
          R(58,182,clamp((s.temp-20)/1300,0,1)*244,20,s.temp>r.peak?'#d66b55':'#e4a84e',6);
          T(s.temp+'°C',180,224,17,C.white);
          T('PHASE: '+s.phase+'   ·   SOAK '+s.soaked+'/'+r.soak,180,252,10,C.mint);
          R(24,298,312,83,'#30384b',10);
          T('MISTAKES '+s.faults+'/3   ·   TIME '+Math.ceil(s.t)+'s',180,320,11,C.white);
          T('FIRED '+s.completed.filter(Boolean).length+'/3   ·   SCORE '+s.score,180,344,11,C.mint);
          T(s.note,180,425,10,C.white);
        }
      };
    }
  );
})();
