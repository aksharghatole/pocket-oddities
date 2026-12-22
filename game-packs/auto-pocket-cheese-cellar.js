/* Pocket Cheese Cellar — keep each wheel at its ideal climate and turn it daily. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Cheese Cellar','strategy','🧀','Age three cheeses by keeping the cellar climate steady and turning each wheel every day.','Match the cheese temperature and humidity, turn the wheel, then age one day. Keep at least two of three days in the safe climate for each cheese. Three spoiled days end the batch.'],
  api => {
   const {base,R,O,L,T}=api.art;
   const cheeses=[
    {name:'BRIE',temp:12,humidity:88,accent:'#f0c77d',note:'Soft rind · warm and humid'},
    {name:'AGED GOUDA',temp:11,humidity:82,accent:'#e5a957',note:'Firm wheel · cool and steady'},
    {name:'BLUE VEIN',temp:10,humidity:92,accent:'#9bc7d2',note:'Blue culture · cool and damp'}
   ];
   function reset(s){
    s.cheese=0;s.day=1;s.quality=0;s.misses=0;s.temp=10;s.humidity=76;
    s.turned=false;s.remaining=120;s.note='Set the cellar climate, turn the wheel, then age one day.';
    s.ended=false;
   }
   function adjust(s,key,delta,min,max){
    if(s.ended)return;s[key]=Math.max(min,Math.min(max,s[key]+delta));
   }
   function age(s){
    if(s.ended)return;
    const c=cheeses[s.cheese];
    const climate=Math.abs(s.temp-c.temp)<=1&&Math.abs(s.humidity-c.humidity)<=4;
    if(climate&&s.turned){
     s.quality++;api.addScore(25);s.note='Perfect cellar day. The rind is developing beautifully.';api.beep(520+s.quality*35);
    }else{
     s.misses++;s.note=!climate?'Climate drift spoiled this day.':'The wheel was not turned today.';
     api.beep(150);
    }
    s.day++;s.turned=false;
    if(s.misses>=3){api.finish(false,'Three cellar days spoiled. The batch cannot be saved.');return;}
    if(s.day>3){
     if(s.quality<2){api.finish(false,c.name+' did not mature evenly. Try a steadier cellar.');return;}
     s.cheese++;s.day=1;s.quality=0;
     if(s.cheese>=cheeses.length){api.finish(true,'Nine careful cellar days. All three wheels are ready!');return;}
     s.note=cheeses[s.cheese].name+' is next. Adjust the cellar for its rind.';
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['TEMP −','temp-down',true],['TEMP +','temp-up',true],
      ['HUMIDITY −','humidity-down',true],['HUMIDITY +','humidity-up',true],
      ['TURN WHEEL','turn',true],['AGE ONE DAY','age',true],['RESTART','restart',true]
     ]);
    },
    action(name){
     const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
     if(name==='temp-down')adjust(s,'temp',-1,6,18);
     if(name==='temp-up')adjust(s,'temp',1,6,18);
     if(name==='humidity-down')adjust(s,'humidity',-2,60,100);
     if(name==='humidity-up')adjust(s,'humidity',2,60,100);
     if(name==='turn'){s.turned=true;s.note='Wheel turned. Now age today’s batch.';api.beep(390);}
     if(name==='age')age(s);
    },
    update(dt){
     const s=api.state;if(s.ended)return;
     s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
     if(s.remaining<=0)api.finish(false,'The cellar shift ended before the wheels were ready.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The cellar shift ended before the wheels were ready.');},
    draw(){
     const s=api.state,c=cheeses[Math.min(s.cheese,2)];
     base('#202b32');R(0,0,360,450,'#202b32');
     T('POCKET CHEESE CELLAR',180,28,18,'#fff0d5');
     T('WHEEL '+Math.min(s.cheese+1,3)+' / 3',92,56,11,'#b9ded2');
     T('SPOILED '+s.misses+' / 3',270,56,11,'#f0a99a');
     R(28,76,304,265,'#30434a',16);
     T(c.name,180,101,15,c.accent);
     T(c.note,180,120,9,'#c6d6cf');
     O(180,222,82,'#76523c');O(180,222,72,'#d6b36e');O(180,222,61,'#f1d7a0');
     O(180,222,52,'#d8bb83');O(180,222,42,'#f4e4bd');
     for(let i=0;i<5;i++)O(145+i*17,202+(i%2)*26,3,'#9b7951');
     T('DAY '+s.day+' / 3',180,324,12,'#fff0d5');
     R(48,354,264,42,'#24383e',10);
     T('CELLAR  '+s.temp+'°C    '+s.humidity+'% RH',180,371,12,'#f6e5c5');
     T(s.turned?'WHEEL TURNED ✓':'TURN THE WHEEL',180,388,9,s.turned?'#a9e1c6':'#f0bd91');
     T('TIME '+Math.ceil(s.remaining)+'s  ·  QUALITY '+s.quality+'/3',180,419,10,'#d4e3d9');
     T(s.note,180,440,9,s.misses?'#ffb9a5':'#c5ddd3');
    }
   };
  }
 );
})();
