/* Pocket Tidepool Keeper — balance three linked pools to keep each little habitat alive. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Tidepool Keeper','puzzle','🪸','Balance three linked tide pools by opening the correct valves.','Tap the left valve to move one water bead from the left pool to the middle, or the right valve to move one bead from the middle to the right. Match the moonlit target in six valve turns or fewer. Complete all three tide charts.'],
    api => {
      const {base,R,O,T,L}=api.art,U=api.colors;
      const charts=[
        {start:[3,1,0],goal:[1,1,2],route:['left','left','right','right']},
        {start:[0,3,1],goal:[0,1,3],route:['right','right']},
        {start:[1,2,1],goal:[1,0,3],route:['right','right']}
      ];
      function act(side){
        const m=api.state;if(m.ended)return;
        const [a,b,c]=m.pools;m.turns++;
        if(side==='left'&&a>0){m.pools=[a-1,b+1,c];m.note='A bead slid into the middle pool.';}
        else if(side==='right'&&b>0){m.pools=[a,b-1,c+1];m.note='A bead drifted into the reef pool.';}
        else{m.note='That valve gurgled empty.';api.beep(160);}
        const chart=charts[m.chart];
        if(m.pools.every((v,i)=>v===chart.goal[i])){
          api.addScore(15);m.chart++;
          if(m.chart===charts.length)api.finish(true,'All three tide charts are balanced. The reef can rest!');
          else{m.pools=charts[m.chart].start.slice();m.turns=0;m.note='Next tide chart. Read the pools carefully.';}
        }else if(m.turns>=6)api.finish(false,'The tide changed before the pools balanced.');
      }
      return {
        init(){const m=api.state;m.chart=0;m.pools=charts[0].start.slice();m.turns=0;m.note='Move one bead at a time between neighboring pools.';api.controls([['LEFT VALVE','left'],['RIGHT VALVE','right']]);},
        action(name){if(name==='left'||name==='right')act(name);},
        tap(x,y){if(y<300||y>430)return;act(x<180?'left':'right');},
        draw(){
          const m=api.state,chart=charts[Math.min(m.chart,charts.length-1)];
          base('#102331');R(0,0,360,450,'#102331',0);
          T('POCKET TIDEPOOL KEEPER',180,39,19,U.yellow);
          T('CHART '+(m.chart+1)+' / 3     VALVE TURNS '+m.turns+' / 6',180,70,11,U.mint);
          T('MATCH THE MOONLIT LEVELS',180,111,12,U.white);
          const labels=['SHORE','LAGOON','REEF'];
          for(let i=0;i<3;i++){
            const x=29+i*104;
            R(x,139,90,190,'#203b4b',14);
            R(x+11,151,68,166,'#152b3b',10);
            for(let bead=0;bead<chart.goal[i];bead++)O(x+45,304-bead*39,9,'#d7c87a');
            T('TARGET',x+45,347,9,U.mint);
            R(x+11,361,68,45,'#294c59',8);
            for(let bead=0;bead<m.pools[i];bead++)O(x+23+bead*22,383,7,'#58c8d2');
            T(labels[i],x+45,426,9,U.white);
          }
          R(74,116,212,10,'#72a9a9',5);L(112,121,112,139,'#a4d7c9',3);L(248,121,248,139,'#a4d7c9',3);
          T(m.note,180,438,9,m.note.startsWith('Next')?U.mint:U.white);
        }
      };
    }
  );
})();