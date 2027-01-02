/* Pocket Shoelace Architect — build the requested lacing path, then secure the knot. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Shoelace Architect','puzzle','👟','Route laces through three custom shoe patterns without losing the thread.','Read each shoe order, build its three-step lace path, then tie the correct finish. You have three spoiled attempts.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const orders=[
        {name:'CITY RUNNER',steps:['cross','cross','straight'],finish:'bow',hint:'Flexible crossed forefoot, straight lock at the top.'},
        {name:'TRAIL BOOT',steps:['ladder','ladder','cross'],finish:'double',hint:'Ladder the lower eyelets, then cross for ankle hold.'},
        {name:'DRESS OXFORD',steps:['straight','cross','straight'],finish:'bow',hint:'Neat lower rows, one clean cross, then straight finish.'}
      ];
      const labels={cross:'CROSS',ladder:'LADDER',straight:'STRAIGHT',bow:'BOW',double:'DOUBLE KNOT'};
      const choices=['cross','ladder','straight'];
      function controls(){api.controls([['CROSS','cross'],['LADDER','ladder'],['STRAIGHT','straight'],['BOW','bow'],['DOUBLE KNOT','double'],['UNDO','undo'],['RESTART','restart']]);}
      function reset(){
        const m=api.state;m.round=0;m.step=0;m.path=[];m.finishChoice='';m.misses=0;m.score=0;m.t=110;m.elapsed=0;m.ended=false;m.note='Build the lower, middle and upper lace path.';
        controls();
      }
      return {
        init(){reset();},
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='restart'){reset();return;}
          if(name==='undo'){if(m.step>0){m.path.pop();m.step--;m.note='Last lace move removed.';}return;}
          if(choices.includes(name)){
            if(m.step>=3)return;
            m.path.push(name);m.step++;m.note='Lace move '+m.step+' of 3: '+labels[name]+'.';return;
          }
          if(name==='bow'||name==='double'){
            if(m.step!==3){m.note='Finish all three eyelet rows first.';api.beep(180);return;}
            m.finishChoice=name;
            const order=orders[m.round];
            if(m.path.every((v,i)=>v===order.steps[i])&&name===order.finish){
              m.score+=20;api.addScore(20);m.round++;m.step=0;m.path=[];m.finishChoice='';
              if(m.round===orders.length){api.finish(true,'Three shoes laced cleanly. The workshop is ready!');return;}
              m.note='Perfect fit. Next customer: '+orders[m.round].name+'.';
            }else{
              m.misses++;m.step=0;m.path=[];m.finishChoice='';api.beep(160);
              if(m.misses>=3){api.finish(false,'Three spoiled laces. Reset the pattern and try again.');return;}
              m.note='That pattern does not match. Try the order again.';
            }
          }
        },
        timeout(){const m=api.state;if(!m.ended)api.finish(false,'The fitting queue closed before the last shoe was laced.');},
        draw(){
          const m=api.state,order=orders[Math.min(m.round,orders.length-1)];
          base('#182333');
          T('SHOELACE ARCHITECT',180,40,21,U.yellow);
          T(m.round<3?order.name:'WORKSHOP COMPLETE',180,70,13,U.mint);
          T('ORDER '+Math.min(m.round+1,3)+' / 3   ·   SCORE '+m.score,180,94,11,U.white);
          R(38,116,284,43,'#283c50',10);T(order.hint,180,142,10,U.white);
          R(72,177,216,183,'#d7d0bf',18);
          R(90,190,180,155,'#f1eadb',12);
          const ys=[215,266,317],left=137,right=223;
          ys.forEach((y,i)=>{
            O(left,y,10,'#34445a');O(right,y,10,'#34445a');
            O(left,y,4,'#f1eadb');O(right,y,4,'#f1eadb');
            T(['LOWER','MIDDLE','UPPER'][i],180,y+4,9,'#566477');
            if(i<m.path.length){
              const type=m.path[i],c='#cf4d5a';
              if(type==='cross'){L(left,y-12,right,y+12,c,5);L(right,y-12,left,y+12,c,5);}
              if(type==='ladder'){L(left,y,right,y,c,5);L(left,y-8,left,y+8,c,4);L(right,y-8,right,y+8,c,4);}
              if(type==='straight'){L(left,y,right,y,c,5);}
            }
          });
          R(30,374,300,49,'#26394d',12);
          T('LACE ROWS '+m.step+'/3   ·   SPOILED '+m.misses+'/3',180,394,12,U.white);
          T(m.note,180,441,10,U.muted);
        }
      };
    }
  );
})();
