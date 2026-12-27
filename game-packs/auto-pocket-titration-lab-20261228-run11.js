/* Pocket Titration Lab — add base drop by drop and stop at the neutralization endpoint. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Titration Lab','puzzle','🧪','Neutralize three water samples with careful drop-by-drop titration.','Read the sample clue and current pH. Add one or three drops of indicator base, then test when the pH reaches the neutral endpoint (6.8–7.2). Overshooting or testing too early counts as a miss.'],
    api => {
      const {base,R,O,T,panel,meter}=api.art;
      const samples=[
        {name:'RAIN BARREL',start:4.12,step:.50,endpoint:6,clue:'A mildly acidic rooftop sample'},
        {name:'WOODLAND POND',start:2.76,step:.48,endpoint:9,clue:'An acidic sample from shaded soil'},
        {name:'SPRING RUNOFF',start:5.20,step:.45,endpoint:4,clue:'A lightly acidic hillside sample'}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(s){
        s.sample=0;s.drops=0;s.misses=0;s.remaining=105;
        s.note='Add base one drop at a time, then test the endpoint.';
        s.score=0;s.elapsed=0;s.ended=false;
      }
      function ph(s){
        const sample=samples[Math.min(s.sample,samples.length-1)];
        return clamp(sample.start+s.drops*sample.step,0,14);
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended||s.sample>=samples.length)return;
        if(name==='drop1'){s.drops=Math.min(16,s.drops+1);return;}
        if(name==='drop3'){s.drops=Math.min(16,s.drops+3);return;}
        if(name==='undo'){s.drops=Math.max(0,s.drops-1);return;}
        if(name!=='test')return;
        const value=ph(s);
        if(value>=6.8&&value<=7.2){
          api.addScore(20);api.beep(660);
          s.sample++;
          if(s.sample===samples.length){
            api.finish(true,'All three samples reached the neutralization endpoint. Lab complete!');
            return;
          }
          s.drops=0;s.note='Endpoint reached. Prepare the next water sample.';
        }else{
          s.misses++;api.beep(170);
          s.note=value<6.8?'Not neutral yet — add a little more base.':'Endpoint overshot — too much base was added.';
          if(s.misses>=3)api.finish(false,'Three titration attempts missed the endpoint. Reset and try again.');
        }
      }
      function update(dt){
        const s=api.state;
        if(s.ended)return;
        s.remaining=Math.max(0,s.remaining-Math.max(0,Math.min(.25,dt||0)));
        if(s.remaining<=0)api.finish(false,'The lab session timed out before all samples were neutralized.');
      }
      function draw(){
        const s=api.state;
        const sample=samples[Math.min(s.sample,samples.length-1)];
        const value=ph(s);
        const endpoint=value>=6.8&&value<=7.2;
        const hue=value<6.8?205:value<=7.2?135:8;
        const indicator='hsl('+hue+' 72% 58%)';
        base('#172638');
        R(12,12,336,426,'#20394b',18);
        T('POCKET TITRATION LAB',180,40,18,'#bce9ef');
        T(s.ended?'LAB SESSION COMPLETE':'WATER SAMPLE '+Math.min(s.sample+1,3)+' / 3',180,68,12,'#ffffff');
        panel(28,84,304,70,'#31566a');
        T(sample.name,180,108,16,'#ffe5a3');
        T(sample.clue,180,132,10,'#e1f1f4');
        T('BURETTE · BASE ADDED',180,181,11,'#bce9ef');
        R(143,195,74,112,'#0d1e2b',12);
        R(155,207,50,88,'#a9d9e5',7);
        R(158,210,44,clamp(s.drops*5,0,82),indicator,5);
        R(174,188,12,18,'#d5e5e9',4);
        T(s.drops+' DROPS',180,326,14,'#ffffff');
        R(42,342,276,42,'#10202c',10);
        T('CURRENT pH  '+value.toFixed(2),180,369,17,endpoint?'#9ef0b2':value<6.8?'#9bd8ff':'#ffb08e');
        R(42,368,276,18,'#344d5c',8);
        R(44,370,272*(value/14),14,indicator,6);
        T('0 acidic',82,402,9,'#c9e7ed');
        T('7 neutral',180,402,9,'#c9e7ed');
        T('14 alkaline',278,402,9,'#c9e7ed');
        T('MISSES '+s.misses+'/3  ·  '+Math.ceil(s.remaining)+'s',180,421,10,'#ffffff');
        T(s.note,180,439,9,'#dcecf0');
      }
      function init(){
        reset(api.state);
        api.controls([
          ['−1 DROP','undo',true],['+1 DROP','drop1',true],
          ['+3 DROPS','drop3',true],['TEST ENDPOINT','test',true],
          ['RESTART','restart']
        ]);
      }
      return {init,action,update,draw,timeout(){if(!api.state.ended)api.finish(false,'The titration session timed out.');}};
    }
  );
})();
