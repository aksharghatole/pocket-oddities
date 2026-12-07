/* Pocket Ragebait Run — the signs are loud. The gaps are honest. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Ragebait Run','weird','💢',
    'A tiny platform ragebaiter keeps shouting the wrong jump. Read the actual gap and land exactly across it.',
    'Tap SHORT to jump 1 floor tile, MID for 2, or LONG for 3. Count the empty tiles; the sign is always lying. A mismatch costs a fall and leaves the same gap to retry. Clear eight gaps; three falls end the run.'
  ], api => {
    const {base,R,O,L,T}=api.art,C=api.colors;
    const gaps=[1,3,2,1,2,3,1,2];
    const jumps=[
      {id:'short',distance:1,label:'SHORT'},
      {id:'mid',distance:2,label:'MID'},
      {id:'long',distance:3,label:'LONG'}
    ];
    const state=()=>api.state;
    function choose(distance){
      const s=state();
      if(!s||s.ended)return;
      const needed=gaps[s.gap];
      if(distance!==needed){
        s.falls++;s.streak=0;
        s.note=distance<needed
          ?'Too short. The gap did not care about the sign.'
          :'Overshot into the troll’s spring trap. Same gap, new try.';
        api.beep(145);
        if(s.falls>=3)api.finish(false,'Three falls. The sign was bait; the floor was right there.');
        return;
      }
      s.gap++;s.streak++;
      s.note='Clean landing. The sign is getting louder.';
      api.addScore(10+Math.min(10,s.streak*2));
      api.beep(520+s.streak*22);
      if(s.gap===gaps.length)api.finish(true,'Eight gaps cleared. You ignored the bait and kept your shoes.');
    }
    return{
      init(){
        const s=state();s.gap=0;s.falls=0;s.streak=0;
        s.note='Count the missing floor tiles. Ignore the heckling sign.';
        api.controls([['SHORT','short'],['MID','mid'],['LONG','long']]);
      },
      action(name){const move=jumps.find(item=>item.id===name);if(move)choose(move.distance);},
      tap(x,y){
        if(y>=348&&y<=430){
          const index=Math.max(0,Math.min(2,Math.floor((x-24)/104)));
          choose(jumps[index].distance);
        }
      },
      draw(){
        const s=state();if(!s)return;
        base('#171523');
        T('POCKET RAGEBAIT RUN',180,31,18,C.yellow);
        T('GAPS '+s.gap+' / '+gaps.length,96,65,12,C.mint);
        T('FALLS '+s.falls+' / 3',264,65,12,C.pink);
        R(22,90,316,230,'#242236',16);
        const gap=gaps[Math.min(s.gap,gaps.length-1)];
        const floorY=257,gapX=135,tile=26,gapWidth=gap*tile,farX=gapX+gapWidth;
        R(34,floorY,gapX-34,29,'#718b70',7);
        R(farX,floorY,324-farX,29,'#718b70',7);
        for(let x=42;x<gapX-8;x+=22)L(x,floorY+2,x+9,floorY+2,'#c4d2a3',2);
        for(let x=farX+10;x<323;x+=22)L(x,floorY+2,x+9,floorY+2,'#c4d2a3',2);
        for(let i=0;i<gap;i++)R(gapX+i*tile+4,floorY+42,tile-8,5,'#8791aa66',3);
        O(104,225,13,'#f0c27a');
        R(94,237,20,18,'#8fc9b2',5);
        L(100,255,96,267,'#f0c27a',3);L(108,255,114,267,'#f0c27a',3);
        L(farX+17,floorY-28,farX+17,floorY,C.white,2);
        T('⚑',farX+27,floorY-16,15,C.yellow);
        const lie=gap%3+1;
        const lieLabel=jumps.find(item=>item.distance===lie).label;
        R(43,113,274,54,'#3a2b40',10);
        T('THE SIGN SAYS: '+lieLabel+'!',180,137,14,'#ff8d9b');
        T('Count the gap: '+gap+(gap===1?' tile':' tiles'),180,156,10,C.white);
        R(34,290,292,19,'#302d40',7);
        R(34,290,292*s.gap/gaps.length,19,C.mint,7);
        T('RUN '+s.streak+' CLEAN',180,304,9,'#171523');
        T(s.note,180,338,10,C.white);
        T('SHORT 1 TILE     MID 2 TILES     LONG 3 TILES',180,442,9,C.muted);
      }
    };
  });
})();
