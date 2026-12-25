/* Pocket Spotlight Director — aim and shape theatrical light without spilling into the audience. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Spotlight Director','strategy','🎭','Direct three stage spotlights to illuminate performers with the right gel and intensity while keeping the audience out of the beam.','For each cue, set PAN, INTENSITY and GEL to the stage manager’s target, then FIRE the lights. Pan moves across five positions, intensity has five levels, and gels cycle through amber, blue and rose. Three bad cues end the show.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const cues=[
        {name:'SOLO ENTRANCE',pan:1,intensity:3,gel:0,actor:104},
        {name:'MOON DUET',pan:3,intensity:4,gel:2,actor:252},
        {name:'FINAL BOW',pan:4,intensity:2,gel:1,actor:180}
      ];
      const gels=['AMBER','BLUE','ROSE'];
      const colors=['#ffc66d','#83c9ff','#f39bd2'];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(s){
        Object.assign(s,{cue:0,pan:2,intensity:3,gel:0,misses:0,lit:0,remaining:100,elapsed:0,note:'Match the cue card, then fire the lights.',ended:false,score:0});
      }
      function act(s,name){
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='pan-left')s.pan=clamp(s.pan-1,0,4);
        else if(name==='pan-right')s.pan=clamp(s.pan+1,0,4);
        else if(name==='dim')s.intensity=clamp(s.intensity-1,1,5);
        else if(name==='bright')s.intensity=clamp(s.intensity+1,1,5);
        else if(name==='gel')s.gel=(s.gel+1)%3;
        else if(name==='fire'){
          const c=cues[s.cue];
          if(s.pan===c.pan&&s.intensity===c.intensity&&s.gel===c.gel){
            s.lit++;api.addScore(40);api.beep(620+s.cue*70);s.cue++;
            if(s.cue===cues.length){api.finish(true,'Every performer caught the perfect light. Curtain up!');return;}
            s.pan=2;s.intensity=3;s.gel=0;s.note='Clean cue. Reset for '+cues[s.cue].name+'.';
          }else{
            s.misses++;s.note='Spill or missed performer — check all three settings.';api.beep(150);
            if(s.misses>=3){api.finish(false,'Three lighting cues missed. The show cannot continue.');}
          }
        }
      }
      return {
        init(){reset(api.state);api.controls([['PAN ◀','pan-left',true],['PAN ▶','pan-right',true],['DIM','dim',true],['BRIGHT','bright',true],['CHANGE GEL','gel',true],['FIRE CUE','fire',true],['RESTART','restart']]);},
        action(name){act(api.state,name);},
        tap(x,y){
          const s=api.state;if(s.ended||y<350)return;
          if(x<60)act(s,'pan-left');
          else if(x<120)act(s,'pan-right');
          else if(x<180)act(s,'dim');
          else if(x<240)act(s,'bright');
          else if(x<300)act(s,'gel');
          else act(s,'fire');
        },
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=dt;s.remaining=Math.max(0,100-s.elapsed);if(s.remaining<=0){api.finish(false,'The curtain fell before the final cue.');}},
        timeout(){const s=api.state;if(!s.ended){api.finish(false,'The curtain fell before the final cue.');}},
        draw(){
          const s=api.state,c=cues[Math.min(s.cue,2)];
          base('#171d32');R(0,0,360,450,'#171d32');
          T('SPOTLIGHT DIRECTOR',180,28,20,'#f5d58b');
          T('CUE '+(s.cue+1)+'/3   MISSES '+s.misses+'/3   '+Math.ceil(s.remaining)+'s',180,55,11,'#c9d9e6');
          R(22,74,316,68,'#2b3650',12);T(c.name,180,98,15,'#f5d58b');
          T('TARGET  PAN '+(c.pan+1)+'  ·  '+c.intensity+'/5  ·  '+gels[c.gel],180,124,11,'#dce7ed');
          R(22,154,316,173,'#242d46',14);
          R(42,177,276,115,'#101b31',10);
          for(let i=0;i<5;i++){const x=65+i*57;L(x,184,x,286,'#34415d',1);}
          const beamX=65+s.pan*57;
          L(beamX,190,c.actor,272,colors[s.gel],5);
          O(c.actor,272,13,'#f3d7ad');O(c.actor,250,8,'#f3d7ad');
          R(45,294,270,9,'#46536d',4);R(45,294,270*s.intensity/5,9,colors[s.gel],4);
          T('STAGE PAN',180,316,9,'#c8d7e4');
          R(22,340,316,84,'#2b3650',12);
          const labels=['◀','▶','−','+','GEL','FIRE'];
          const xs=[48,101,154,207,260,315];
          labels.forEach((label,i)=>{R(xs[i]-23,352,46,34,i===5?'#a65d69':'#45536f',8);T(label,xs[i],375,13,'#fff0d0');});
          T('PAN '+(s.pan+1)+'/5   INTENSITY '+s.intensity+'/5   '+gels[s.gel],180,442,10,'#f1e7d0');
          if(s.ended){R(42,170,276,94,'#111827',14);T(s.lit+' CUES LIT',180,207,19,'#f5d58b');T(s.misses+' MISSES',180,235,12,'#f1e7d0');}
        }
      };
    }
  );
})();
