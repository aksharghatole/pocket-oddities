/* Pocket Glassblower — shape three glass vessels by balancing furnace heat, air pressure and rotation. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Glassblower','strategy','🫧','Shape three glass vessels by balancing furnace heat, blowing pressure and rotation.','Set the heat, air and spin to match each vessel recipe. Tap SHAPE to inspect your work. Three rejected vessels end the shift.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const jobs=[
        {name:'BUD VASE',heat:4,air:2,spin:1,tip:'A narrow neck needs a gentle breath.'},
        {name:'LANTERN GLOBE',heat:3,air:4,spin:-1,tip:'A broad globe needs more air.'},
        {name:'TALL DECANTER',heat:5,air:2,spin:0,tip:'Keep the pipe steady for a tall wall.'}
      ];
      function reset(s){
        Object.assign(s,{round:0,heat:3,air:3,spin:0,errors:0,elapsed:0,remaining:120,score:0,ended:false,note:'Match the recipe, then shape the glass.'});
      }
      function finish(won,message){api.finish(won,message);}
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='heatUp')s.heat=Math.min(5,s.heat+1);
        else if(name==='heatDown')s.heat=Math.max(1,s.heat-1);
        else if(name==='airUp')s.air=Math.min(5,s.air+1);
        else if(name==='airDown')s.air=Math.max(1,s.air-1);
        else if(name==='spinLeft')s.spin=Math.max(-2,s.spin-1);
        else if(name==='spinRight')s.spin=Math.min(2,s.spin+1);
        else if(name==='shape'){
          const job=jobs[s.round];
          if(s.heat!==job.heat||s.air!==job.air||s.spin!==job.spin){
            s.errors++;
            s.note='Recipe mismatch: heat '+job.heat+', air '+job.air+', spin '+(job.spin>0?'+':'')+job.spin+'.';
            api.beep(155);
            if(s.errors>=3)finish(false,'Three vessels cracked. The glassworks shift is over.');
            return;
          }
          api.addScore(20);api.beep(620+s.round*90);
          s.round++;
          if(s.round===jobs.length){finish(true,'Three clean vessels leave the annealing oven. Glassworks certified!');return;}
          s.heat=3;s.air=3;s.spin=0;
          s.note='Vessel accepted. Set up the next recipe.';
        }
        else return;
        if(!s.ended&&name!=='shape')s.note='Heat '+s.heat+'/5 · Air '+s.air+'/5 · Spin '+(s.spin>0?'+':'')+s.spin;
      }
      return {
        init(){
          reset(api.state);
          api.controls([['HEAT +','heatUp',true],['HEAT −','heatDown',true],['AIR +','airUp',true],['AIR −','airDown',true],['SPIN LEFT','spinLeft',true],['SPIN RIGHT','spinRight',true],['SHAPE','shape',true],['RESTART','restart']]);
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,120-s.elapsed);
          if(s.remaining<=0)finish(false,'The furnace cooled before the final vessel was shaped.');
        },
        timeout(){finish(false,'The furnace cooled before the final vessel was shaped.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.round,jobs.length-1)];
          base('#171c2d');R(0,0,360,450,'#171c2d');
          T('POCKET GLASSBLOWER',180,31,21,'#f4d5a0');
          T('VESSEL '+Math.min(s.round+1,3)+'/3  ·  '+Math.ceil(s.remaining)+'s',180,58,11,'#b8c9dc');
          T(job.name,180,91,17,'#a9e8d2');
          R(24,111,312,185,'#263249',15);
          O(180,199,71,'#35435a');O(180,199,57,'#202b40');
          const glow=['#6d8fb0','#87b6d1','#b0d9d8','#f0b978','#ff956b'][s.heat-1];
          O(180,201,24+s.air*5,glow+'55');
          O(180,201,13+s.air*3,glow);
          R(174,135,12,66,'#d4e1e7',5);R(178,135,4,66,'#7d9db3',2);
          L(180,135,180+s.spin*13,114,'#f4d5a0',4);
          S(180,201,67,'#a8b8cc',3);
          T('FURNACE',180,280,10,'#d2ddeb');
          const y=327;
          [['HEAT',s.heat,'#ff9a70'],['AIR',s.air,'#83d6e2'],['SPIN',s.spin,'#d2b4f4']].forEach((v,i)=>{
            const x=72+i*108;
            R(x-38,y-16,76,48,'#303d54',9);
            T(v[0],x,y-4,10,'#aabbd0');
            T(i===2?(v[1]>0?'+':'')+v[1]:v[1]+'/5',x,y+17,17,v[2]);
          });
          R(22,382,316,49,'#263249',9);
          T('FAULTS '+s.errors+'/3  ·  SCORE '+s.score,180,400,11,'#f4d5a0');
          T(s.note,180,418,9,'#e2e8f0');
        }
      };
    }
  );
})();
