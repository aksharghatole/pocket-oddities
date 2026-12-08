/* Pocket Track Detective — read a trail and find the animal that left it. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Track Detective','puzzle','🐾','Follow a tiny trail: identify the animal from the shape and rhythm of its tracks.','Study the trail card: paw, split hoof, or three-toed bird. Tap the matching animal sign below. Clear three trails; three wrong guesses end the investigation.'],
  api=>{
   const scenes=[
    {kind:0,animals:[1,0,2]},
    {kind:2,animals:[2,0,1]},
    {kind:1,animals:[0,2,1]}
   ],xs=[78,180,282],names=['FOX','DEER','HERON'];
   function next(){const s=api.state;s.kind=scenes[s.scene].kind;s.animals=scenes[s.scene].animals.slice();s.note='Follow the track shape to its maker.';}
   function choose(i){const s=api.state;if(s.ended||i<0||i>2)return;
    if(s.animals[i]===s.kind){s.solved++;s.note='Trail identified. Keep following it.';api.addScore(18);api.beep(510+s.solved*70);
     if(s.scene===2)api.finish(true,'Three trails solved. The forest is full of stories.');
     else{s.scene++;next();}
    }else{s.misses++;s.note='That sign does not match the footprints.';api.beep(140);if(s.misses>=3)api.finish(false,'The trail vanished in the undergrowth.');}
   }
   return{
    init(){const s=api.state;s.scene=0;s.solved=0;s.misses=0;next();},
    action(name){const m=/^animal-([0-2])$/.exec(name);if(m)choose(Number(m[1]));},
    tap(x,y){if(y<224||y>352)return;for(let i=0;i<3;i++)if(Math.abs(x-xs[i])<44){choose(i);return;}},
    draw(){
     const s=api.state,a=api.art;a.base('#25362e');a.R(0,0,360,450,'#25362e');
     a.T('TRACK DETECTIVE',180,28,17,'#edf0d9');
     a.T('TRAIL '+(s.scene+1)+' / 3     MISSES '+s.misses+' / 3',180,51,9,'#b8c8b4');
     a.R(24,70,312,133,'#3e5544',12);a.T('FIELD NOTE',180,90,8,'#c1d2b6');
     for(let k=0;k<4;k++){const x=81+k*66;footprint(a,s.kind,x,143,1.15);a.O(x,179,2,'#d8d8b8');}
     a.T('MATCH THE TRACK TO ITS MAKER',180,222,8,'#becdb9');
     for(let i=0;i<3;i++){
      const x=xs[i],animal=s.animals[i];a.O(x,275,27,['#bd8365','#c4a66c','#8da8a1'][animal]);
      if(animal===0){a.O(x-7,270,4,'#f0e6cd');a.O(x+7,270,4,'#f0e6cd');a.O(x,278,4,'#f0e6cd');a.O(x,286,4,'#f0e6cd');}
      if(animal===1){a.L(x-9,275,x,285,'#f0e6cd',3);a.L(x+9,275,x,285,'#f0e6cd',3);}
      if(animal===2){for(let j=-1;j<=1;j++)a.L(x,281,x+j*9,268,'#f0e6cd',3);a.L(x,281,x,291,'#f0e6cd',2);}
      a.R(x-35,311,70,29,'#53614b',6);a.T(names[animal],x,330,8,'#f3eed7');
     }
     a.T(s.note,180,382,9,'#d7dfd2');
     a.T('Paw pads • split hoof • three toes',180,416,8,'#9fb09e');
    }
   };
   function footprint(a,kind,x,y,scale){
    const c='#e7e3c9';
    if(kind===0){a.O(x,y,5*scale,c);a.O(x-6*scale,y-6*scale,2.6*scale,c);a.O(x,y-8*scale,2.6*scale,c);a.O(x+6*scale,y-6*scale,2.6*scale,c);}
    else if(kind===1){a.L(x-4*scale,y-8*scale,x,y+8*scale,c,3*scale);a.L(x+4*scale,y-8*scale,x,y+8*scale,c,3*scale);}
    else{for(let j=-1;j<=1;j++)a.L(x,y+4*scale,x+j*7*scale,y-7*scale,c,2*scale);a.O(x,y+7*scale,2*scale,c);}
   }
  }
 );
})();