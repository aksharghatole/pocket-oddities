/* Pocket Sextant Fixer — solve horizon index error and set three celestial sights. */
(() => {
  'use strict';
  const sights=[
    {star:'SIRIUS',almanac:1880,error:12,reading:1880+12,correction:-12,angle:1888,clue:'Horizon mirror: image sits 12′ HIGH'},
    {star:'VEGA',almanac:2890,error:-8,reading:2890-8,correction:8,angle:2886,clue:'Horizon mirror: image sits 8′ LOW'},
    {star:'ARCTURUS',almanac:1680,error:10,reading:1680+10,correction:-10,angle:1686,clue:'Horizon mirror: image sits 10′ HIGH'}
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const format=n=>Math.floor(n/60)+'°'+String(n%60).padStart(2,'0')+'′';
  window.PocketOddities.register(
    ['Pocket Sextant Fixer','puzzle','🧭','Calibrate a sextant from its horizon error, then lock three accurate star sights.','Read the horizon clue: HIGH means apply a negative index correction; LOW means positive. Set INDEX CORR and SEXTANT to the values that reproduce the almanac altitude, then LOCK SIGHT. Dials move in 2-arcminute steps. Three bad fixes or the 105-second deadline ends the watch.'],
    api => {
      const {base,R,T}=api.art;
      function setup(s,i){
        const v=sights[i];s.round=i;s.correction=v.correction+4;s.angle=v.reading-4;
        s.note='Use the horizon clue to correct the almanac sight.';
      }
      function miss(s,message){
        s.misses++;s.note=message+' · '+s.misses+'/3 errors';api.beep?.(165);
        if(s.misses>=3)api.finish(false,'Three inaccurate sights. Recheck the horizon and almanac.');
      }
      function init(){
        const s=api.state;Object.assign(s,{score:0,elapsed:0,t:105,ended:false,level:1,round:0,misses:0,correction:0,angle:0,note:''});
        s.completed=[false,false,false];setup(s,0);
        api.controls([
          ['INDEX −2′','corr-down',true],['INDEX +2′','corr-up',true],
          ['ANGLE −2′','angle-down',true],['ANGLE +2′','angle-up',true],
          ['LOCK SIGHT','lock',true],['RESTART WATCH','restart']
        ]);
      }
      function action(name){
        const s=api.state;if(name==='restart'){init();return;}if(s.ended)return;
        if(name==='corr-down'){s.correction=clamp(s.correction-2,-30,30);s.note='Index correction '+s.correction+'′.';return;}
        if(name==='corr-up'){s.correction=clamp(s.correction+2,-30,30);s.note='Index correction +'+s.correction+'′.';return;}
        if(name==='angle-down'){s.angle=clamp(s.angle-2,0,3600);s.note='Sextant reading '+format(s.angle)+'.';return;}
        if(name==='angle-up'){s.angle=clamp(s.angle+2,0,3600);s.note='Sextant reading '+format(s.angle)+'.';return;}
        if(name==='lock'){
          const v=sights[s.round];
          if(s.correction!==v.correction||s.angle!==v.angle){miss(s,'Fix does not match the horizon correction and almanac');return;}
          s.completed[s.round]=true;api.addScore(20);api.beep?.(480+s.round*80);
          if(s.round===sights.length-1){api.finish(true,'Three clean celestial fixes. Your position is plotted!');return;}
          setup(s,s.round+1);return;
        }
      }
      return {
        init,action,
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,105-s.elapsed);if(s.t<=0)api.finish(false,'The celestial window closed before the final fix.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The celestial window closed before the final fix.');},
        draw(){
          const s=api.state,v=sights[s.round];
          base('#101e30');R(18,77,324,278,'#1c334b',16);
          T('POCKET SEXTANT FIXER',180,34,18,'#f4e5bc');
          T('CELESTIAL FIX '+(s.round+1)+' / 3',180,62,12,'#8ed8d0');
          T(v.star,180,108,23,'#ffe09a');
          T(v.clue,180,139,11,'#f3c7a2');
          T('ALMANAC ALTITUDE',180,184,11,'#a9c5d8');
          T(format(v.almanac),180,216,26,'#ffffff');
          R(38,242,284,79,'#29445e',12);
          T('INDEX CORRECTION',180,263,10,'#8ed8d0');
          T((s.correction>0?'+':'')+s.correction+'′',180,291,20,'#ffe09a');
          T('SEXTANT READING  '+format(s.angle),180,342,12,'#ffffff');
          T('LOCKED FIXES '+s.completed.filter(Boolean).length+'/3  ·  ERRORS '+s.misses+'/3',180,387,11,'#8ed8d0');
          T('SCORE '+s.score+'/60  ·  TIME '+Math.ceil(s.t)+'s',180,410,11,'#ffe09a');
          T(s.note,180,435,9,'#d8e4ec');
        }
      };
    }
  );
})();