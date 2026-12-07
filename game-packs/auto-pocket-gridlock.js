/* Pocket Gridlock — slide the jammed cars until the red courier has a clear lane. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Gridlock','puzzle','🚗',
      'A tiny traffic jam has one rule: cars only move along their own lane. Clear the red courier’s row and send it through the exit.',
      'Tap a car to select it, then use the matching arrow button to slide it as far as it can go. Clear the red car’s row and slide it to the right edge to finish each jam. Solve two jams before the move budget runs out.'
    ],
    api => {
      const {base,R,O,L,T}=api.art;
      const palette=['#f0b85b','#76c9bd','#8e9fe0','#e98c9c','#83b5df','#c39bdd','#c9d876'];
      const layouts=[
        [
          {id:'R',x:0,y:2,len:2,axis:'h',target:true,color:'#f0786e'},
          {id:'A',x:2,y:0,len:3,axis:'v',color:palette[0]},
          {id:'B',x:5,y:0,len:3,axis:'v',color:palette[1]},
          {id:'H',x:2,y:3,len:2,axis:'h',color:palette[2]}
        ],
        [
          {id:'R',x:0,y:2,len:2,axis:'h',target:true,color:'#f0786e'},
          {id:'A',x:2,y:0,len:3,axis:'v',color:palette[0]},
          {id:'B',x:5,y:0,len:3,axis:'v',color:palette[1]},
          {id:'H',x:2,y:3,len:2,axis:'h',color:palette[2]},
          {id:'J',x:4,y:3,len:2,axis:'h',color:palette[3]}
        ]
      ];
      const names={left:'←',right:'→',up:'↑',down:'↓'};
      const state=()=>api.state;
      function loadJam(s,level){
        s.level=level;
        s.moves=0;
        s.par=level===1?4:5;
        s.limit=s.par+2;
        s.selected='R';
        s.cars=layouts[level-1].map(car=>({...car}));
        s.note=level===1?'Select the small blocker, then slide it left.':'Two bumpers share the lower lane. Make room before moving the trucks.';
      }
      function cells(car,x=car.x,y=car.y){
        const out=[];
        for(let i=0;i<car.len;i++)out.push(car.axis==='h'?[x+i,y]:[x,y+i]);
        return out;
      }
      function canPlace(s,car,x,y){
        const occupied=new Set();
        for(const other of s.cars){
          if(other===car)continue;
          for(const [cx,cy] of cells(other))occupied.add(cx+','+cy);
        }
        for(const [cx,cy] of cells(car,x,y)){
          if(cx<0||cx>=6||cy<0||cy>=6||occupied.has(cx+','+cy))return false;
        }
        return true;
      }
      function move(direction){
        const s=state();if(!s||s.ended)return;
        const car=s.cars.find(item=>item.id===s.selected);
        if(!car)return;
        const allowed=car.axis==='h'?['left','right']:['up','down'];
        if(!allowed.includes(direction)){
          s.note='That car only slides along its lane.';
          api.beep(190);return;
        }
        const dx=direction==='left'?-1:direction==='right'?1:0;
        const dy=direction==='up'?-1:direction==='down'?1:0;
        let x=car.x,y=car.y;
        while(canPlace(s,car,x+dx,y+dy)){x+=dx;y+=dy;}
        if(x===car.x&&y===car.y){
          s.note=car.id==='R'&&direction==='right'?'The exit lane is still blocked.':'No room that way.';
          api.beep(165);return;
        }
        car.x=x;car.y=y;s.moves++;
        s.note=car.id==='R'?'The red courier is moving!':'Nice slide. Check whether the red lane is clear.';
        api.addScore(2);api.beep(360+s.moves*28);
        if(car.target&&direction==='right'&&car.x+car.len===6){
          if(s.level===1){
            api.addScore(18);
            loadJam(s,2);
          }else{
            api.addScore(30);
            api.finish(true,'Both traffic jams cleared. The red courier is finally on its way!');
          }
          return;
        }
        if(s.moves>s.limit)api.finish(false,'Too many moves. Reset the jam and plan a cleaner route.');
      }
      return{
        init(){
          const s=state();s.t=95;
          loadJam(s,1);
          api.controls([['LEFT','left',true],['UP','up',true],['DOWN','down',true],['RIGHT','right',true]]);
        },
        action(name){if(Object.hasOwn(names,name))move(name);},
        tap(x,y){
          const s=state();if(!s||s.ended)return;
          const boardX=45,boardY=105,cell=44;
          if(x>=boardX+cell*6&&y>=boardY+2*cell&&y<boardY+3*cell&&s.selected==='R'){
            move('right');return;
          }
          if(x<boardX||x>=boardX+cell*6||y<boardY||y>=boardY+cell*6)return;
          const gx=Math.floor((x-boardX)/cell),gy=Math.floor((y-boardY)/cell);
          const car=s.cars.find(item=>cells(item).some(([cx,cy])=>cx===gx&&cy===gy));
          if(car){
            s.selected=car.id;
            s.note=car.target?'Red courier selected. Slide right when its row is clear.':car.id+' selected. Slide it along its lane.';
            api.beep(440);
          }
        },
        timeout(){if(!state().ended)api.finish(false,'The traffic report ended before the courier could leave.');},
        draw(){
          const s=state();
          base('#131a29');
          T('POCKET GRIDLOCK',180,27,21,'#ffe08b');
          T('JAM '+s.level+' / 2',88,58,11,'#8fe5d2');
          T('MOVES '+s.moves+' / '+s.limit,270,58,11,'#f5a5b0');
          const bx=45,by=105,cell=44;
          R(bx-5,by-5,cell*6+10,cell*6+10,'#25334a',13);
          R(bx,by,cell*6,cell*6,'#182338',8);
          for(let i=0;i<=6;i++){
            L(bx+i*cell,by,bx+i*cell,by+6*cell,'#526078',1);
            L(bx,by+i*cell,bx+6*cell,by+i*cell,'#526078',1);
          }
          for(const car of s.cars){
            const cx=bx+car.x*cell,cy=by+car.y*cell;
            const w=(car.axis==='h'?car.len:1)*cell,h=(car.axis==='v'?car.len:1)*cell;
            if(car.id===s.selected)R(cx+1,cy+1,w-2,h-2,'#fff0a8',8);
            R(cx+3,cy+3,w-6,h-6,car.color,8);
            if(car.axis==='h'){
              R(cx+9,cy+9,w-18,h-18,'#29364b',7);
              R(cx+13,cy+12,Math.max(8,w-34),h-24,car.target?'#ffc1a8':'#b9d5e7',5);
              O(cx+12,cy+h-2,4,'#172033');O(cx+w-12,cy+h-2,4,'#172033');
            }else{
              R(cx+9,cy+9,w-18,h-18,'#29364b',7);
              R(cx+12,cy+13,w-24,Math.max(8,h-34),car.target?'#ffc1a8':'#b9d5e7',5);
              O(cx+2,cy+12,4,'#172033');O(cx+w-2,cy+h-12,4,'#172033');
            }
            T(car.id,cx+w/2,cy+h/2+5,13,'#152033');
          }
          const exitY=by+2.5*cell;
          T('EXIT →',331,exitY+4,10,'#ffe08b');
          T(s.selected==='R'?'RED CAR SELECTED':'SELECT A CAR',180,390,11,'#f0d998');
          R(29,401,302,17,'#344159',7);
          R(29,401,302*Math.min(1,s.moves/s.par),17,'#8fe5d2',7);
          T(s.note,180,434,10,'#e5e9ef');
          T('TAP A CAR · SLIDE WITH THE ARROWS',180,449,9,'#aab5c8');
        }
      };
    }
  );
})();