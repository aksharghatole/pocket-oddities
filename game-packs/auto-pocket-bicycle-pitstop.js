/* Pocket Bicycle Pitstop — diagnose and service three bikes with the right tool sequence. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bicycle Pitstop','strategy','🚲','Run a tiny repair shop: choose the correct tools, complete each service sequence, and road-test three bicycles.','Read the symptom card, use the three tools in the correct order, then ROAD TEST. Wrong tools cost a strike. Three strikes or an expired shift closes the shop.'],
    api => {
      const jobs = [
        {name:'CITY COMMUTER',symptom:'A sharp hiss: the rear tube is punctured.',tools:['TIRE LEVER','PATCH KIT','FLOOR PUMP'],parts:['Remove tyre','Seal the tube','Restore pressure']},
        {name:'CARGO RUNNER',symptom:'The chain has slipped off the rear cog.',tools:['CHAIN TOOL','ALIGN CHAIN','PEDAL TEST'],parts:['Release tension','Seat the chain','Check the drive']},
        {name:'TRAIL RIDER',symptom:'The front brake rotor rubs the pad.',tools:['HEX KEY','CENTER CALIPER','ROAD TEST'],parts:['Loosen caliper','Center the brake','Secure and test']}
      ];
      let s;
      function reset(){
        if(!s)return;
        s.job=0;s.step=0;s.misses=0;s.score=0;s.remaining=120;
        s.ended=false;s.note='Choose the first tool shown on the service card.';
      }
      // The host owns state.ended: set it only through api.finish(), which also
      // opens the terminal overlay and persists the result.
      function finish(won,message){if(s&&!s.ended)api.finish(won,message);}
      function act(name){
        if(!s)return;
        if(name==='restart'){reset();return;}
        if(s.ended)return;
        if(name==='test'){
          if(s.step!==3){s.note='Finish all three service steps before the road test.';return;}
          api.addScore(20);api.beep(680);s.job++;s.step=0;
          if(s.job===jobs.length){finish(true,'Three safe repairs. The pitstop is ready for the next ride!');return;}
          s.note='Road test passed. Next bicycle is on the stand.';
          return;
        }
        if(!name.startsWith('tool-'))return;
        const choice=Number(name.slice(5)),job=jobs[s.job];
        if(choice===s.step){
          s.note=job.parts[s.step]+' — done.';
          s.step++;api.beep(440+s.step*90);
        }else{
          s.misses++;s.note='Wrong tool. Read the symptom and service order again. Strikes '+s.misses+'/3.';
          api.beep(150);
          if(s.misses>=3)finish(false,'Three incorrect tool choices. The repair shop has closed.');
        }
      }
      function draw(){
        if(!s)return;
        const a=api.art,job=jobs[Math.min(s.job,jobs.length-1)];
        a.base('#182b32');a.R(0,0,360,450,'#182b32');
        a.T('POCKET BICYCLE PITSTOP',180,27,17,'#f5d28b');
        a.T('JOB '+Math.min(s.job+1,3)+'/3  ·  '+job.name,180,51,10,'#b9ded6');
        a.T('SCORE '+s.score+'   STRIKES '+s.misses+'/3   '+Math.ceil(s.remaining)+'s',180,73,10,'#f0c7a0');
        a.R(22,88,316,99,'#29434a',10);a.T('CUSTOMER REPORT',180,107,10,'#f5d28b');
        a.wrap(job.symptom,180,132,270,17,'#edf1df');
        a.R(22,196,316,91,'#243d42',10);
        a.O(105,240,31,'#d7c69b');a.O(105,240,22,'#243d42');a.O(105,240,7,'#d7c69b');
        a.O(255,240,31,'#d7c69b');a.O(255,240,22,'#243d42');a.O(255,240,7,'#d7c69b');
        a.L(105,240,165,211,'#e4b96e',5);a.L(165,211,255,240,'#e4b96e',5);
        a.L(165,211,178,251,'#e4b96e',4);a.L(178,251,105,240,'#e4b96e',4);a.O(165,211,8,'#e4b96e');
        a.T('SERVICE ORDER',180,307,11,'#f5d28b');
        for(let i=0;i<3;i++){const x=24+i*106;a.R(x,320,100,49,i<s.step?'#47765f':'#304c51',7);a.T((i+1)+'. '+job.tools[i],x+50,339,8,'#fff1d6');a.T(i<s.step?'DONE':i===s.step?'NEXT':'WAIT',x+50,355,8,i<s.step?'#a9edbb':'#d3d9cf');}
        a.T('TOOL 1     TOOL 2     TOOL 3',180,391,10,'#c5ded5');
        a.T('TEST BIKE WHEN ALL THREE STEPS ARE DONE',180,411,8,'#f5d28b');a.T(s.note,180,435,8,'#edf1df');
      }
      return {
        init(){s=api.state;reset();api.controls([['TOOL 1','tool-0',true],['TOOL 2','tool-1',true],['TOOL 3','tool-2',true],['ROAD TEST','test',true],['RESTART','restart']]);},
        draw,action:act,
        tap(x,y){if(!s||s.ended)return;if(y>=365&&y<=425){const c=Math.floor(x/90);if(c>=0&&c<3)act('tool-'+c);else if(y>400)act('test');}},
        update(dt){if(!s||s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)finish(false,'The workshop shift ended before all three bikes were safe.');},
        timeout(){finish(false,'The workshop shift ended before all three bikes were safe.');}
      };
    }
  );
})();