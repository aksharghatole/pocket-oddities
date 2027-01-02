/* Pocket Blacksmith's Anvil — forge three blades by following strike plans and managing heat. */
(() => {
  'use strict';
  const blades=[
    {name:'CAMP KNIFE',steps:[['heel','firm'],['mid','firm'],['tip','light']]},
    {name:'UTILITY BLADE',steps:[['tip','light'],['mid','firm'],['heel','firm']]},
    {name:'CHEF KNIFE',steps:[['heel','light'],['mid','firm'],['tip','firm']]}
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  window.PocketOddities.register(
    ['Pocket Blacksmith\'s Anvil','strategy','⚒️','Forge three blades by following each strike plan, keeping the steel hot and quenching at the right temperature.','Read the blade plan. Select HEEL, MID or TIP and toggle LIGHT/FIRM force to match the next strike. HAMMER only while the steel is 700–900°C. Each strike cools it by 35°C. After all three strikes, adjust the steel to 600–700°C and QUENCH. BELLOWS and AIR COOL adjust heat by 20°C. Three mistakes or the 120-second timer ends the shift.'],
    api => {
      const {base,R,O,T}=api.art;
      function setupBlade(s,i){
        s.blade=i;s.stage=0;s.temp=780;s.zone='heel';s.force='light';
        s.note='Follow the strike plan, then quench the finished blade.';
      }
      function miss(s,message){
        s.misses++;s.note=message+' · '+s.misses+'/3 mistakes.';
        api.beep?.(165);
        if(s.misses>=3)api.finish(false,'Three forging mistakes ruined the steel. Study the plan and try again.');
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){init();return;}
        if(s.ended)return;
        if(name==='heel'||name==='mid'||name==='tip'){s.zone=name;s.note='Strike zone selected: '+name.toUpperCase()+'.';return;}
        if(name==='force'){s.force=s.force==='light'?'firm':'light';s.note='Hammer force: '+s.force.toUpperCase()+'.';return;}
        if(name==='bellows'){s.temp=clamp(s.temp+20,500,900);s.note='Bellows raised the steel to '+s.temp+'°C.';return;}
        if(name==='air'){s.temp=clamp(s.temp-20,500,900);s.note='Air cooling lowered the steel to '+s.temp+'°C.';return;}
        if(name==='reset'){setupBlade(s,s.blade);s.note='Blade reset. Start its strike plan again.';return;}
        const blade=blades[s.blade];
        if(name==='hammer'){
          if(s.stage>=3){miss(s,'All strikes are complete; quench the blade');return;}
          if(s.temp<700||s.temp>900){miss(s,'Steel is outside the 700–900°C forging window');return;}
          const [zone,force]=blade.steps[s.stage];
          if(s.zone!==zone||s.force!==force){miss(s,'Wrong zone or hammer force for strike '+(s.stage+1));return;}
          s.stage++;s.temp=clamp(s.temp-35,500,900);
          s.note=s.stage===3?'Three clean strikes. Adjust to 600–700°C and quench.':'Clean strike '+s.stage+'/3. Next: '+blade.steps[s.stage][0].toUpperCase()+' · '+blade.steps[s.stage][1].toUpperCase()+'.';
          api.beep?.(300+s.stage*70);
          return;
        }
        if(name==='quench'){
          if(s.stage!==3){miss(s,'The blade needs all three planned strikes before quenching');return;}
          if(s.temp<600||s.temp>700){miss(s,'Quench only when the steel is between 600°C and 700°C');return;}
          api.addScore(20);s.completed[s.blade]=true;
          if(s.blade===blades.length-1){api.finish(true,'Three blades forged cleanly. The workshop is ready for orders!');return;}
          setupBlade(s,s.blade+1);
          s.note=blades[s.blade].name+' is on the anvil. Read its new strike plan.';
        }
      }
      function init(){
        const s=api.state;
        Object.assign(s,{score:0,elapsed:0,t:120,ended:false,level:1,blade:0,stage:0,temp:780,zone:'heel',force:'light',misses:0,completed:[false,false,false],note:''});
        setupBlade(s,0);
        api.controls([
          ['HEEL','heel'],['MID','mid'],['TIP','tip'],
          ['LIGHT / FIRM','force',true],['HAMMER','hammer',true],
          ['BELLOWS +20°C','bellows'],['AIR COOL −20°C','air'],
          ['QUENCH','quench',true],['RESET BLADE','reset']
        ]);
      }
      return {
        init,action,
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);if(s.t<=0)api.finish(false,'The forge shift ended before all three blades were quenched.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The forge shift ended before all three blades were quenched.');},
        draw(){
          const s=api.state,b=blades[s.blade],next=b.steps[Math.min(s.stage,2)];
          base('#211d1b');
          R(24,78,312,205,'#44342d',16);
          T('POCKET BLACKSMITH',180,34,20,'#f4d6a4');
          T('BLADE '+(s.blade+1)+'/3 · '+b.name,180,62,12,'#f7c96b');
          T('STRIKE PLAN',180,105,11,'#d7c2a4');
          b.steps.forEach((step,i)=>{
            const x=83+i*97;
            R(x-39,120,78,47,i<s.stage?'#527c61':'#6a5547',9);
            T(step[0].toUpperCase(),x,139,12,'#fff1d4');
            T(step[1].toUpperCase(),x,156,9,'#f7c96b');
          });
          T('NEXT: '+(s.stage<3?next[0].toUpperCase()+' · '+next[1].toUpperCase():'QUENCH'),180,190,13,'#a9e6bd');
          R(55,211,250,22,'#171615',7);
          R(59,215,242*clamp((s.temp-500)/400,0,1),14,s.temp>=700&&s.temp<=900?'#e58c45':'#c75c50',5);
          T(s.temp+'°C',180,258,18,'#fff1d4');
          R(30,302,300,69,'#44342d',12);
          T('ZONE '+s.zone.toUpperCase()+'  ·  FORCE '+s.force.toUpperCase(),180,324,12,'#fff1d4');
          T('STRIKES '+s.stage+'/3  ·  MISSES '+s.misses+'/3',180,350,11,'#f7c96b');
          T('SCORE '+s.score+'/60  ·  TIME '+Math.ceil(s.t)+'s',180,397,12,'#a9e6bd');
          T(s.note,180,430,10,'#fff1d4');
        }
      };
    }
  );
})();
