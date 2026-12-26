/* Drag the caliper jaw to measure odd little harbor finds. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Caliper Calibration','reflex','📏','Measure six curious harbor finds by sliding a digital caliper jaw to each exact edge.','Drag the blue jaw along the ruler, then tap MEASURE. Each reading must land within five millimeters; three bad readings end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const left=70,right=290,trackY=292;
      function newObject(m){
        m.target=api.helpers.irnd(55,205);
        m.targetX=left+m.target;
        m.handle=left+100;
        m.dragging=false;
        m.note='Drag the blue jaw to the far edge.';
      }
      function finish(m,won){
        m.done=true;
        api.finish(won,won?'Six clean measurements. Caliper certified.':'Three readings out of tolerance. Check the zero point and try again.');
      }
      function measure(m){
        if(m.done)return;
        const error=Math.abs(m.handle-m.targetX);
        if(error<=5){
          m.correct++;
          m.note='Within tolerance · '+Math.round(error)+' mm error';
          api.addScore(1);api.beep(520);
          if(m.correct>=6){finish(m,true);return;}
          newObject(m);
        }else{
          m.misses++;
          m.note='Outside tolerance · '+Math.round(error)+' mm off';
          api.beep(150);
          if(m.misses>=3)finish(m,false);
        }
      }
      return{
        init(){
          const m=api.state;
          m.correct=0;m.misses=0;m.done=false;m.dragging=false;
          newObject(m);
          api.controls([]);
        },
        down(x,y){
          const m=api.state;
          if(m.done)return;
          if(y>trackY-30&&y<trackY+35&&Math.abs(x-m.handle)<30)m.dragging=true;
        },
        move(x){
          const m=api.state;
          if(m.dragging)m.handle=api.helpers.clamp(x,left,right);
        },
        up(){api.state.dragging=false;},
        tap(x,y){
          const m=api.state;
          if(x>=82&&x<=278&&y>=382&&y<=432)measure(m);
        },
        draw(){
          const m=api.state;
          base('#17232b');R(0,0,360,450,'#17232b');
          T('POCKET CALIPER CALIBRATION',180,36,16,'#f1d79b');
          T('MEASURED '+m.correct+' / 6',102,72,12,'#a9e3d4');
          T('MISREADS '+m.misses+' / 3',264,72,11,'#ff9c8b');
          R(34,105,292,146,'#253944',14);
          T('HARBOR FIND · '+(m.correct+1),180,131,12,'#bdd8d4');
          R(left,164,m.target,58,'#d49d61',8);
          R(left,164,10,58,'#ffdda0',4);
          R(m.targetX-2,157,4,72,'#ffe7ad',2);
          T('OBJECT EDGE',m.targetX,242,9,'#d4be9b');
          T('SLIDE TO THE EDGE',180,270,10,'#b7d5d4');
          R(left,trackY,right-left,6,'#a9c3c5',3);
          for(let i=0;i<=11;i++){
            const x=left+i*20;
            L(x,trackY-4,x,trackY+(i%5===0?14:8),'#d8e1d6',i%5===0?2:1);
            if(i%5===0)T(String(i*20),x,trackY+28,8,'#9ab5b8');
          }
          R(m.handle-8,trackY-22,16,52,'#5ed1c5',5);
          L(m.handle,trackY-18,m.handle,trackY+30,'#d9fff0',2);
          O(m.handle,trackY-22,7,'#d6fff1');
          T('0',left,trackY+43,8,'#88a9ae');T('220 mm',right,trackY+43,8,'#88a9ae');
          R(82,385,196,42,'#317e79',12);
          T('MEASURE',180,412,13,'#f2fff2');
          T(m.note,180,448,10,m.misses?'#ffb19c':'#dce8dd');
          if(m.done){
            R(36,158,288,116,'#101920',14);
            T(m.correct>=6?'CALIPER CERTIFIED':'SHIFT ENDED',180,202,19,m.correct>=6?'#b7f0db':'#ffad99');
            T(m.correct+' accurate · '+m.misses+' misreads',180,238,13,'#e8e0d3');
            T('Workshop log complete',180,260,10,'#9eb9bb');
          }
        }
      };
    }
  );
})();