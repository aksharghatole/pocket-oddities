/* Pocket Catwalk Crossing — slip a three-lane street one careful row at a time. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Catwalk Crossing','reflex','🐈',
    'Guide a street cat across eight rows of bicycles and delivery carts.',
    'Tap Lane left, Stay, or Lane right to move at most one lane per row. Avoid the cart in that row; three collisions end the crossing.'
  ],api=>{
    const {base,R,O,T,L}=api.art;
    const hazards=[1,2,0,1,2,0,1,0];
    const centers=[90,180,270];
    const labels=['LEFT','CENTER','RIGHT'];
    const controls=[['Lane left','left',true],['Stay','stay',true],['Lane right','right',true]];
    return {
      init(){
        const s=api.state;s.row=0;s.lane=1;s.hits=0;
        s.note='Watch the cart, then pick a neighboring lane.';
        s.t=90;api.controls(controls);
      },
      action(name){
        const s=api.state;if(s.ended||s.row>=hazards.length)return;
        let lane=s.lane;
        if(name==='left')lane=Math.max(0,lane-1);
        else if(name==='right')lane=Math.min(2,lane+1);
        else if(name!=='stay')return;
        s.lane=lane;
        if(lane===hazards[s.row]){
          s.hits++;s.note='Clipped by a cart. Keep moving; '+(3-s.hits)+' bumps left.';
          api.beep(155);
          if(s.hits>=3){api.finish(false,'Three bumps. The cat retreats to the curb.');return;}
        }else{
          s.note='Clear! Row '+(s.row+1)+' crossed.';
          api.addScore(10);api.beep(410+s.row*25);
        }
        s.row++;
        if(s.row===hazards.length)api.finish(true,'Eight rows crossed. The cat claims the sunny sidewalk!');
      },
      draw(){
        const s=api.state;
        const row=Math.min(s.row,hazards.length-1);
        base('#14232a');
        R(0,83,360,286,'#31373d',8);
        for(let x of [135,225])L(x,93,x,358,'#c2bca6',2);
        for(let y=123;y<356;y+=58)L(30,y,330,y,'#4b5257',1);
        R(0,75,360,9,'#759c71',4);R(0,363,360,87,'#315a43');
        T('POCKET CATWALK',180,34,19,'#f7e9c7');
        T('ROW '+Math.min(s.row+1,8)+' / 8',180,62,12,'#a6e5c3');
        T('BUMPS '+s.hits+' / 3',180,397,13,'#ffc39f');
        T(s.note,180,426,10,'#e3e4d7');
        T('MOVE ONE LANE PER ROW',180,447,9,'#a8c7b0');

        const carLane=hazards[row],carY=110+(row%4)*5;
        R(centers[carLane]-27,carY,54,33,'#e2795f',8);
        R(centers[carLane]-17,carY+6,13,9,'#e9d8aa',3);
        R(centers[carLane]+4,carY+6,13,9,'#e9d8aa',3);
        O(centers[carLane]-16,carY+34,5,'#171d20');
        O(centers[carLane]+16,carY+34,5,'#171d20');
        T('CART',centers[carLane],carY+22,8,'#fff0d5');

        const catX=centers[s.lane],catY=311-Math.min(s.row,7)*27;
        O(catX,catY,13,'#ffc981');
        O(catX-4,catY-3,2,'#22252a');O(catX+4,catY-3,2,'#22252a');
        L(catX-8,catY-11,catX-12,catY-20,'#ffc981',4);
        L(catX+8,catY-11,catX+12,catY-20,'#ffc981',4);
        T(labels[s.lane],catX,catY+27,9,'#e6dfca');
      }
    };
  });
})();
