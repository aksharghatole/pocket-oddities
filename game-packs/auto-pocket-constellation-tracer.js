/* Pocket Constellation Tracer — trace star routes without lifting your finger. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Constellation Tracer','puzzle','✨','Connect each constellation in its exact star order without breaking the night-sky line.','Tap the highlighted star, then follow the glow as it moves. Complete three constellations. Complete three constellations. Wrong stars count as mistakes; three mistakes end the observation.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const boards=[
        {stars:[[70,150],[180,105],[286,150],[235,260],[112,280]],route:[0,2,1,4,3]},
        {stars:[[62,130],[160,90],[285,125],[300,275],[180,335],[72,280]],route:[0,1,3,4,5,2]},
        {stars:[[65,110],[180,80],[295,115],[310,235],[240,340],[120,340],[48,235]],route:[0,2,3,4,5,6,1]}
      ];
      let s;
      function begin(){s.path=[];s.errors=0;s.note='Tap the first star to begin.';}
      function restart(){s.round=0;s.totalErrors=0;s.score=0;s.elapsed=0;s.ended=false;begin();}
      function hit(x,y){const b=boards[s.round];let best=-1,d=26;for(let i=0;i<b.stars.length;i++){const p=b.stars[i],n=Math.hypot(x-p[0],y-(p[1]+55));if(n<d){d=n;best=i;}}return best;}
      function choose(i){if(s.ended||i<0)return;const b=boards[s.round],expected=b.route[s.path.length];if(s.path.includes(i))return;
        if(i!==expected){s.errors++;s.totalErrors++;s.note='That star is out of sequence. Find the next one.';api.beep(150);if(s.totalErrors>=3)api.finish(false,'Three broken star routes ended the observation.');return;}
        s.path.push(i);s.note='Star '+s.path.length+' of '+b.route.length+' connected.';api.beep(420+s.path.length*45);
        if(s.path.length===b.route.length){api.addScore(25+Math.max(0,10-s.errors*3));if(s.round===2){api.finish(true,'All three constellations are mapped. Beautiful work!');return;}s.round++;begin();s.note='New constellation. Follow its star order.';}
      }
      return {
        init(){s=api.state;restart();api.controls([['UNDO LAST STAR','undo',true],['RESTART','restart',false]]);},
        action(name){if(name==='restart'){restart();return;}if(name==='undo'&&!s.ended&&s.path.length){s.path.pop();s.note='Last star removed.';}},
        tap(x,y){choose(hit(x,y));},
        update(dt){if(!s.ended){s.elapsed+=dt;if(s.elapsed>100)api.finish(false,'Dawn arrived before the sky map was complete.');}},
        draw(){const b=boards[s.round];base('#101b35');T('CONSTELLATION TRACER',180,29,19,U.yellow);T('MAP '+(s.round+1)+' / 3   ·   ERRORS '+s.totalErrors+' / 3',180,55,11,U.mint);
          for(let j=1;j<s.path.length;j++){const a=b.stars[s.path[j-1]],c=b.stars[s.path[j]];L(a[0],a[1]+55,c[0],c[1]+55,U.mint,3);}
          b.stars.forEach((p,i)=>{const done=s.path.includes(i),next=i===b.route[s.path.length];O(p[0],p[1]+55,next?14:10,done?U.mint:next?U.yellow:'#526789');O(p[0],p[1]+55,3,U.white);T(String(i+1),p[0],p[1]+31,9,U.muted);});
          R(24,374,312,48,'#263653',10);T(s.note,180,394,11,U.white);T('TAP THE NEXT STAR  ·  UNDO TO RETRY',180,438,9,U.mint);
        }
      };
    }
  );
})();
