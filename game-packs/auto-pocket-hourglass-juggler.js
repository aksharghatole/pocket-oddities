/* Pocket Hourglass Juggler — keep three flowing timers in their harvest windows. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Hourglass Juggler','reflex','⏳','Juggle three flowing hourglasses and flip each one inside its changing target band.','Every action advances all three glasses. Wait to build sand, then flip A, B or C when its level enters the target band. Keep all three from overflowing. Nine clean flips win; three spills end the shift.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const bands=[{low:70,high:85},{low:60,high:75},{low:80,high:95}];
      const names=['A','B','C'];
      function reset(s){s.sand=[40,30,20];s.delivered=0;s.spills=0;s.level=1;s.t=95;s.note='Wait, watch all three, then flip in the gold band.';}
      function miss(s,msg){
        s.spills++;s.note=msg+' · '+(3-s.spills)+' spills left';
        api.beep(150);
        if(s.spills>=3)api.finish(false,'Too much sand spilled. The timers have run dry.');
      }
      function advance(s,selected){
        s.sand=s.sand.map(v=>v+10);
        if(selected!==null){
          const band=bands[Math.min(2,Math.floor(s.delivered/3))];
          const value=s.sand[selected];
          if(value>=band.low&&value<=band.high){
            s.sand[selected]=0;s.delivered++;s.level=Math.min(3,1+Math.floor(s.delivered/3));
            s.note='Clean flip! '+s.delivered+'/9 glasses balanced.';
            api.addScore(100);api.beep(620);
            if(s.delivered>=9)api.finish(true,'All nine flips landed in the harvest bands. Beautifully balanced!');
          }else{
            s.sand[selected]=0;
            miss(s,'Glass '+names[selected]+' flipped outside its band');
          }
        }
        for(let i=0;i<3&&!s.ended;i++){
          if(i!==selected&&s.sand[i]>=100){s.sand[i]=0;miss(s,'Glass '+names[i]+' overflowed');}
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['ADVANCE SAND','wait',true],
            ['FLIP A','flip-a',true],
            ['FLIP B','flip-b',true],
            ['FLIP C','flip-c',true]
          ]);
        },
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='wait')advance(s,null);
          else if(name==='flip-a')advance(s,0);
          else if(name==='flip-b')advance(s,1);
          else if(name==='flip-c')advance(s,2);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.t=Math.max(0,s.t-dt);
          if(s.t<=0)api.finish(false,'The sand ran out before the final balance.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The sand ran out before the final balance.');},
        draw(){
          const s=api.state,band=bands[Math.min(2,Math.floor(s.delivered/3))];
          base('#172238');
          T('POCKET HOURGLASS JUGGLER',180,31,19,'#f4d58d');
          T('WAVE '+s.level+'/3  ·  CLEAN FLIPS '+s.delivered+'/9',180,59,12,'#f4f1e8');
          T('TARGET BAND  '+band.low+'–'+band.high+'%',180,88,13,'#f2c66d');
          const xs=[66,180,294];
          for(let i=0;i<3;i++){
            const x=xs[i],v=s.sand[i];
            R(x-40,118,80,188,'#293b58',13);
            R(x-27,132,54,126,'#101b2d',8);
            L(x-27,132+(100-band.high)*1.26,x+27,132+(100-band.high)*1.26,'#f4d58d',2);
            L(x-27,132+(100-band.low)*1.26,x+27,132+(100-band.low)*1.26,'#f4d58d',2);
            R(x-25,258-v*1.22,50,v*1.22,'#e5b85d',5);
            O(x,128,5,'#f4d58d');O(x,262,5,'#f4d58d');
            T('GLASS '+names[i],x,326,12,'#f4f1e8');
            T(v+'%',x,352,22,v>=band.low&&v<=band.high?'#9be0ad':'#f4d58d');
          }
          R(28,374,304,47,'#293b58',11);
          T(s.note,180,399,10,'#f4f1e8');
          T('Each tap advances every glass by 10%. Avoid 100%.',180,443,10,'#aebbd0');
        }
      };
    }
  );
})();
