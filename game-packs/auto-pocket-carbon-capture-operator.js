/* Pocket Carbon Capture Operator — tune filter beds to capture each chamber's CO2 load. */
(() => {
  'use strict';
  const media = [
    {name:'AMINE',capacity:12,detail:'Fast chemical absorption'},
    {name:'ZEOLITE',capacity:6,detail:'Selective molecular sieve'},
    {name:'LIME',capacity:14,detail:'High-capacity mineral bed'},
    {name:'ALGAE',capacity:6,detail:'Low-energy biofilter'}
  ];
  const chambers = [
    {name:'ORCHARD DOME',target:18,temp:80,recipe:[0,1],gas:'CO2 LOAD 18'},
    {name:'DEEP HABITAT',target:20,temp:65,recipe:[2,3],gas:'CO2 LOAD 20'},
    {name:'ORBITAL GREENHOUSE',target:26,temp:90,recipe:[0,2],gas:'CO2 LOAD 26'}
  ];
  const sorted = values => [...values].sort((a,b)=>a-b);
  window.PocketOddities.register(
    ['Pocket Carbon Capture Operator','strategy','♻️','Tune two filter beds and regeneration heat to scrub three sealed habitats.','Select a filter for bed A and bed B, then set regeneration temperature. Each filter has a different capture capacity. Match the chamber recipe and temperature to capture its full CO2 load. Complete all three habitats before time runs out. Three failed capture tests end the shift.'],
    api => {
      const {base,R,T}=api.art;
      function reset(s){
        Object.assign(s,{stage:0,beds:[0,0],active:0,temp:60,mistakes:0,score:0,elapsed:0,remaining:120,ended:false,note:'Choose filter beds A and B, then set the regeneration heat.'});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function testCapture(){
        const s=api.state;if(s.ended)return;
        const chamber=chambers[s.stage],capacity=media[s.beds[0]].capacity+media[s.beds[1]].capacity;
        const recipe=sorted(s.beds).join(','),wanted=sorted(chamber.recipe).join(',');
        const correct=recipe===wanted&&Math.abs(s.temp-chamber.temp)<=2&&capacity>=chamber.target;
        if(correct){
          api.addScore(20);api.beep(640+s.stage*60);s.stage++;
          if(s.stage===chambers.length){finish(true,'All three habitats are breathing clean air. Capture cycle complete!');return;}
          s.beds=[0,0];s.active=0;s.temp=60;s.note=chambers[s.stage].name+': configure the next capture cycle.';
        }else{
          s.mistakes++;api.beep(170);
          s.note='Capture mismatch: check media pairing and regeneration heat.';
          if(s.mistakes>=3)finish(false,'Three capture tests failed. Habitat scrubbers shut down.');
        }
      }
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='slot-a'){s.active=0;s.note='Bed A selected.';return;}
        if(name==='slot-b'){s.active=1;s.note='Bed B selected.';return;}
        if(name==='filter-next'){s.beds[s.active]=(s.beds[s.active]+1)%media.length;s.note='Bed '+(s.active?'B':'A')+' set to '+media[s.beds[s.active]].name+'.';return;}
        if(name==='temp-up'){s.temp=Math.min(110,s.temp+5);return;}
        if(name==='temp-down'){s.temp=Math.max(40,s.temp-5);return;}
        if(name==='capture'){testCapture();}
      }
      return {
        init(){reset(api.state);api.controls([['BED A','slot-a'],['BED B','slot-b'],['NEXT FILTER','filter-next'],['TEMP −','temp-down'],['TEMP +','temp-up'],['CAPTURE TEST','capture',true],['RESTART','restart']]);},
        action,
        tap(x,y){
          const s=api.state;if(s.ended)return;
          if(y>=155&&y<=270){action(x<180?'slot-a':'slot-b');}
          else if(y>=285&&y<=350){action(x<180?'temp-down':'temp-up');}
        },
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,120-s.elapsed);if(s.remaining<=0)finish(false,'The habitat air reserve expired before capture was complete.');},
        timeout(){finish(false,'The habitat air reserve expired before capture was complete.');},
        draw(){
          const s=api.state,ch=chambers[Math.min(s.stage,chambers.length-1)];
          base('#13272b');R(0,0,360,450,'#13272b');
          T('CARBON CAPTURE OPERATOR',180,27,16,'#e6f1d5');
          T('HABITAT '+Math.min(s.stage+1,3)+'/3 · '+ch.name,180,51,10,'#9bd5c4');
          T('SCORE '+s.score+'   ERRORS '+s.mistakes+'/3   '+Math.ceil(s.remaining)+'s',180,72,9,'#f3d28f');
          R(22,88,316,44,'#234348',8);
          T(ch.gas+'  ·  TARGET '+ch.target+' UNITS',180,106,10,'#e4eee0');
          T('REGENERATION '+ch.temp+'°C  ·  YOUR SETTING '+s.temp+'°C',180,122,9,'#b9d8d1');
          for(let i=0;i<2;i++){
            const x=28+i*158,selected=s.active===i;
            R(x,157,146,112,selected?'#476c60':'#29484a',10);
            T('FILTER BED '+(i?'B':'A'),x+73,178,12,selected?'#ffe29a':'#d9e9df');
            T(media[s.beds[i]].name,x+73,211,17,'#ffffff');
            T(media[s.beds[i]].capacity+' CAPTURE UNITS',x+73,237,9,'#c0ddd0');
            T(media[s.beds[i]].detail,x+73,253,8,'#a9c8bd');
          }
          R(28,284,304,64,'#234348',9);
          T('REGENERATION HEAT',180,303,10,'#b9d8d1');
          T(s.temp+'°C',180,330,20,'#ffe29a');
          R(28,365,304,39,'#29484a',8);
          T('TOTAL CAPACITY  '+(media[s.beds[0]].capacity+media[s.beds[1]].capacity)+' / '+ch.target,180,389,10,'#e4eee0');
          T(s.note,180,438,8,s.mistakes?'#ffb6a8':'#b9d8d1');
        }
      };
    }
  );
})();
