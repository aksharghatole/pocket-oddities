/* Pocket Climbing Route Setter — build a safe, readable sequence of holds for three climbing problems. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Climbing Route Setter','strategy','🧗','Set three climbable routes by matching hold colours and alternating hand and foot placements.','Read each route card, select its hold colour and body placement, then place the moves in order. Build all four moves and test the route. Three failed tests or the 120-second setting window ends the session.'],
    api => {
      const {base,R,O,S,T}=api.art, U=api.colors;
      const holdNames=['BLUE','GOLD','MINT','CORAL'];
      const holdColors=['#78baff','#ffd36e','#83e2b4','#ff8e83'];
      const holds=[[78,225],[146,225],[214,225],[282,225]];
      const routes=[
        {name:'BEGINNER SLAB',grade:'5.6',moves:[[0,'H'],[2,'F'],[1,'H'],[3,'F']]},
        {name:'SIDEWAYS TRAVERSE',grade:'5.8',moves:[[2,'H'],[0,'F'],[3,'H'],[1,'F']]},
        {name:'OVERHANG FINISH',grade:'5.10a',moves:[[1,'H'],[3,'F'],[0,'H'],[2,'F']]}
      ];
      function clear(m){m.placed=[];m.selectedHold=0;m.selectedLimb='H';}
      function finishRoute(m){
        const target=routes[m.routeIndex].moves;
        const ok=m.placed.length===target.length&&m.placed.every((move,i)=>move[0]===target[i][0]&&move[1]===target[i][1]);
        if(ok){
          api.addScore(20);m.note='Clean route! '+routes[m.routeIndex].name+' is ready.';
          m.routeIndex++;
          if(m.routeIndex===routes.length){api.finish(true,'Three clean routes set. The wall is ready for climbers!');return;}
          clear(m);
        }else{
          m.mistakes++;m.note='That sequence cannot be climbed. Recheck the route card.';
          clear(m);api.beep(170);
          if(m.mistakes>=3){api.finish(false,'Three unsafe route tests. Reset the wall and try again.');}
        }
      }
      return {
        init(){
          const m=api.state;
          m.t=120;m.elapsed=0;m.score=0;m.ended=false;m.routeIndex=0;m.mistakes=0;
          m.selectedHold=0;m.selectedLimb='H';m.placed=[];m.note='Choose a hold and body placement, then place the move.';
          api.controls([
            ['BLUE HOLD','hold-0'],['GOLD HOLD','hold-1'],['MINT HOLD','hold-2'],['CORAL HOLD','hold-3'],
            ['HAND','hand'],['FOOT','foot'],['PLACE MOVE','place',true],['UNDO','undo'],['TEST ROUTE','test',true]
          ]);
        },
        action(name){
          const m=api.state;if(m.ended)return;
          if(name.startsWith('hold-')){const n=Number(name.slice(5));if(n>=0&&n<4)m.selectedHold=n;return;}
          if(name==='hand'||name==='foot'){m.selectedLimb=name==='hand'?'H':'F';return;}
          if(name==='undo'){m.placed.pop();m.note='Last move removed.';return;}
          if(name==='place'){
            if(m.placed.length>=4)return;
            m.placed.push([m.selectedHold,m.selectedLimb]);
            m.note='Move '+m.placed.length+' of 4 placed.';
            return;
          }
          if(name==='test'){
            if(m.placed.length!==4){m.note='Place all four moves before testing the route.';return;}
            finishRoute(m);
          }
        },
        tap(x,y){
          const m=api.state;if(m.ended)return;
          for(let i=0;i<holds.length;i++){
            const [hx,hy]=holds[i];
            if(Math.hypot(x-hx,y-hy)<31){m.selectedHold=i;return;}
          }
        },
        timeout(){const m=api.state;if(!m.ended)api.finish(false,'The route-setting window closed before all three climbs were ready.');},
        draw(){
          const m=api.state,route=routes[Math.min(m.routeIndex,2)];
          base('#172438');
          T('CLIMBING ROUTE SETTER',180,31,20,U.yellow);
          T(route.name+' · '+route.grade,180,58,13,U.mint);
          R(20,76,320,94,'#2a3c51',12);
          T('ROUTE CARD · MOVE SEQUENCE',180,96,11,U.white);
          route.moves.forEach((move,i)=>{
            const x=66+i*76;
            O(x,132,17,holdColors[move[0]]);
            T(move[1],x,136,13,'#172438');
            T(String(i+1),x,158,9,U.white);
          });
          T('SELECT A HOLD',180,193,11,U.muted);
          holds.forEach(([x,y],i)=>{
            O(x,y,28,holdColors[i]);
            if(m.selectedHold===i)S(x,y,33,U.yellow,4);
            T(holdNames[i],x,267,9,U.white);
          });
          R(20,292,320,86,'#263b50',12);
          T('YOUR ROUTE · '+m.placed.length+'/4 MOVES',180,312,12,U.mint);
          m.placed.forEach((move,i)=>{
            const x=75+i*70;
            O(x,348,13,holdColors[move[0]]);
            T(move[1],x,352,10,'#172438');
          });
          T('SELECTED: '+holdNames[m.selectedHold]+' · '+(m.selectedLimb==='H'?'HAND':'FOOT'),180,401,11,U.yellow);
          T('FAILED TESTS '+m.mistakes+'/3',180,422,10,U.white);
          T(m.note,180,443,9,U.muted);
        }
      };
    }
  );
})();
