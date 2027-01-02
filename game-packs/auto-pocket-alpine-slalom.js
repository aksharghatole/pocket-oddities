/* Pocket Alpine Slalom — steer through three timed gate courses without missing the line. */
(() => {
  'use strict';
  const courses = [
    { name:'PINE RIDGE', gates:[1,0,2], cue:'A quick left cut follows the opening gate.' },
    { name:'BLUE ICE', gates:[2,1,0], cue:'Cross the fall line from right to left.' },
    { name:'SUMMIT RUN', gates:[0,2,1], cue:'Finish with a tight centre exit.' }
  ];
  window.PocketOddities.register(
    ['Pocket Alpine Slalom','reflex','⛷️','Carve a clean line through three alpine slalom courses by steering into each gate before the next marker arrives.','Choose LEFT, CENTRE or RIGHT to line up with the next coloured gate, then tap PASS GATE. Clear all nine gates with fewer than three misses. Each clean course earns 20 points.'],
    api => {
      const {base,R,O,L,T}=api.art, c=api.colors;
      const lanes=['LEFT','CENTRE','RIGHT'];
      const laneX=[86,180,274];
      function reset(){
        Object.assign(api.state,{score:0,course:0,gate:0,lane:1,misses:0,clean:0,elapsed:0,t:110,ended:false,feedback:'',note:'Line up with the first gate, then pass.'});
      }
      function pass(){
        const s=api.state;if(s.ended)return;
        const target=courses[s.course].gates[s.gate];
        if(s.lane===target){
          s.clean++;s.feedback='CLEAN CARVE · '+lanes[target];api.beep(520+s.gate*35);
        }else{
          s.misses++;s.feedback='MISSED GATE · '+lanes[target]+' WAS OPEN';api.beep(145);
        }
        s.gate++;
        if(s.misses>=3){api.finish(false,'Three missed gates. Take a breath and try the mountain again.');return;}
        if(s.gate===3){
          if(s.clean===3)api.addScore(20);
          s.course++;s.gate=0;s.lane=1;s.clean=0;
          if(s.course===courses.length){
            api.finish(s.score===60,'Three courses complete. '+(s.score===60?'A perfect alpine line!':'The mountain is yours, but there is room to carve cleaner lines.'));
            return;
          }
          s.note=courses[s.course].cue;s.feedback='COURSE COMPLETE · '+s.score+' PTS';
        }
      }
      return {
        init(){
          reset();
          api.controls([
            ['LEFT','left'],['CENTRE','centre'],['RIGHT','right'],
            ['PASS GATE','pass',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;if(name==='restart'){reset();return;}if(s.ended)return;
          if(name==='left')s.lane=0;
          if(name==='centre')s.lane=1;
          if(name==='right')s.lane=2;
          if(name==='pass')pass();
        },
        tap(x,y){
          const s=api.state;if(s.ended)return;
          if(y>=330&&y<=430){s.lane=x<120?0:x>240?2:1;}
          else if(y>430)pass();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,110-s.elapsed);
          if(s.t<=0)api.finish(false,'The mountain closed for the day before the final gate.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The mountain closed for the day before the final gate.');},
        draw(){
          const s=api.state,course=courses[Math.min(s.course,courses.length-1)],target=course.gates[Math.min(s.gate,2)];
          base('#102432');
          T('POCKET ALPINE SLALOM',180,30,18,c.yellow);
          T('COURSE '+Math.min(s.course+1,3)+' / 3  ·  MISSES '+s.misses+'/3',180,57,10,c.mint);
          T(course.name,180,83,13,c.white);
          // Snow slope and three gate corridors.
          R(25,105,310,222,'#d7edf0',15);
          for(let i=0;i<3;i++){
            const x=laneX[i];
            L(x,116,x,311,'#9bb8c3',2);
            const gateY=151+(i===target?0:24);
            R(x-18,gateY,36,8,i===target?'#e8a64b':'#7b9aa7',4);
            L(x-15,gateY+7,x-15,gateY+33,i===target?'#e85e59':'#9bb8c3',3);
            L(x+15,gateY+7,x+15,gateY+33,i===target?'#e85e59':'#9bb8c3',3);
            if(i===target)T('NEXT',x,gateY-12,8,'#236b64');
            T(lanes[i],x,305,8,'#31515e');
          }
          // Skier follows the selected lane.
          O(laneX[s.lane],252,12,'#f2bf72');
          L(laneX[s.lane],264,laneX[s.lane]-8,284,'#24475a',4);
          L(laneX[s.lane]-8,284,laneX[s.lane]+12,289,'#24475a',3);
          T('GATE '+(s.gate+1)+' / 3',180,350,11,c.mint);
          R(24,366,312,42,'#243e4b',9);
          T(s.feedback||s.note,180,386,9,s.feedback.startsWith('MISSED')?c.pink:c.white);
          T('TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,438,12,c.yellow);
        }
      };
    }
  );
})();
