/* Pocket Kite Tamer — steer one hand-tied kite through changing crosswinds. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kite Tamer','reflex','🪁','Guide a handmade kite through six shifting wind hoops.','Each hoop shows its lane and the wind arrow. Tap PULL LEFT, LET IT FLY, or PULL RIGHT to keep the kite in the hoop. Three missed hoops end the flight.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const goals=[2,1,2,1,0,2], winds=[1,-1,1,0,-1,1];
      const labels=['LEFT','CENTER','RIGHT'];
      const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
      function init(){
        const m=api.state;
        m.lane=1;m.gate=0;m.misses=0;m.note='Read the hoop and the crosswind.';
        m.flightDone=false;
        api.controls([['PULL LEFT','left'],['LET IT FLY','hold',true],['PULL RIGHT','right']]);
      }
      function action(name){
        const m=api.state;if(m.flightDone)return;
        const pull={left:-1,hold:0,right:1}[name];if(pull===undefined)return;
        m.lane=clamp(m.lane+pull+winds[m.gate],0,2);
        if(m.lane===goals[m.gate]){
          api.addScore();m.note='Clean through the hoop!';
          m.gate++;
          if(m.gate===goals.length){m.flightDone=true;api.finish(true,'Six hoops, one very happy kite.');}
        }else{
          m.misses++;m.note='A gust knocked you wide. Find the next hoop.';
          m.gate++;
          if(m.misses>=3){m.flightDone=true;api.finish(false,'The kite drifted out of sight. Try reading the gusts again.');}
          else if(m.gate===goals.length){m.flightDone=true;api.finish(false,'The last hoop passed. A steadier flight will earn six points.');}
        }
      }
      return {
        init,action,
        tap(x,y){if(y<355||y>445)return;action(x<135?'left':x>225?'right':'hold');},
        draw(){
          const m=api.state,i=Math.min(m.gate,goals.length-1),wind=winds[i],goal=goals[i];
          base('#122036');
          T('POCKET KITE TAMER',180,38,20,'#fff0cc');
          T('HOOP '+(m.gate+1)+' / 06',180,66,11,'#a8c7e4');
          R(42,92,276,222,'#192b43',20);
          // Three lanes and a drifting hoop; the bright kite moves only after a pull.
          for(let lane=0;lane<3;lane++){
            const x=92+88*lane;
            L(x,126,x,274,'#40546b',2);
            S(x,187,31,lane===goal?'#f6d477':'#61748a',lane===goal?5:2);
            if(lane===goal)O(x,187,5,'#f6d477');
          }
          const kiteX=92+88*m.lane, kiteY=246;
          L(kiteX,kiteY,kiteX+13,kiteY+32,'#f7d69b',2);
          O(kiteX,kiteY,14,'#ed9bb5');
          L(kiteX-10,kiteY,kiteX+10,kiteY,'#fff0cc',2);
          T(wind<0?'WIND ←':wind>0?'WIND →':'WIND CALM',180,298,12,'#b9d5ef');
          T('HOOP: '+labels[goal]+'   ·   KITE: '+labels[m.lane],180,333,11,'#d8e0e7');
          const names=['PULL LEFT','LET IT FLY','PULL RIGHT'];
          [83,180,277].forEach((x,k)=>{R(x-47,365,94,54,k===1?'#546c8b':'#2d435d',13);T(names[k],x,392,10,'#fff0cc');});
          T(m.note+'  ·  MISSES '+m.misses+'/3',180,431,10,'#c6d4e3');
        }
      };
    }
  );
})();
