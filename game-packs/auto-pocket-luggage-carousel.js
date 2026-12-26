/* Pocket Luggage Carousel — rotate the carousel to align each tagged case with its collection gate. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Luggage Carousel','strategy','🧳','Route a stream of tagged suitcases through a rotating four-bay carousel without sending them to the wrong collection gate.','Read the destination tag on each incoming case. Rotate the carousel LEFT or RIGHT until that destination sits at the bottom collection gate, then tap RELEASE. Eight cases make a shift; three misroutes or an empty clock ends it.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const bays=[
        {name:'CITY',color:'#75c9e8',mark:'C'},
        {name:'COAST',color:'#f3c36d',mark:'S'},
        {name:'HILLS',color:'#9ed59a',mark:'H'},
        {name:'ISLAND',color:'#d5a6e8',mark:'I'}
      ];
      const bags=[0,2,1,3,0,3,2,1];
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const gateIndex=s=>(2-s.rotation+4)%4;
      function reset(s){
        s.rotation=0;s.bag=0;s.misroutes=0;s.timer=100;s.elapsed=0;
        s.note='Rotate the matching bay to the bottom gate.';s.ended=false;s.score=0;
      }
      function act(s,name){
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name==='left'){s.rotation=(s.rotation+3)%4;s.note='Carousel turned left.';return;}
        if(name==='right'){s.rotation=(s.rotation+1)%4;s.note='Carousel turned right.';return;}
        if(name!=='release')return;
        if(gateIndex(s)===bags[s.bag]){
          api.addScore(60);api.beep(660+s.bag*25);
          s.note=bays[bags[s.bag]].name+' case collected safely.';
        }else{
          s.misroutes++;api.beep(150);
          s.note='Wrong bay! Case sent to the lost-luggage desk.';
        }
        s.bag++;
        if(s.misroutes>=3){api.finish(false,'Three suitcases went to the wrong collection bay.');return;}
        if(s.bag>=bags.length){api.finish(true,'All eight suitcases reached the correct collection bays.');return;}
      }
      return {
        init(){
          reset(api.state);
          api.controls([['TURN LEFT','left',true],['TURN RIGHT','right',true],['RELEASE CASE','release',true],['RESTART','restart']]);
        },
        action(name){act(api.state,name);},
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.timer=Math.max(0,100-s.elapsed);
          if(s.timer<=0)api.finish(false,'The carousel shift ended with bags still waiting.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The carousel shift ended with bags still waiting.');},
        draw(){
          const s=api.state,target=bays[bags[Math.min(s.bag,bags.length-1)]],gate=gateIndex(s);
          base('#172733');
          T('LUGGAGE CAROUSEL',180,34,21,'#f4dfad');
          T('CASE '+Math.min(s.bag+1,bags.length)+' / '+bags.length,90,62,12,'#b6d8d5');
          T('MISROUTES '+s.misroutes+' / 3',267,62,12,s.misroutes?'#ff9f8e':'#b6d8d5');
          R(30,83,300,265,'#203b48',18);
          T('INCOMING TAG',180,108,11,'#b6d8d5');
          R(104,119,152,39,target.color,10);
          T(target.name,180,145,16,'#172733');
          const positions=[[180,207],[264,270],[180,322],[96,270]];
          positions.forEach(([x,y],i)=>{
            const bay=bays[(i-s.rotation+4)%4],active=i===2;
            O(x,y,35,active?'#f7e5b5':'#345766');
            O(x,y,29,bay.color);
            T(bay.mark,x,y+8,22,'#172733');
            T(bay.name,x,y+51,9,'#e8eee4');
          });
          O(180,270,20,'#203b48');
          O(180,270,7,'#f4dfad');
          R(131,371,98,37,'#f4dfad',9);
          T('COLLECTION GATE',180,394,10,'#172733');
          T('TIME '+Math.ceil(s.timer)+'s',90,430,12,'#f4dfad');
          T('SCORE '+s.score,270,430,12,'#f4dfad');
          T(s.note,180,448,9,'#b6d8d5');
        }
      };
    }
  );
})();