/* Pocket Sushi Belt Chef — catch the requested plate as it crosses the serving window. */
(() => {
  'use strict';
  const orders = [
    {guest:'MIRA',name:'SUNSET MAKI',target:'salmon',queue:['egg','tuna','salmon','eel','cucumber']},
    {guest:'REN',name:'GARDEN CRUNCH',target:'avocado',queue:['tuna','salmon','cucumber','avocado','roe']},
    {guest:'SOL',name:'HARBOR CLASSIC',target:'eel',queue:['salmon','eel','tuna','egg','cucumber']}
  ];
  const plates = {
    egg:{label:'TAMAGO',color:'#efc75f'},tuna:{label:'TUNA',color:'#dc7770'},
    salmon:{label:'SALMON',color:'#ef936f'},eel:{label:'EEL',color:'#9a806c'},
    cucumber:{label:'CUCUMBER',color:'#76bd82'},avocado:{label:'AVOCADO',color:'#a4c77b'},
    roe:{label:'ROE',color:'#e88baf'}
  };
  const speed=120,startX=25,endX=340;
  function reset(s) {
    Object.assign(s,{order:0,plateIndex:0,x:startX,errors:0,score:0,elapsed:0,remaining:100,ended:false,note:'Watch the belt. Tap the requested plate in the serving window.'});
  }
  window.PocketOddities.register(
    ['Pocket Sushi Belt Chef','reflex','🍣','Serve the exact sushi plate from a moving conveyor as it passes the counter window.','Read the guest ticket and watch the moving belt. Tap SERVE when the requested plate reaches the highlighted centre window. Wrong plates and missed tickets cost errors. Serve all three guests before time runs out; three errors end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function serve(){
        const s=api.state;if(s.ended)return;
        if(s.x<130||s.x>230){s.note='Wait until a plate reaches the highlighted serving window.';return;}
        const order=orders[s.order],plate=order.queue[s.plateIndex];
        if(plate===order.target){
          api.addScore(20);api.beep(650+s.order*70);s.order++;
          if(s.order===orders.length){finish(true,'Three perfect plates served. The sushi train is delighted!');return;}
          s.plateIndex=0;s.x=startX;s.note='Perfect serve! The next guest is ready.';
        }else{
          s.errors++;api.beep(160);s.note='Wrong plate for this ticket. Let the belt carry it on.';
          if(s.errors>=3)finish(false,'Three wrong plates reached the counter. Service is over.');
        }
      }
      function action(name){if(name==='restart')reset(api.state);else if(name==='serve')serve();}
      return {
        init(){reset(api.state);api.controls([['SERVE PLATE','serve',true],['RESTART','restart']]);},
        action,
        tap(x,y){
          const s=api.state;
          if(s.ended||y<190||y>325||Math.abs(x-s.x)>60)return;
          serve();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          const step=Math.max(0,Number(dt)||0);
          s.elapsed+=step;s.remaining=Math.max(0,100-s.elapsed);
          s.x+=speed*step;
          while(s.x>endX&&!s.ended){
            s.x-=endX-startX;s.plateIndex++;
            if(s.plateIndex>=orders[s.order].queue.length){
              s.errors++;s.plateIndex=0;
              s.note='Ticket missed. The next belt lap is a fresh chance.';
              if(s.errors>=3)finish(false,'Three guest tickets passed without the right plate.');
            }
          }
          if(s.remaining<=0)finish(false,'The dinner rush ended before all three guests were served.');
        },
        timeout(){finish(false,'The dinner rush ended before all three guests were served.');},
        draw(){
          const s=api.state,o=orders[Math.min(s.order,orders.length-1)],kind=o.queue[Math.min(s.plateIndex,o.queue.length-1)],plate=plates[kind];
          base('#172a35');R(0,0,360,450,'#172a35');
          T('SUSHI BELT CHEF',180,27,20,'#f5dfb5');
          T('TICKET '+Math.min(s.order+1,3)+' / 3',88,53,10,'#a9d8cb');
          T('ERRORS '+s.errors+' / 3',270,53,10,s.errors?'#ff9aaa':'#fff');
          R(20,70,320,67,'#28424b',10);
          T(o.guest+'  ·  '+o.name,180,91,13,'#f7e8cc');
          T('REQUEST: '+plates[o.target].label,180,117,12,'#f3c96b');
          T('TAP THE MATCHING PLATE AT THE WINDOW',180,166,9,'#c5d9d2');
          R(24,190,312,135,'#263e45',13);
          R(24,235,312,42,'#405b58',8);
          for(let i=0;i<7;i++)L(36+i*48,240,58+i*48,272,'#617c72',2);
          R(130,198,100,119,'#e8c979',7);
          R(138,205,84,105,'#172a35',5);
          T('SERVE',180,218,9,'#f4d98e');
          O(s.x,255,27,plate.color);
          O(s.x,255,17,'#f8ead0');
          O(s.x,255,9,plate.color);
          T(plate.label,s.x,296,8,'#fff');
          R(20,344,320,47,'#28424b',9);
          T('BELT '+(s.plateIndex+1)+' / '+o.queue.length+'  ·  SCORE '+s.score+'  ·  '+Math.ceil(s.remaining)+'s',180,363,9,'#f5dfb5');
          T(s.note,180,428,8,s.errors?'#ffb5a8':'#a9d8cb');
        }
      };
    }
  );
})();
