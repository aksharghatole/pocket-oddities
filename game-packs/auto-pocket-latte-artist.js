/* Pocket Latte Artist — tune the pour to create three signature latte-art patterns. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Latte Artist','strategy','☕','Dial in pitcher tilt, pour height and flow to create three signature latte-art designs.','Read the cup order, adjust tilt and height, choose steady or pulse flow, then tap POUR. Make all three designs for a perfect 60 points. Three spoiled pours or the timer ending the shift ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const orders=[
        {name:'HEART',tilt:2,height:1,flow:'steady',hint:'Low tilt · Close pour · Steady flow'},
        {name:'TULIP',tilt:3,height:2,flow:'pulse',hint:'High tilt · Mid pour · Pulse flow'},
        {name:'ROSETTA',tilt:1,height:3,flow:'steady',hint:'Gentle tilt · High pour · Steady flow'}
      ];
      const tiltName=['','GENTLE','LOW','HIGH'];
      const heightName=['','CLOSE','MID','HIGH'];
      function controls(){
        const m=api.state;
        api.controls([
          ['TILT −','tilt-down'],['TILT +','tilt-up'],
          ['HEIGHT −','height-down'],['HEIGHT +','height-up'],
          [m.flow==='steady'?'FLOW: STEADY':'FLOW: PULSE','flow'],
          ['POUR','pour',true]
        ]);
      }
      function pour(){
        const m=api.state,order=orders[m.cup];
        if(m.tilt!==order.tilt||m.height!==order.height||m.flow!==order.flow){
          m.misses++;m.note='The foam broke. Recheck the pour card.';
          api.beep(170);
          if(m.misses>=3)api.finish(false,'Three pours missed their pattern. Reset the espresso station.');
          return;
        }
        m.completed[m.cup]=true;api.addScore(20);
        m.cup++;
        if(m.cup===orders.length){api.finish(true,'Three signature pours served. Your latte art is gallery-ready!');return;}
        m.tilt=2;m.height=2;m.flow='steady';
        m.note='Beautiful foam! Next order is ready.';
        controls();
      }
      return {
        init(){
          const m=api.state;
          m.t=110;m.level=1;m.cup=0;m.tilt=2;m.height=2;m.flow='steady';
          m.misses=0;m.completed=[false,false,false];m.note='Tune the pitcher to match the order card.';
          controls();
        },
        action(name){
          const m=api.state;
          if(m.ended||m.cup>=orders.length)return;
          if(name==='tilt-down')m.tilt=Math.max(1,m.tilt-1);
          else if(name==='tilt-up')m.tilt=Math.min(3,m.tilt+1);
          else if(name==='height-down')m.height=Math.max(1,m.height-1);
          else if(name==='height-up')m.height=Math.min(3,m.height+1);
          else if(name==='flow')m.flow=m.flow==='steady'?'pulse':'steady';
          else if(name==='pour'){pour();return;}
          else return;
          controls();
        },
        timeout(){if(!api.state.ended)api.finish(false,'The café closed before the final pour.');},
        draw(){
          const m=api.state,order=orders[m.cup]||orders[2];
          base('#302333');
          T('POCKET LATTE ARTIST',180,34,20,U.white);
          T('ORDER '+Math.min(3,m.cup+1)+'/3  ·  '+order.name,180,62,12,U.yellow);
          R(24,86,312,91,'#4a3546',12);
          T('POUR CARD',180,103,11,U.mint);
          T(order.hint,180,132,12,U.white);
          T('MATCH THE TECHNIQUE, THEN POUR',180,157,9,U.muted);
          R(24,192,312,157,'#4a3546',14);
          // Cup and crema preview respond to the current technique.
          R(83,225,194,105,'#eee1d0',12);
          R(94,236,172,84,'#b87552',8);
          O(180,278,30,'#f4dfc2');
          if(m.flow==='steady'){
            O(180,278,17,'#b87552');O(180,278,9,'#f4dfc2');
          }else{
            O(170,278,12,'#b87552');O(190,278,12,'#b87552');
            O(180,278,7,'#f4dfc2');
          }
          R(264,255,42,58,'#eee1d0',10);
          R(271,263,29,42,'#b87552',7);
          T('TILT '+tiltName[m.tilt],180,370,12,U.white);
          T('HEIGHT '+heightName[m.height]+'  ·  '+m.flow.toUpperCase(),180,394,11,U.mint);
          T('SPOILED '+m.misses+'/3  ·  SCORE '+m.score,180,418,11,U.yellow);
          T(m.note,180,444,10,U.muted);
        }
      };
    }
  );
})();
