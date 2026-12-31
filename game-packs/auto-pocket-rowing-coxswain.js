/* Pocket Rowing Coxswain — set the crew's cadence and steer through each river gate. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Rowing Coxswain','strategy','🚣','Call the right stroke rate and steer the shell through three changing river gates.','Read the coxswain cue for each gate. Use RATE DOWN / RATE UP to match the target strokes per minute, STEER LEFT / STEER RIGHT to line up with the marked channel, then tap PULL. Three clean gates complete the course for 60 points. Three poor calls or the 105-second river window ends the race.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const gates=[
        {rate:24,lane:0,name:'WILLOW BEND',current:'Cross-current pushes right',cue:'Hold the left channel'},
        {rate:28,lane:1,name:'STONE BRIDGE',current:'Turbulence under the bridge',cue:'Keep the shell centered'},
        {rate:26,lane:2,name:'MILL REACH',current:'A fast eddy pulls left',cue:'Exit through the right channel'}
      ];
      const laneNames=['LEFT','CENTER','RIGHT'];
      const laneX=[82,180,278];
      function init(){
        const m=api.state;
        m.t=105;m.elapsed=0;m.gate=0;m.rate=20;m.lane=1;m.misses=0;m.note='Match the cadence and steer for the first gate.';m.ended=false;
        api.controls([
          ['RATE DOWN','rate-down',true],
          ['RATE UP','rate-up',true],
          ['STEER LEFT','steer-left',true],
          ['STEER RIGHT','steer-right',true],
          ['PULL','pull',true]
        ]);
      }
      function act(name){
        const m=api.state;
        if(m.ended||m.gate>=gates.length)return;
        if(name==='rate-down'){m.rate=Math.max(18,m.rate-2);m.note='Cadence eased to '+m.rate+' strokes per minute.';return;}
        if(name==='rate-up'){m.rate=Math.min(36,m.rate+2);m.note='Cadence lifted to '+m.rate+' strokes per minute.';return;}
        if(name==='steer-left'){m.lane=Math.max(0,m.lane-1);m.note='Shell moved toward the left bank.';return;}
        if(name==='steer-right'){m.lane=Math.min(2,m.lane+1);m.note='Shell moved toward the right bank.';return;}
        if(name!=='pull')return;
        const g=gates[m.gate];
        if(m.rate===g.rate&&m.lane===g.lane){
          api.addScore(20);api.beep(520+m.gate*90);m.note='Clean catch — '+g.name+' cleared.';m.gate++;
          if(m.gate===gates.length){m.ended=true;api.finish(true,'Three clean gates. The crew crossed the finish line in rhythm.');}
        }else{
          m.misses++;m.note='The shell lost its line. Recheck cadence and steering.';
          api.beep(150);
          if(m.misses>=3){m.ended=true;api.finish(false,'Three rough calls. The crew missed the course.');}
        }
      }
      return {
        init,
        action:act,
        tap(x,y){
          if(y<360||y>445)return;
          if(x<72)act('rate-down');
          else if(x<144)act('rate-up');
          else if(x<216)act('steer-left');
          else if(x<288)act('steer-right');
          else act('pull');
        },
        timeout(){const m=api.state;if(!m.ended){m.ended=true;api.finish(false,'The river window closed before the final gate.');}},
        draw(){
          const m=api.state,g=gates[Math.min(m.gate,gates.length-1)];
          base('#102d3a');
          R(0,0,360,450,'#102d3a');
          T('POCKET ROWING COXSWAIN',180,31,17,'#f7e8c5');
          T('GATE '+Math.min(m.gate+1,3)+' / 3     MISSED CALLS '+m.misses+'/3',180,58,10,'#b7d8d0');
          R(22,78,316,282,'#1d5260',15);
          T(g.name,180,103,15,'#ffe09a');
          T(g.current,180,126,10,'#d4eee7');
          T('TARGET '+g.rate+' SPM',180,157,12,'#fff4d5');
          for(let i=0;i<3;i++){
            const x=laneX[i];
            R(x-42,183,84,132,i===m.lane?'#387d7b':'#285f6b',10);
            for(let y=197;y<300;y+=24)L(x-28,y,x+28,y+12,'#70a7a5',2);
            if(i===g.lane){O(x,204,11,'#f4d36f');T('GATE',x,207,7,'#35474a');}
            if(i===m.lane){R(x-30,250,60,42,'#d9f0d9',8);T('SHELL',x,275,9,'#1b4a51');}
            T(laneNames[i],x,337,9,'#f4e8c7');
          }
          T('YOUR RATE  '+m.rate+' SPM',180,383,13,'#f7e8c5');
          T(g.cue,180,405,10,'#c8e6dc');
          T(m.note,180,429,8,'#f7e8c5');
        }
      };
    }
  );
})();
