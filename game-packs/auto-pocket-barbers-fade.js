/* Pocket Barber's Fade — shape three clean fades with precise clipper guard lengths. */
(() => {
  'use strict';
  const clients = [
    {name:'MALIK · LOW FADE',request:'Keep the nape tight; blend evenly toward the crown.',guards:[0,1,2,3,4]},
    {name:'JULES · BURST FADE',request:'Hold the nape low, then open the blend around the sides.',guards:[0,0,2,3,4]},
    {name:'ARI · HIGH FADE',request:'Start the blend high and finish with a full crown.',guards:[0,2,3,4,4]}
  ];
  const zones=['NAPE','LOW','MID','HIGH','CROWN'];
  window.PocketOddities.register([
    "Pocket Barber's Fade",
    'puzzle',
    '💈',
    'Match three haircut requests by setting five clipper guard lengths and blending each fade cleanly.',
    'Read the client request and compare the gold reference profile with your teal cut. Tap a head zone to select it, then use LOWER GUARD or RAISE GUARD. Guard lengths run from 0 (closest) to 4 (longest). Keep adjacent zones within two guard steps to avoid a hard shelf. CHECK CUT when all five zones match. Three bad cuts end the shift.'
  ], api => {
    const {base,R,T}=api.art;
    function reset(s){
      Object.assign(s,{client:0,cut:[2,2,2,2,2],selected:2,score:0,misses:0,elapsed:0,remaining:110,ended:false,note:'Select a zone and tune its guard.'});
    }
    function finish(won,message){if(!api.state.ended)api.finish(won,message);}
    function act(name){
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(s.ended)return;
      if(name.startsWith('zone-')){
        const z=Number(name.slice(5));if(Number.isInteger(z)&&z>=0&&z<5){s.selected=z;s.note=zones[z]+' zone selected.';}return;
      }
      if(name==='lower'){s.cut[s.selected]=Math.max(0,s.cut[s.selected]-1);s.note=zones[s.selected]+' guard lowered to '+s.cut[s.selected]+'.';return;}
      if(name==='raise'){s.cut[s.selected]=Math.min(4,s.cut[s.selected]+1);s.note=zones[s.selected]+' guard raised to '+s.cut[s.selected]+'.';return;}
      if(name!=='check')return;
      const target=clients[s.client].guards;
      const shelf=s.cut.some((v,i)=>i>0&&Math.abs(v-s.cut[i-1])>2);
      if(!shelf&&s.cut.every((v,i)=>v===target[i])){
        api.addScore(20);api.beep(660+s.client*70);s.client++;
        if(s.client===clients.length){finish(true,'Three clean fades. Every client left the chair smiling!');return;}
        s.cut=[2,2,2,2,2];s.selected=2;s.note='Clean blend! The next client is in the chair.';
      }else{
        s.misses++;api.beep(145);
        if(shelf)s.note='Hard shelf detected. Blend adjacent zones within two guard steps.';
        else {const i=s.cut.findIndex((v,index)=>v!==target[index]);s.note=zones[i]+' is '+(s.cut[i]<target[i]?'too short':'too long')+'. Adjust and check again.';}
        if(s.misses>=3)finish(false,'Three uneven cuts ended the barber shift.');
      }
    }
    return {
      init(){reset(api.state);api.controls([['NAPE','zone-0',true],['LOW','zone-1',true],['MID','zone-2',true],['HIGH','zone-3',true],['CROWN','zone-4',true],['LOWER GUARD','lower',true],['RAISE GUARD','raise',true],['CHECK CUT','check',true],['RESTART','restart']]);},
      action:act,
      tap(x,y){if(y>=245&&y<=385){const z=Math.max(0,Math.min(4,Math.floor((x-20)/64)));act('zone-'+z);}},
      update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,110-s.elapsed);if(s.remaining<=0)finish(false,'The barber shift ended before the last fade was finished.');},
      timeout(){finish(false,'The barber shift ended before the last fade was finished.');},
      draw(){
        const s=api.state,c=clients[Math.min(s.client,clients.length-1)];
        base('#20232c');R(0,0,360,450,'#20232c');
        T("POCKET BARBER'S FADE",180,25,17,'#f1d7a3');
        T('CLIENT '+Math.min(s.client+1,3)+'/3 · '+c.name,180,49,9,'#b9d8d0');
        T('SCORE '+s.score+'   UNEVEN CUTS '+s.misses+'/3   '+Math.ceil(s.remaining)+'s',180,69,9,'#e7b7a7');
        R(18,82,324,43,'#303a48',8);
        T(c.request,180,108,9,'#e8e6dc');
        T('REFERENCE · GUARD LENGTH',180,151,10,'#f0d28b');
        T('0 CLOSE  →  4 LONG',180,170,8,'#aebfc5');
        for(let i=0;i<5;i++){
          const x=52+i*64,h=14+c.guards[i]*10;
          R(x-13,180-h,26,h,'#e6c77b',5);
          T(String(c.guards[i]),x,190,9,'#f0d28b');
        }
        T('YOUR CUT · TAP A ZONE TO SELECT',180,240,10,'#8ed8c1');
        for(let i=0;i<5;i++){
          const x=52+i*64,h=14+s.cut[i]*10;
          if(i===s.selected)R(x-26,250,52,112,'#354c52',7);
          R(x-13,350-h,26,h,'#75cbb4',5);
          T(String(s.cut[i]),x,365,9,'#a9e8d6');
          T(zones[i],x,386,7,i===s.selected?'#f4d68f':'#c3d1cf');
        }
        T(s.note,180,427,9,'#e7e6dd');
      }
    };
  });
})();
