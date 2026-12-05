/* Pocket Microfiche Mystery — spot the single altered frame in a tiny archive. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Microfiche Mystery','puzzle','🔎','Inspect four tiny film frames and find the one that does not belong.','Three frames share the same mark; one has been altered. Tap its quadrant: NORTHWEST, NORTHEAST, SOUTHWEST, or SOUTHEAST. Solve five reels; three wrong calls end the shift.'],
  api=>{
   const {base,R,O,L,T}=api.art;
   const reels=[
    {odd:2,common:'✦',strange:'✧',title:'STAR MAP'},
    {odd:1,common:'◒',strange:'◐',title:'MOON STUDY'},
    {odd:3,common:'⌁',strange:'⌇',title:'RIVER RECORD'},
    {odd:0,common:'△',strange:'▽',title:'MOUNTAIN PLATE'},
    {odd:2,common:'☂',strange:'☔',title:'RAIN CATALOG'}
   ];
   const zones=['NORTHWEST','NORTHEAST','SOUTHWEST','SOUTHEAST'];
   function init(){
    const m=api.state;m.reel=0;m.misses=0;m.phase='scan';m.note='Three frames match. Find the altered one.';
    api.controls(zones.map((z,i)=>[z,['nw','ne','sw','se'][i],i===0]));
   }
   function action(name){
    const m=api.state;if(m.phase!=='scan')return;
    const choice={nw:0,ne:1,sw:2,se:3,NORTHWEST:0,NORTHEAST:1,SOUTHWEST:2,SOUTHEAST:3}[name];if(choice===undefined)return;
    if(choice===reels[m.reel].odd){
      api.addScore();m.reel++;m.note='Good eye. Next reel.';
      if(m.reel===reels.length){m.phase='done';api.finish(true,'The archive’s false frames are all exposed.');}
    }else{
      m.misses++;m.note='That frame matches the others.';
      if(m.misses>=3){m.phase='done';api.finish(false,'The altered frames slipped past you. Try another inspection.');}
    }
   }
   return {
    init,action,
    tap(x,y){if(y<350||y>445)return;action(x<180?(y<398?'nw':'sw'):(y<398?'ne':'se'));},
    draw(){
     const m=api.state,r=reels[Math.min(m.reel,reels.length-1)];
     base('#202630');T('POCKET MICROFICHE MYSTERY',180,34,18,'#f4e8ca');
     T('REEL '+Math.min(m.reel+1,5)+' / 5     FALSE FRAMES '+m.misses+'/3',180,61,10,'#b4c5ca');
     T(r.title,180,88,13,'#e4c477');
     const boxes=[[68,112],[212,112],[68,238],[212,238]];
     boxes.forEach(([x,y],i)=>{
       R(x,y,130,112,'#34424a',12);
       R(x+9,y+9,112,94,'#1a2025',8);
       T(i===r.odd?r.strange:r.common,x+65,y+66,36,i===r.odd?'#ef9c79':'#e3d69e');
       T('FRAME 0'+(i+1),x+65,y+100,8,'#92a7ad');
     });
     T('FIND THE FRAME THAT CHANGED',180,368,10,'#c9d8d8');
     const spots=[['NW',72,397],['NE',288,397],['SW',72,426],['SE',288,426]];
     spots.forEach(([s,x,y])=>{O(x,y,12,'#536873');T(s,x,y+4,9,'#fff0d2');});
     T(m.note,180,447,9,'#bbcacc');
    }
   };
  }
 );
})();