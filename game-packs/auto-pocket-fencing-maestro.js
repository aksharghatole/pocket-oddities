/* Pocket Fencing Maestro — read the opponent's line, parry, then riposte. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fencing Maestro','strategy','🤺','Read five fencing attacks, choose the matching parry, then land a clean riposte.','Watch the opponent’s blade cue. Parry HIGH or LOW to close the line, then RIPOSTE before the opening closes. Three touches win the bout; three hits against lose it.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const sequence=['high','low','low','high','high'];
      function reset(){
        const s=api.state;
        s.exchange=0;s.score=0;s.touches=0;s.hitsAgainst=0;s.phase='read';
        s.lane=sequence[0];s.window=3.2;s.note='Read the opponent’s blade. Choose the matching parry.';
        s.elapsed=0;s.t=90;s.ended=false;s.last='';s.opening=false;
      }
      function next(){
        const s=api.state;
        if(s.touches>=3){s.ended=true;api.finish(true,'Three clean touches! You won the fencing bout '+s.touches+'–'+s.hitsAgainst+'.');return;}
        if(s.hitsAgainst>=3){s.ended=true;api.finish(false,'The opponent scored three touches. Reset your guard and try again.');return;}
        if(s.exchange>=sequence.length){s.ended=true;const won=s.touches>s.hitsAgainst;api.finish(won,'Bout complete: '+s.touches+' touches for you, '+s.hitsAgainst+' against.');return;}
        s.lane=sequence[s.exchange];s.phase='read';s.window=3.2;s.opening=false;
        s.note='Exchange '+(s.exchange+1)+' / 5 · parry '+s.lane.toUpperCase()+'.';
      }
      function hitAgainst(message){
        const s=api.state;s.hitsAgainst++;s.last='OPPONENT TOUCH';s.note=message;s.exchange++;next();
      }
      return {
        init(){
          reset();
          api.controls([['PARRY HIGH','parry-high',true],['PARRY LOW','parry-low',true],['RIPOSTE','riposte',true],['RESTART','restart',false]]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended)return;
          if(name==='parry-high'||name==='parry-low'){
            if(s.phase!=='read')return;
            const chosen=name.slice(6);
            if(chosen!==s.lane){hitAgainst('Wrong line. The opponent found an opening.');return;}
            s.phase='riposte';s.opening=true;s.window=1.25;s.last='PARRY';s.note='Perfect parry! Riposte now.';
            api.beep(520);return;
          }
          if(name==='riposte'&&s.phase==='riposte'){
            s.touches++;s.score+=20;api.addScore(20);s.last='TOUCH · +20';s.exchange++;
            api.beep(760);next();
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.t=Math.max(0,s.t-dt);s.window-=dt;
          if(s.t<=0){s.ended=true;api.finish(false,'Time expired. Your bout ended '+s.touches+'–'+s.hitsAgainst+'.');return;}
          if(s.window<=0){
            if(s.phase==='read')hitAgainst('Too slow. The attack landed before your parry.');
            else hitAgainst('The riposte window closed. The opponent scored.');
          }
        },
        timeout(){const s=api.state;if(!s.ended){s.ended=true;api.finish(false,'The fencing bout timed out.');}},
        draw(){
          const s=api.state;
          base('#152438');
          T('FENCING MAESTRO',180,34,22,'#f4d58d');
          T('YOU  '+s.touches+'  ·  OPPONENT  '+s.hitsAgainst,180,62,13,'#d9e8f4');
          R(24,91,312,208,'#203b50',16);
          O(180,184,69,'#294d60');
          O(180,184,55,'#172b3c');
          const enemy=s.phase==='read'?'⚔':'🛡';
          T('🤺',180,202,72,'#f4d58d');
          T(enemy,270,151,34,'#f2c879');
          L(195,174,260,145,s.lane==='high'?'#f3d07b':'#7de0d0',5);
          T(s.phase==='read'?'INCOMING '+s.lane.toUpperCase():'OPEN LINE · RIPOSTE',180,323,16,s.phase==='read'?'#f3d07b':'#7de0d0');
          T(s.note,180,351,11,'#d9e8f4');
          R(42,374,276,10,'#365267',5);
          R(42,374,276*Math.max(0,Math.min(1,s.window/(s.phase==='read'?3.2:1.25)) ),10,s.phase==='read'?'#e9b75d':'#73dfbd',5);
          T('EXCHANGE '+Math.min(5,s.exchange+1)+' / 5    '+Math.ceil(s.t)+'s',180,414,12,'#f4d58d');
          T(s.last,180,441,12,s.last==='TOUCH · +20'?'#7de0bd':'#f2c879');
        }
      };
    }
  );
})();