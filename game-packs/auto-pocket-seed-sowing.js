(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Seed Sowing','strategy','🌱',
    'Harvest more seeds than the garden keeper.',
    'Tap a nonempty lower pit to sow its seeds counterclockwise. Seeds land in your store but skip the keeper’s store. Landing in your store earns another turn. When either side is empty, remaining seeds go to their owner. Harvest more than the keeper.'
  ], api => {
    const {base,R,O,T}=api.art;
    function sow(p,pit,side){
      let count=p[pit];p[pit]=0;
      let i=pit;
      while(count){i=(i+1)%14;if(i===(side===0?13:6))continue;p[i]++;count--;}
      return i===(side===0?6:13);
    }
    function finish(s){
      const p=s.pits;
      const a=p.slice(0,6).reduce((x,y)=>x+y,0),b=p.slice(7,13).reduce((x,y)=>x+y,0);
      if(a&&b)return false;
      p[6]+=a;p[13]+=b;
      for(let i=0;i<14;i++)if(i!==6&&i!==13)p[i]=0;
      api.addScore(p[6]*5);api.finish(p[6]>p[13],'Harvest: '+p[6]+' to '+p[13]+'.');return true;
    }
    return {
      init(){Object.assign(api.state,{pits:Array.from({length:14},(_,i)=>i===6||i===13?0:3),note:'Choose a lower pit.'});api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended||y<248||y>331||x<48||x>=312)return;
        const col=Math.floor((x-48)/44),pit=col;
        if(!s.pits[pit])return;
        let again=sow(s.pits,pit,0);api.beep(520);if(finish(s))return;
        let guard=0;
        while(!again&&guard++<100){
          const choices=[7,8,9,10,11,12].filter(i=>s.pits[i]>0);
          if(!choices.length){finish(s);return;}
          const chosen=choices.find(i=>i+s.pits[i]===13)??choices[0];
          again=sow(s.pits,chosen,1);
          if(finish(s))return;
        }
        s.note=again&&guard===0?'Extra turn!':'Your turn.';
      },
      timeout(){if(!api.state.ended)api.finish(false,'The garden closed.');},
      draw(){
        const s=api.state,p=s.pits;base('#18352d');
        T('SEED SOWING',180,30,22,'#f4e8cc');
        T('YOUR STORE '+p[6]+'   KEEPER '+p[13],180,60,13,'#d2dfbd');
        R(7,135,346,192,'#305747',18);
        R(12,146,32,168,'#866344',13);T(String(p[13]),28,230,16,'#fff0d0');
        R(316,146,32,168,'#9e7846',13);T(String(p[6]),332,230,16,'#fff0d0');
        for(let col=0;col<6;col++)for(let row=0;row<2;row++){
          const i=row===0?12-col:col,x=70+col*44,y=row===0?187:284;
          O(x,y,20,'#1c4034');
          for(let k=0;k<Math.min(p[i],8);k++){
            const a=k*2.4;O(x+13*Math.cos(a),y+13*Math.sin(a),3,'#d2a65d');
          }
          T(String(p[i]),x,y,13,'#fff4d7');
        }
        T('KEEPER',180,113,13,'#c1d4ae');T('YOUR PITS',180,350,13,'#f3d390');
        T(s.note,180,407,15,'#f1dfb7');
      }
    };
  });
})();
