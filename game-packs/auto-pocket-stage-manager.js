/* Pocket Stage Manager — cue the right spotlight as each performer crosses the stage. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Stage Manager','strategy','🎭','Run a tiny theatre by sending each performer to the spotlight that matches their costume.','Tap a spotlight to open or close its curtain. Send each performer through the matching color before the cue timer runs out. A wrong spotlight costs a cue; three missed cues end the show. Finish all six cues to earn the curtain call.'],
    api=>{
      const {base,R,O,T}=api.art,C=api.colors;
      const actors=[
        {name:'PIP',color:'coral',hex:'#f28b82',lane:0},
        {name:'MOSS',color:'mint',hex:'#8ed6b2',lane:1},
        {name:'INK',color:'blue',hex:'#82aef0',lane:2},
        {name:'PIP',color:'coral',hex:'#f28b82',lane:0},
        {name:'INK',color:'blue',hex:'#82aef0',lane:2},
        {name:'MOSS',color:'mint',hex:'#8ed6b2',lane:1}
      ];
      function startCue(){
        const s=api.state;
        s.curtains=[false,false,false];
        s.actor=actors[s.level-1];
        s.cueTime=8;
        s.note='Open the matching spotlight.';
      }
      function cue(lane){
        const s=api.state;
        if(s.ended||s.resolved)return;
        if(lane===s.actor.lane&&s.curtains[lane]){
          s.resolved=true;
          s.note='Perfect cue — '+s.actor.name+' found the light.';
          api.addScore(25);
          api.beep(620);
          return;
        }
        s.misses++;
        s.note='Wrong cue. Keep the show moving.';
        api.beep(170);
        if(s.misses>=3)api.finish(false,'Three cues were missed. The curtain falls early.');
      }
      return {
        init(){
          const s=api.state;
          s.level=1;s.misses=0;s.resolved=false;s.t=70;
          startCue();
        },
        tap(x,y){
          const s=api.state;
          if(s.ended)return;
          if(s.resolved){
            if(y>305){if(s.level>=actors.length)api.finish(true,'Six clean cues! The little theatre takes a bow.');else{s.level++;s.resolved=false;startCue();}}
            return;
          }
          if(y>=230&&y<=340&&x>=28&&x<=332){
            const lane=Math.min(2,Math.floor((x-28)/102));
            s.curtains[lane]=!s.curtains[lane];
            s.note=s.curtains[lane]?'Spotlight '+(lane+1)+' opened. Tap it again to cue.':'Spotlight closed.';
          }
          if(y>=350&&y<=430&&x>=28&&x<=332){
            const lane=Math.min(2,Math.floor((x-28)/102));
            cue(lane);
          }
        },
        update(dt){
          const s=api.state;
          if(s.ended||s.resolved)return;
          s.cueTime-=dt;
          if(s.cueTime<=0){
            s.misses++;s.cueTime=8;s.note='The cue passed. Reset and catch the next entrance.';
            s.curtains=[false,false,false];
            if(s.misses>=3)api.finish(false,'Three cues were missed. The curtain falls early.');
          }
        },
        timeout(){if(!api.state.ended)api.finish(false,'The theatre closed before the curtain call.');},
        draw(){
          const s=api.state;
          base('#171725');
          T('POCKET STAGE MANAGER',180,31,18,C.yellow);
          T('CUE '+s.level+' / '+actors.length+'     MISSED '+s.misses+' / 3',180,59,12,C.mint);
          T(s.resolved?'CUE LANDED — TAP BELOW': 'SEND '+s.actor.name+' TO '+s.actor.color.toUpperCase(),180,87,12,C.white);
          R(25,105,310,105,'#26263b',10);
          T('BACKSTAGE',180,127,10,C.muted);
          O(180,167,22,s.actor.hex);
          T(s.actor.name,180,172,11,'#171725');
          for(let i=0;i<3;i++){
            const x=30+i*102;
            const colors=['#f28b82','#8ed6b2','#82aef0'];
            R(x,230,92,103,s.curtains[i]?colors[i]:'#303047',9);
            T(s.curtains[i]?'OPEN':'CLOSED',x+46,263,10,C.white);
            T(['CORAL','MINT','BLUE'][i],x+46,298,11,s.curtains[i]?'#171725':C.white);
            R(x,350,92,58,'#303047',8);
            T('CUE '+(i+1),x+46,384,12,C.yellow);
          }
          if(s.resolved)T('TAP THE STAGE TO ADVANCE',180,430,10,C.mint);
          else T(Math.max(0,Math.ceil(s.cueTime))+'s   •   Open then cue the matching light',180,430,10,C.white);
        }
      };
    }
  );
})();
