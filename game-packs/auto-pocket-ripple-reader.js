/* Pocket Ripple Reader — count the rings in each rain pool. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Ripple Reader','puzzle','💧','Read the rain rings and find the pool with the called number.','Each pool has a different number of rings. Count the concentric ripples, then tap the pool that matches the number on the sign. Solve three rain scenes; three wrong guesses end the walk.'],
  api=>{
   const layouts=[[2,4,1],[3,1,5],[4,2,5]],targets=[4,5,2],xs=[76,180,284];
   function scene(){const s=api.state;s.rings=layouts[s.scene].slice();s.target=targets[s.scene];s.note='Count the rings, then tap a pool.';}
   function choose(i){const s=api.state;if(s.ended||i<0||i>2)return;
    if(s.rings[i]===s.target){s.solved++;s.note='That pool had '+s.target+' rings.';api.addScore(20);api.beep(500+s.solved*70);
     if(s.scene===layouts.length-1)api.finish(true,'You read every rain pattern. The walk home is clear.');
     else{s.scene++;scene();}
    }else{s.misses++;s.note='Not that pool. Count each bright ripple.';api.beep(150);if(s.misses>=3)api.finish(false,'The rain blurred the last clue. Try another walk.');}
   }
   return{
    init(){const s=api.state;s.scene=0;s.solved=0;s.misses=0;scene();},
    action(name){const m=/^pool-([0-2])$/.exec(name);if(m)choose(Number(m[1]));},
    tap(x,y){if(y<220||y>355)return;for(let i=0;i<3;i++)if(Math.abs(x-xs[i])<48){choose(i);return;}},
    draw(){
     const s=api.state,a=api.art;a.base('#172a39');a.R(0,0,360,450,'#172a39');
     a.T('RIPPLE READER',180,28,17,'#e6f1e7');
     a.T('SCENE '+(s.scene+1)+' / 3     MISSES '+s.misses+' / 3',180,51,9,'#a9c6d1');
     a.R(28,72,304,102,'#304b5b',12);a.T('FIND THE POOL WITH',180,103,10,'#bed8dc');
     a.T(s.target+' RIPPLES',180,144,19,'#f4d385');
     for(let i=0;i<3;i++){
      const x=xs[i],count=s.rings[i];
      a.O(x,270,48,'#547e82');a.O(x,270,39,'#315964');a.O(x,270,28,'#234c59');
      for(let r=0;r<count;r++){const radius=11+r*6;a.S(x,270,radius,'#9dd4cd',2);a.O(x+radius*.45,270-radius*.6,1.5,'#e5f2d8');}
      a.R(x-25,323,50,25,'#c39d69',6);a.T(['LEFT','MIDDLE','RIGHT'][i],x,340,8,'#263947');
     }
     a.T(s.note,180,388,9,'#d6e5df');
     a.T('Concentric circles are individual ripples',180,418,8,'#9cb6c0');
    }
   };
  }
 );
})();