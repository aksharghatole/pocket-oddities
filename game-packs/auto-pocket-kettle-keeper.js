/* Pocket Kettle Keeper — tune each kettle to the serving temperature before pouring. */
(() => {
  'use strict';
  const cups = [
    {name:'MINT TEA',start:30,target:70,hint:'A gentle climb: four heat pulses.'},
    {name:'SMOKED OOLONG',start:90,target:60,hint:'Cool in measured steps. Do not rush the pour.'},
    {name:'MOON MILK',start:40,target:80,hint:'Warm the final cup without overshooting.'}
  ];
  window.PocketOddities.register(
    ['Pocket Kettle Keeper','puzzle','🫖','Tune three kettles to their serving temperatures and pour every cup without wasting the brew.','HEAT adds 10°. COOL removes 10°. POUR only works within 2° of the target. Each cup has seven actions and the whole shift has 75 seconds. Complete all three cups.'],
    api => {
      const {base,R,O,T}=api.art;
      let s;
      function load(index){const cup=cups[index];s.cup=index;s.temp=cup.start;s.actions=7;s.note=cup.hint;}
      function reset(){s=api.state;Object.assign(s,{t:75,elapsed:0,level:1,score:0,ended:false,misses:0,poured:0});load(0);}
      function spend(){s.actions--;if(s.actions<=0&&!s.ended)api.finish(false,'The kettle ran out of room for adjustments. The tea shift is over.');}
      function act(name){
        if(s.ended)return;
        if(name==='restart'){reset();return;}
        if(name==='heat'){s.temp=Math.min(100,s.temp+10);s.note='Heating coil on. Watch the target band.';api.beep(520);spend();}
        else if(name==='cool'){s.temp=Math.max(0,s.temp-10);s.note='Cooling the kettle. Check the serving mark.';api.beep(300);spend();}
        else if(name==='pour'){
          const target=cups[s.cup].target;
          if(Math.abs(s.temp-target)<=2){
            api.addScore(100+s.actions*5);s.poured++;api.beep(760);
            if(s.cup===cups.length-1){api.finish(true,'Three perfect pours. The tea room is ready!');return;}
            load(s.cup+1);s.level=s.cup+1;s.note='Perfect pour! Next kettle: '+cups[s.cup].name+'.';
          }else{
            s.misses++;s.note=s.temp<target?'Too cool. Heat the kettle before pouring.':'Too hot. Cool it before pouring.';
            api.beep(160);spend();if(s.misses>=3)api.finish(false,'Three cups were poured outside their serving temperature.');
          }
        }
      }
      return {
        init(){reset();api.controls([['HEAT +10°','heat',true],['COOL −10°','cool',true],['POUR','pour',true],['RESTART','restart',true]]);},
        action(name){act(name);},
        update(dt){if(s.ended)return;const step=Math.min(.1,Math.max(0,dt||0));s.elapsed+=step;s.t=Math.max(0,75-s.elapsed);if(s.t<=0)api.finish(false,'The tea room closed before all three cups were served.');},
        timeout(){if(!s.ended)api.finish(false,'The tea room closed before all three cups were served.');},
        draw(){
          const cup=cups[s.cup],target=cup.target;
          base('#202033');R(0,0,360,450,'#202033');
          T('POCKET KETTLE KEEPER',180,34,18,'#f4d9a4');
          T('CUP '+(s.cup+1)+' / 3  ·  '+cup.name,180,62,12,'#9fe0d1');
          T('SHIFT '+Math.ceil(s.t)+'s     PERFECT POURS '+s.poured+'/3',180,88,10,'#c4c4d8');
          R(28,112,304,204,'#30354c',16);T('KETTLE TEMPERATURE',180,140,12,'#d9d8e9');
          R(75,165,210,24,'#171d2c',12);R(78,168,204*s.temp/100,18,'#e5a66b',9);
          const marker=78+204*target/100;R(marker-2,158,4,38,'#9fe0d1',2);
          T(s.temp+'°',180,224,34,'#fff0cf');T('SERVE AT '+target+'°  ·  ±2°',180,260,13,'#9fe0d1');
          T('ACTIONS LEFT',180,294,10,'#c4c4d8');
          for(let i=0;i<7;i++)O(126+i*18,335,5,i<s.actions?'#f4d9a4':'#51566d');
          T('MISSED POURS '+s.misses+'/3',180,366,11,'#f2a49a');
          R(24,389,312,39,'#3a3b55',10);T(s.note,180,409,10,'#fff0cf');T('HEAT · COOL · POUR',180,442,10,'#9fe0d1');
        }
      };
    }
  );
})();