/* Pressure Parade — charge each tiny geyser and release inside its safe pressure band. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Pressure Parade','reflex','💦','Charge five little geysers, then release each one inside its safe pressure window.','Press and hold anywhere to build pressure. Watch the bubble climb into the gold band, then lift your finger to pop a clean fountain. Three mistimed releases end the parade.'],
  api=>{
   const{base,R,O,T}=api.art;
   const min=[.24,.38,.52,.65,.78],max=[.38,.52,.66,.79,.92];
   function release(){
    const s=api.state;if(s.ended||!s.held)return;
    s.held=false;
    if(s.charge>=min[s.round]&&s.charge<=max[s.round]){
     s.round++;s.note='Perfect pressure! A fountain joins the parade.';api.addScore(25+s.round*5);api.beep(480+s.round*70);
     if(s.round>=min.length)api.finish(true,'Five fountains rose in a bright little parade!');
    }else{
     s.misses++;s.note=s.charge<min[s.round]?'Too gentle. Hold a little longer.':'Too much pressure. Release sooner.';
     api.beep(150);
     if(s.misses>=3)api.finish(false,'Three geysers fizzled. The parade has gone quiet.');
    }
    s.charge=0;
   }
   return{
    init(){const s=api.state;s.t=80;s.round=0;s.misses=0;s.charge=0;s.held=false;s.note='Press and hold; lift in the gold band.';},
    down(){const s=api.state;if(!s.ended&&!s.held){s.held=true;s.charge=0;s.note='Hold steady…';}},
    up(){release();},
    update(dt){const s=api.state;if(s.held)s.charge=Math.min(1,s.charge+dt*.72);},
    timeout(){if(!api.state.ended)api.finish(false,'The fountain parade ended before all five geysers rose.');},
    draw(){
     const s=api.state;base('#14232a');
     T('PRESSURE PARADE',180,31,22,'#fff0d0');
     T('FOUNTAINS '+s.round+'/5    FIZZLES '+s.misses+'/3',180,58,11,'#b9d7ce');
     R(34,76,292,40,'#263c42',12);T(s.note,180,96,10,'#f4dfb6');
     O(180,325,91,'#203d43');O(180,325,73,'#2c5555');O(180,325,49,'#367269');
     const gx=148,gy=145,gw=64,gh=206;
     R(gx-8,gy-8,gw+16,gh+16,'#263b42',16);
     R(gx,gy,gw,gh,'#101d25',9);
     const top=gy+gh*(1-max[Math.min(s.round,4)]),bottom=gy+gh*(1-min[Math.min(s.round,4)]);
     R(gx+3,top,gw-6,bottom-top,'#c79a54',8);
     const fill=gh*s.charge;R(gx+7,gy+gh-fill,gw-14,fill,'#65c6ae',7);
     O(180,gy+gh-fill-2,11,'#f7eed7');
     T('SAFE',180,(top+bottom)/2,10,'#4b3820');
     O(180,395,22,s.held?'#f3d783':'#c89061');T(s.held?'HOLD':'PRESS',180,395,9,'#25363b');
     T('Release only while the bubble is in gold.',180,440,10,'#d4e4dc');
    }
   };
  }
 );
})();