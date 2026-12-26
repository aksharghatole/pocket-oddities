/* Pocket Shadow Loom — stitch three lamps into the silhouette the moon is casting. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Shadow Loom','puzzle','🕯️','Light the right linked lamps to weave three moonlit silhouettes.','Tap a lamp to toggle it and its neighbor. Lamp A toggles A+B, B toggles B+C, and C toggles C+A. Match each target silhouette in six stitches or fewer to finish all three patterns.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const rounds=[
        {start:[false,false,false],goal:[true,false,true],name:'THE OWL'},
        {start:[true,true,true],goal:[false,true,false],name:'THE MOTH'},
        {start:[false,true,false],goal:[true,true,true],name:'THE MOON'}
      ];
      function stitch(i){
        const m=api.state;if(m.ended)return;
        m.lamps[i]=!m.lamps[i];m.lamps[(i+1)%3]=!m.lamps[(i+1)%3];m.moves++;
        const round=rounds[m.round];
        if(m.lamps.every((v,j)=>v===round.goal[j])){
          api.addScore(12);m.round++;
          if(m.round===rounds.length)api.finish(true,'The moon recognizes every shape. The loom is complete!');
          else{m.lamps=rounds[m.round].start.slice();m.moves=0;m.note='A new shadow is forming.';}
        }else{
          m.note='The thread shifted. Keep matching the silhouette.';
          if(m.moves>=6)api.finish(false,'The six stitches ran out before the shadow settled.');
        }
      }
      return {
        init(){const m=api.state;m.round=0;m.lamps=rounds[0].start.slice();m.moves=0;m.note='Toggle a lamp and its neighbor.';api.controls([['LAMP A','lamp-a'],['LAMP B','lamp-b'],['LAMP C','lamp-c']]);},
        action(name){const i=['lamp-a','lamp-b','lamp-c'].indexOf(name);if(i>=0)stitch(i);},
        tap(x,y){if(y<300||y>430)return;stitch(Math.max(0,Math.min(2,Math.floor(x/120))));},
        draw(){
          const m=api.state,r=rounds[Math.min(m.round,rounds.length-1)];
          base('#17162a');R(0,0,360,450,'#17162a',0);
          T('POCKET SHADOW LOOM',180,40,20,U.yellow);
          T('SHAPE '+(m.round+1)+' / 3     STITCHES '+m.moves+' / 6',180,73,11,U.mint);
          R(34,105,292,165,'#282640',18);
          T('WEAVE THIS SHADOW',180,131,11,U.white);
          for(let i=0;i<3;i++){
            const x=92+i*88;
            O(x,203,24,r.goal[i]?'#f3d779':'#48465e');
            O(x,203,11,r.goal[i]?'#fff1b1':'#29283d');
          }
          T(r.name,180,251,11,U.yellow);
          T('YOUR LAMPS',180,305,11,U.white);
          for(let i=0;i<3;i++){
            const x=92+i*88;
            R(x-29,329,58,64,'#302e48',12);
            O(x,350,17,m.lamps[i]?'#f3d779':'#5a5267');
            L(x,368,x,383,m.lamps[i]?'#fff0ad':'#777083',3);
            T(String.fromCharCode(65+i),x,410,11,U.mint);
          }
          T(m.note,180,438,9,m.note.startsWith('A new')?U.mint:U.white);
        }
      };
    }
  );
})();