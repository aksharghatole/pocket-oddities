/* Pocket Bee Dance Decoder — decode a waggle dance into a flower bearing and distance. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bee Dance Decoder','puzzle','🐝','Decode a scout bee’s waggle dance to send the foragers to the right flower patch.','The bee dances relative to the sun: each waggle turn is 45° clockwise from the sun direction. Waggle pulses show distance. Turn your compass and set the flight distance, then DISPATCH. Find five flower patches before three wrong flights or the hive clock runs out.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const directions=['N','NE','E','SE','S','SW','W','NW'];
      const flights=[
        {sun:0,offset:2,distance:2},
        {sun:2,offset:3,distance:4},
        {sun:5,offset:1,distance:1},
        {sun:7,offset:4,distance:3},
        {sun:1,offset:6,distance:2}
      ];
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const target=f=>((f.sun+f.offset)%8);
      function reset(s){
        s.flight=0;s.bearing=0;s.distance=1;s.misses=0;s.elapsed=0;
        s.timer=100;s.score=0;s.ended=false;s.note='Read the sun, waggle turns and pulse count.';
      }
      function finish(won,message){const s=api.state;if(s.ended)return;s.ended=true;api.finish(won,message);}
      function act(s,name){
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='left'){s.bearing=(s.bearing+7)%8;s.note='Compass turned one sector left.';}
        else if(name==='right'){s.bearing=(s.bearing+1)%8;s.note='Compass turned one sector right.';}
        else if(name==='near'){s.distance=clamp(s.distance-1,1,4);s.note='Flight range shortened.';}
        else if(name==='far'){s.distance=clamp(s.distance+1,1,4);s.note='Flight range extended.';}
        else if(name==='dispatch'){
          const f=flights[s.flight];
          if(s.bearing===target(f)&&s.distance===f.distance){
            api.addScore(40);api.beep(640+s.flight*35);s.note='Foragers found the nectar!';s.flight++;
            if(s.flight===flights.length){finish(true,'Five flower patches mapped. The hive is fed!');return;}
            s.bearing=0;s.distance=1;
          }else{
            s.misses++;api.beep(160);s.note='Wrong patch. Recheck the dance against the sun.';
            if(s.misses>=3)finish(false,'Three foraging flights missed their flowers.');
          }
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([['TURN LEFT','left',true],['TURN RIGHT','right',true],['NEARER','near',true],['FARTHER','far',true],['DISPATCH','dispatch',true],['RESTART','restart']]);
        },
        action(name){act(api.state,name);},
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.timer=Math.max(0,100-s.elapsed);
          if(s.timer<=0)finish(false,'The foraging window closed before the map was complete.');
        },
        timeout(){if(!api.state.ended)finish(false,'The foraging window closed before the map was complete.');},
        draw(){
          const s=api.state,f=flights[Math.min(s.flight,flights.length-1)];
          base('#172c25');R(0,0,360,450,'#172c25');
          T('BEE DANCE DECODER',180,32,20,'#f4df9d');
          T('PATCH '+Math.min(s.flight+1,5)+' / 5',88,64,12,'#b8dfb3');
          T('MISSES '+s.misses+' / 3',270,64,12,s.misses?'#ff9b88':'#b8dfb3');
          R(24,82,312,104,'#29483a',13);
          T('SCOUT BEE SIGNAL',180,104,11,'#f4df9d');
          T('SUN  '+directions[f.sun],96,139,16,'#fff0bf');
          T('WAGGLE  +'+f.offset+' × 45°',251,139,13,'#f4df9d');
          T('WAGGLE PULSES  '+f.distance,180,169,10,'#b8dfb3');
          R(24,201,312,141,'#243d34',13);
          O(180,269,55,'#315c47');O(180,269,43,'#20382f');
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4-Math.PI/2,x=180+Math.cos(a)*44,y=269+Math.sin(a)*44;
            T(directions[i],x,y+4,10,i===s.bearing?'#ffe29a':'#c0d9bf');
          }
          O(180,269,9,'#f4df9d');
          T('YOUR BEARING',88,326,10,'#b8dfb3');
          T(directions[s.bearing],176,326,16,'#f4df9d');
          T('RANGE  '+s.distance,274,326,12,'#f4df9d');
          R(24,357,312,49,'#29483a',10);
          T(s.note,180,378,10,'#f0ead6');
          T('TIME '+Math.ceil(s.timer)+'s',91,430,12,'#f4df9d');
          T('SCORE '+s.score,270,430,12,'#f4df9d');
          if(s.ended){R(47,176,266,78,'#101d18',12);T(s.score===200?'HIVE MAPPED':'FLIGHT LOST',180,207,18,s.score===200?'#b8e6b5':'#ff9b88');T(s.flight+' patches found',180,232,11,'#f0ead6');}
        }
      };
    }
  );
})();