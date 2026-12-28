/* Pocket Fermentation Keeper — balance starter hydration and temperature across three batches. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fermentation Keeper','strategy','🥖','Keep a living starter healthy by balancing feed hydration and warmth.','Tune the flour-to-water hydration and room temperature for each starter batch. Read the live acidity and rise estimates, then TEST BATCH. Three failed tests end the session.'],
    api => {
      const {base,R,O,L,T,panel}=api.art, C=api.colors;
      const rounds=[
        {name:'MORNING FEED',hydration:100,temperature:24,acid:4.8,rise:2.0},
        {name:'COOL KITCHEN',hydration:125,temperature:26,acid:4.6,rise:2.22},
        {name:'WARM PANTRY',hydration:75,temperature:22,acid:5.0,rise:1.78}
      ];
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      function readings(m){
        const water=m.hydration-100, warmth=m.temperature-24;
        return {acid:4.8-water*.006-warmth*.025,rise:2+water*.006+warmth*.035};
      }
      function resetRound(m){
        m.hydration=100;m.temperature=24;
        m.note='Balance the feed, then test the starter.';
      }
      function finish(m,won,message){m.ended=true;api.finish(won,message);}
      function action(name){
        const m=api.state;if(m.ended)return;
        if(name==='restart'){
          m.round=0;m.errors=0;m.score=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);return;
        }
        if(name==='hydration-down')m.hydration=clamp(m.hydration-5,75,125);
        else if(name==='hydration-up')m.hydration=clamp(m.hydration+5,75,125);
        else if(name==='temperature-down')m.temperature=clamp(m.temperature-1,20,28);
        else if(name==='temperature-up')m.temperature=clamp(m.temperature+1,20,28);
        else if(name==='test'){
          const sample=rounds[m.round],now=readings(m);
          if(Math.abs(now.acid-sample.acid)<=.031&&Math.abs(now.rise-sample.rise)<=.031){
            api.addScore(20);m.round++;
            if(m.round===rounds.length){finish(m,true,'All three starters are thriving. Your fermentation schedule is balanced!');return;}
            resetRound(m);m.note='Healthy batch! Prepare the next feed.';
          }else{
            m.errors++;m.note='That batch is out of balance. Adjust hydration or warmth and test again.';api.beep(170);
            if(m.errors>=3)finish(m,false,'The starter lost its rhythm. Review the live readings and try again.');
          }
        }
      }
      return {
        init(){
          const m=api.state;m.round=0;m.errors=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);
          api.controls([
            ['HYDRATION −','hydration-down'],['HYDRATION +','hydration-up'],
            ['TEMP −','temperature-down'],['TEMP +','temperature-up'],
            ['TEST BATCH','test',true],['RESTART','restart']
          ]);
        },
        action,
        update(dt){
          const m=api.state;if(m.ended)return;
          m.remaining=Math.max(0,m.remaining-dt);m.t=m.remaining;
          if(m.remaining===0)finish(m,false,'The feeding window passed. Start a fresh culture and try again.');
        },
        draw(){
          const m=api.state,round=rounds[Math.min(m.round,2)],v=readings(m);
          base('#24283a');R(0,0,360,450,'#24283a',0);
          T('FERMENTATION KEEPER',180,35,18,'#f2cc83');
          T('BATCH '+Math.min(m.round+1,3)+' / 3  ·  ERRORS '+m.errors+'/3',180,65,11,'#9ee0c8');
          T(round.name,180,99,14,'#ffffff');
          R(25,120,310,110,'#343c54',14);
          T('FEED HYDRATION',105,146,11,'#b8c9e8');
          T(m.hydration+'%',105,178,27,'#f2cc83');
          T('ROOM TEMP',255,146,11,'#b8c9e8');
          T(m.temperature+'°C',255,178,27,'#f2cc83');
          R(25,246,310,112,'#343c54',14);
          T('LIVE STARTER READINGS',180,269,11,'#b8c9e8');
          T('ACIDITY',105,296,10,'#b8c9e8');
          T(v.acid.toFixed(2)+' pH',105,324,20,v.acid>=4.4&&v.acid<=5.2?'#9ee0c8':'#f39b9b');
          T('RISE',255,296,10,'#b8c9e8');
          T(v.rise.toFixed(2)+'×',255,324,20,v.rise>=1.7&&v.rise<=2.3?'#9ee0c8':'#f39b9b');
          R(25,374,310,35,'#343c54',10);
          T('TARGET: pH '+round.acid.toFixed(2)+'  ·  RISE '+round.rise.toFixed(2)+'×',180,396,11,'#ffffff');
          T(m.note,180,438,9,m.note.startsWith('Healthy')?'#9ee0c8':'#d1d7e6');
        }
      };
    }
  );
})();
