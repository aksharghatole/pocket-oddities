/* Pocket Skatepark Coach — dial in speed, pop and stance for clean trick landings. */
(() => {
  'use strict';
  const tricks = [
    { name:'CLEAN OLLIE', speed:4, pop:3, stance:0, cue:'A balanced approach and neutral stance.' },
    { name:'KICKFLIP', speed:5, pop:4, stance:-1, cue:'Build a little more speed, pop higher and set a left-foot flick.' },
    { name:'RAIL GRIND', speed:3, pop:2, stance:2, cue:'Slow the approach, keep the pop low and shift right.' }
  ];
  window.PocketOddities.register(
    ['Pocket Skatepark Coach','reflex','🛹',
      'Tune a skater’s approach, pop and stance to land three signature tricks cleanly.',
      'Read each trick cue. Adjust SPEED, POP and STANCE, then LAND THE TRICK. Match all three settings exactly. Three missed landings end the session; complete all three for a perfect 60-point run.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function reset(){
        Object.assign(api.state,{score:0,round:0,misses:0,speed:4,pop:3,stance:0,elapsed:0,t:100,ended:false,feedback:'',note:'Set your approach, pop and stance.'});
      }
      function controls(){
        api.controls([
          ['SPEED −','speed-down',true],['SPEED +','speed-up',true],
          ['POP −','pop-down',true],['POP +','pop-up',true],
          ['STANCE LEFT','stance-left',true],['STANCE RIGHT','stance-right',true],
          ['LAND THE TRICK','attempt',true],['RESTART','restart',true]
        ]);
      }
      function attempt(){
        const s=api.state;
        if(s.ended)return;
        const trick=tricks[s.round];
        if(s.speed===trick.speed&&s.pop===trick.pop&&s.stance===trick.stance){
          api.addScore(20);api.beep(640+s.round*80);
          s.feedback='CLEAN LANDING · +20';
          s.round++;
          if(s.round===tricks.length){
            api.finish(true,'Three clean landings! You own the skatepark line.');
            return;
          }
          s.speed=4;s.pop=3;s.stance=0;
          s.note='Next trick: read the cue and tune your setup.';
        }else{
          s.misses++;
          const errors=[];
          if(s.speed!==trick.speed)errors.push('SPEED');
          if(s.pop!==trick.pop)errors.push('POP');
          if(s.stance!==trick.stance)errors.push('STANCE');
          s.feedback='CHECK '+errors.join(' · ');
          s.note=trick.cue;api.beep(170);
          if(s.misses>=3)api.finish(false,'Three tricks missed. Reset the line and tune each setup carefully.');
        }
      }
      return {
        init(){reset();controls();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset();controls();return;}
          if(s.ended)return;
          if(name==='speed-down')s.speed=Math.max(1,s.speed-1);
          else if(name==='speed-up')s.speed=Math.min(7,s.speed+1);
          else if(name==='pop-down')s.pop=Math.max(1,s.pop-1);
          else if(name==='pop-up')s.pop=Math.min(6,s.pop+1);
          else if(name==='stance-left')s.stance=Math.max(-2,s.stance-1);
          else if(name==='stance-right')s.stance=Math.min(2,s.stance+1);
          else if(name==='attempt')attempt();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,100-s.elapsed);
          if(s.t<=0)api.finish(false,'The skatepark session ended before the line was complete.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The skatepark session ended before the line was complete.');},
        draw(){
          const s=api.state,trick=tricks[Math.min(s.round,tricks.length-1)];
          base('#172b35');R(0,0,360,450,'#172b35');
          T('SKATEPARK COACH',180,31,20,'#f7d78b');
          T('TRICK '+Math.min(s.round+1,3)+' / 3  ·  MISSES '+s.misses+' / 3',180,57,10,'#b8d9d4');
          R(22,76,316,62,'#294653',12);
          T(trick.name,180,99,16,'#ffffff');
          T(trick.cue,180,122,9,'#b8d9d4');
          // Quarter-pipe and skateboarder silhouette.
          R(25,300,310,5,'#59717a',2);
          L(25,300,25,260,'#59717a',3);
          L(25,300,95,300,'#59717a',3);
          L(95,300,150,250,'#59717a',3);
          L(150,250,210,250,'#59717a',3);
          L(210,250,275,300,'#59717a',3);
          L(275,300,335,300,'#59717a',3);
          const boardX=180+(s.stance*13),boardY=230-(s.pop*5);
          L(boardX-28,boardY+18,boardX+28,boardY+18,'#f5bd62',5);
          O(boardX-17,boardY+26,5,'#d7e5e5');O(boardX+17,boardY+26,5,'#d7e5e5');
          O(boardX,boardY-23,10,'#f4d5b2');
          L(boardX,boardY-12,boardX,boardY+10,'#f4d5b2',4);
          L(boardX,boardY-5,boardX-18,boardY+5,'#f4d5b2',3);
          L(boardX,boardY-5,boardX+17,boardY-14,'#f4d5b2',3);
          L(boardX,boardY+10,boardX-13,boardY+20,'#f4d5b2',3);
          L(boardX,boardY+10,boardX+13,boardY+20,'#f4d5b2',3);
          R(25,337,310,70,'#294653',11);
          T('SPEED  '+s.speed+' / 7',82,358,11,'#ffffff');
          T('POP  '+s.pop+' / 6',180,358,11,'#ffffff');
          T('STANCE  '+(s.stance>0?'+':'')+s.stance,278,358,11,'#ffffff');
          T(s.feedback||s.note,180,390,9,s.feedback.startsWith('CLEAN')?'#a7efc0':'#ffffff');
          T('TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,431,11,'#f7d78b');
        }
      };
    }
  );
})();
