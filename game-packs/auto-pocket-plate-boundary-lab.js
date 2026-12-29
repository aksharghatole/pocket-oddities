/* Pocket Plate Boundary Lab — read relative plate motion and identify tectonic boundaries. */
(() => {
  'use strict';
  const rounds = [
    { name:'HIMALAYAN COLLISION', kind:'CONVERGENT', clue:'Two plates push toward one another. Crust is compressed and uplifted.', left:[1,0], right:[-1,0] },
    { name:'MID-OCEAN RIDGE', kind:'DIVERGENT', clue:'Two plates move apart. Magma can rise and create new crust.', left:[-1,0], right:[1,0] },
    { name:'SAN ANDREAS MOTION', kind:'TRANSFORM', clue:'Two plates slide sideways past one another along their shared edge.', left:[0,1], right:[0,-1] }
  ];
  window.PocketOddities.register(
    ['Pocket Plate Boundary Lab','puzzle','🌍','Read the motion of two tectonic plates and identify their boundary.','Study the arrows on each plate. Choose CONVERGENT when plates move together, DIVERGENT when they move apart, or TRANSFORM when they slide sideways past one another. Complete all three field cases. Three incorrect classifications end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const colors=api.colors;
      function reset(){
        const s=api.state;
        s.score=0;s.round=0;s.errors=0;s.elapsed=0;s.ended=false;s.t=105;
        s.note='Read both motion arrows, then classify the boundary.';
        s.feedback='';s.complete=false;
      }
      function classify(kind){
        const s=api.state;
        if(s.ended||s.complete)return;
        const item=rounds[s.round];
        if(kind===item.kind){
          api.addScore(20);
          s.feedback='CORRECT · '+item.kind;
          s.round++;
          if(s.round===rounds.length){
            s.complete=true;
            api.finish(true,'All three plate boundaries identified. Field survey complete!');
            return;
          }
          s.note='Good reading. Move to the next field case.';
        }else{
          s.errors++;
          s.feedback='NOT QUITE · '+kind;
          s.note='Compare the direction of motion on both sides of the boundary.';
          api.beep(170);
          if(s.errors>=3){
            api.finish(false,'Three boundary classifications were incorrect. Review the arrows and try again.');
            return;
          }
        }
      }
      return {
        init(){
          reset();
          api.controls([
            ['CONVERGENT','convergent'],
            ['DIVERGENT','divergent'],
            ['TRANSFORM','transform'],
            ['RESTART','restart']
          ]);
        },
        action(name){
          if(name==='restart'){reset();return;}
          if(name==='convergent'||name==='divergent'||name==='transform')classify(name.toUpperCase());
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,105-s.elapsed);
          if(s.t<=0)api.finish(false,'The field survey timed out. Try reading the plate arrows more carefully.');
        },
        draw(){
          const s=api.state,item=rounds[Math.min(s.round,rounds.length-1)];
          base('#101d32');
          T('PLATE BOUNDARY LAB',180,39,21,colors.yellow);
          T('FIELD CASE '+Math.min(s.round+1,3)+' / 3',180,68,13,colors.mint);
          T(item.name,180,95,13,colors.white);
          R(24,119,312,173,'#1d3049',15);
          R(42,151,139,100,'#426b87',12);
          R(179,151,139,100,'#8b6552',12);
          T('PLATE A',90,170,12,'#eaf6ff');
          T('PLATE B',270,170,12,'#fff0e6');
          L(180,137,180,275,'#f7d77b',3);
          T('BOUNDARY',180,288,10,colors.yellow);
          const drawArrow=(cx,cy,dx,dy,color)=>{
            const x2=cx+dx*48,y2=cy+dy*48;
            L(cx-dx*24,cy-dy*24,x2,y2,color,6);
            const px=-dy,py=dx;
            L(x2,y2,x2-dx*15+px*9,y2-dy*15+py*9,color,5);
            L(x2,y2,x2-dx*15-px*9,y2-dy*15-py*9,color,5);
          };
          drawArrow(90,218,item.left[0],item.left[1],'#ffe18a');
          drawArrow(270,218,item.right[0],item.right[1],'#9df0cf');
          R(25,315,310,79,'#263c54',12);
          T('FIELD NOTE',180,334,11,colors.yellow);
          T(item.clue,180,357,12,colors.white);
          T('MISREADINGS: '+s.errors+' / 3',180,413,12,s.errors?colors.pink:colors.muted);
          T(s.feedback||s.note,180,438,10,s.feedback.startsWith('CORRECT')?colors.mint:colors.white);
        }
      };
    }
  );
})();
