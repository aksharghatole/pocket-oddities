(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Remainder Rail','puzzle','🚉',
    'Dispatch full cargo trains and count the crates left behind.',
    'Each station loads equal groups of crates. Tap the number of crates left after loading as many full wagons as possible. Clear four stations before three mistakes.'
  ], api=>{
    const stations=[[17,5],[23,4],[31,6],[38,7]];
    const {base,R,T}=api.art;
    function choose(n){
      const s=api.state;
      if(s.ended || n<0 || n>7)return;
      const [cargo,capacity]=stations[s.station];
      if(n!==cargo%capacity){
        s.errors++;s.note='Count only crates outside full wagons.';api.beep(180);
        if(s.errors>=3)api.finish(false,'Three dispatch errors.');
        return;
      }
      api.addScore(15);api.beep(620);
      if(s.station===stations.length-1){api.finish(true,'All stations dispatched!');return;}
      s.station++;s.note='Next station ready.';
    }
    return {
      init(){const s=api.state;s.station=0;s.errors=0;s.note='Choose the leftover count.';},
      tap(x,y){
        if(x<20||x>=340||y<245||y>=405)return;
        const col=Math.floor((x-20)/80),row=Math.floor((y-245)/80);
        choose(row*4+col);
      },
      draw(){
        const s=api.state,[cargo,capacity]=stations[s.station];
        base('#263448');
        T('POCKET REMAINDER RAIL',180,30,18,'#ffe1a1');
        T('STATION '+(s.station+1)+'/4  ·  ERRORS '+s.errors+'/3',180,58,12,'#c7dbe7');
        T(cargo+' CRATES',180,104,24,'#ffffff');
        T(capacity+' CRATES PER WAGON',180,145,16,'#a1dccc');
        T('HOW MANY ARE LEFT?',180,200,16,'#ffe1a1');
        for(let n=0;n<8;n++){
          const x=20+(n%4)*80,y=245+Math.floor(n/4)*80;
          R(x+3,y+3,74,72,'#405a72',9);
          T(String(n),x+40,y+39,23,'#ffffff');
        }
        T(s.note,180,432,11,'#ffe1a1');
      }
    };
  });
})();
