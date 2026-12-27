/* Pocket Electroplating Lab — plate three metal parts to exact thickness and bath temperature. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Electroplating Lab','strategy','⚗️','Run a miniature electroplating line: control current, plating time and bath temperature to coat three metal parts precisely.','Read the target coating thickness and bath temperature. Adjust CURRENT, TIME and TEMPERATURE, then start the plating cycle. Too little or too much coating wastes a part. Three rejected batches or an exhausted shift ends the lab.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'BRASS BADGE',target:12,temp:3,metal:'NICKEL'},
        {name:'STEEL KEY',target:15,temp:4,metal:'COPPER'},
        {name:'COPPER MEDALLION',target:20,temp:2,metal:'SILVER'}
      ];
      const clamp=n=>Math.max(1,Math.min(5,n));
      const deposit=s=>s.current*s.duration;
      function reset(s){
        s.job=0;s.current=3;s.duration=3;s.temp=3;s.failures=0;
        s.timer=105;s.score=0;s.note='Match the target thickness and bath temperature.';
        s.ended=false;s.t=105;
      }
      function plate(s){
        if(s.ended||s.job>=jobs.length)return;
        const job=jobs[s.job],actual=deposit(s);
        if(actual===job.target&&s.temp===job.temp){
          api.addScore(20);api.beep(610+s.job*90);s.job++;
          if(s.job===jobs.length){api.finish(true,'All three parts received a perfect, even coating!');return;}
          s.current=3;s.duration=3;s.temp=3;s.note=jobs[s.job].name+' loaded. Prepare the next plating bath.';
        }else{
          s.failures++;api.beep(155);
          s.note=actual<job.target?'Coating is too thin. Increase current or plating time.':actual>job.target?'Overplated! Reduce current or plating time.':'Thickness is right, but bath temperature is outside specification.';
          if(s.failures>=3)api.finish(false,'Three batches were rejected. Stop the plating line and recalibrate.');
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['CURRENT −','i-down',true],['CURRENT +','i-up',true],
            ['TIME −','time-down',true],['TIME +','time-up',true],
            ['TEMP −','temp-down',true],['TEMP +','temp-up',true],
            ['PLATE PART','plate',true],['RESTART','restart',false]
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='i-down')s.current=clamp(s.current-1);
          if(name==='i-up')s.current=clamp(s.current+1);
          if(name==='time-down')s.duration=clamp(s.duration-1);
          if(name==='time-up')s.duration=clamp(s.duration+1);
          if(name==='temp-down')s.temp=clamp(s.temp-1);
          if(name==='temp-up')s.temp=clamp(s.temp+1);
          if(name==='plate')plate(s);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));
          if(s.timer===0)api.finish(false,'The plating shift ended before all three parts were finished.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The plating shift ended before all three parts were finished.');},
        draw(){
          const s=api.state,j=jobs[Math.min(s.job,2)],actual=deposit(s);
          base('#172a34');R(0,0,360,450,'#172a34');
          T('POCKET ELECTROPLATING LAB',180,27,17,'#f2e7d2');
          T('PART '+Math.min(s.job+1,3)+'/3',85,55,11,'#b5d8d1');
          T('REJECTS '+s.failures+'/3',272,55,11,'#f0a58f');
          R(24,75,312,83,'#24414a',13);
          T(j.name,180,99,16,'#f4d49b');
          T(j.metal+' COATING  ·  TARGET '+j.target+' μm',180,127,11,'#d6e6de');
          R(42,173,276,145,'#203b44',13);
          T('PLATING TANK',180,194,11,'#a9d5ce');
          R(91,210,178,83,'#315966',9);
          R(99,217,162,65,'#6b9b9a',6);
          L(111,221,111,279,'#d5e6df',3);L(249,221,249,279,'#d5e6df',3);
          R(151,229,58,39,'#d9b46f',6);
          R(156,233,48,31,j.metal==='NICKEL'?'#d6dce0':j.metal==='COPPER'?'#c77c51':'#e7e7e2',4);
          for(let x=120;x<240;x+=20)O(x,274,2,'#d9f1e8');
          T('LIVE DEPOSIT',180,339,11,'#b6d8d1');
          R(47,350,266,10,'#405e67',5);R(47,350,266*Math.min(actual/j.target,1.5)/1.5,10,actual>j.target?'#ef9f7d':'#8ed4b5',5);
          T(actual+' μm  /  '+j.target+' μm',180,379,13,'#f2e4c9');
          T('CURRENT '+s.current+' A   ·   TIME '+s.duration+'   ·   TEMP '+s.temp,180,402,10,'#d3e4dc');
          T('BATH TARGET '+j.temp+'   ·   '+Math.ceil(s.timer)+'s',180,420,10,'#d3e4dc');
          T(s.note,180,444,9,'#f2d8b5');
        }
      };
    }
  );
})();