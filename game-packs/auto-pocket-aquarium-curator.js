/* Pocket Aquarium Curator — pair fish into tanks with exact temperature balances. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Aquarium Curator','strategy','🐠','A tiny aquarium has two tanks and four fish. Pair the fish so each tank reaches its keeper’s exact temperature.','Tap a fish card, then tap a tank to place it. Each tank holds two fish; match both target averages exactly. Use UNDO to move the last fish back. Complete three aquariums.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const U=api.colors;
      const rounds=[
        {fish:[18,22,24,28],targets:[20,26]},
        {fish:[16,20,25,29],targets:[18,27]},
        {fish:[17,23,26,30],targets:[20,28]}
      ];
      const labels=['Clownfish','Blue tang','Goby','Butterflyfish'];
      const palette=['#f49a62','#6fc6df','#a8d9a1','#d6a8e8'];
      function resetRound(m){m.placed=[[],[]];m.selected=-1;m.message='Choose a fish, then choose its tank.';}
      function start(){const m=api.state;m.round=0;m.score=0;m.ended=false;m.moves=0;resetRound(m);}
      function chooseFish(i){const m=api.state;if(m.ended)return;if(i<0||i>3)return;if(m.placed.some(a=>a.includes(i)))return;m.selected=i;m.message=labels[i]+' selected. Choose a tank.';api.beep(420);}
      function placeTank(t){const m=api.state;if(m.ended||m.selected<0||t<0||t>1)return;const slot=m.placed[t];if(slot.length>=2){m.message='That tank is full. Choose the other tank.';return;}slot.push(m.selected);m.selected=-1;m.moves++;api.beep(560);
        if(m.placed[0].length===2&&m.placed[1].length===2){
          const r=rounds[m.round],ok=m.placed.every((ids,t)=>ids.reduce((s,i)=>s+r.fish[i],0)===r.targets[t]*2);
          if(ok){api.addScore(4);m.message='Perfect balance. The fish are thriving.';if(m.round===rounds.length-1){api.finish(true,'All three aquariums are balanced. The fish are thriving!');}else{m.round++;resetRound(m);m.message='Next aquarium. Read the new temperature targets.';}}
          else{m.message='The temperatures do not balance. Undo a fish and try another pairing.';}
        }
      }
      function undo(){const m=api.state;if(m.ended)return;for(let t=1;t>=0;t--){if(m.placed[t].length){m.selected=m.placed[t].pop();m.message='Last fish returned. Choose a tank again.';return;}}m.message='Nothing to undo.';}
      return{
        init(){start();api.controls([['UNDO','undo'],['RESTART','restart']]);},
        action(name){if(name==='undo')undo();else if(name==='restart')start();else{const f=/^fish-([0-3])$/.exec(name);const t=/^tank-([0-1])$/.exec(name);if(f)chooseFish(Number(f[1]));if(t)placeTank(Number(t[1]));}},
        tap(x,y){const m=api.state;if(y>=132&&y<=252){const i=Math.floor((x-18)/82);if(i>=0&&i<4)chooseFish(i);}else if(y>=278&&y<=390){placeTank(x<180?0:1);}},
        draw(){
          const m=api.state,r=rounds[Math.min(m.round,rounds.length-1)];
          base('#10232c');R(0,0,360,450,'#10232c',0);
          T('POCKET AQUARIUM CURATOR',180,31,17,U.yellow);
          T('AQUARIUM '+(m.round+1)+' / 3',180,57,10,U.mint);
          T('SELECT A FISH',180,91,11,U.white);
          for(let i=0;i<4;i++){
            const x=58+i*81,used=m.placed.some(a=>a.includes(i));
            R(x-36,111,72,112,used?'#253c43':(m.selected===i?'#42616a':'#1c3540'),10);
            O(x,145,17,used?'#51656a':palette[i]);
            T(['🐠','🐟','🐡','🐟'][i],x,152,19,U.white);
            T(labels[i],x,184,7,U.white);
            T(r.fish[i]+'°',x,207,11,U.yellow);
            if(used)T('PLACED',x,217,6,U.mint);
          }
          T('PLACE TWO FISH IN EACH TANK',180,257,10,U.mint);
          for(let t=0;t<2;t++){
            const x=t===0?94:266,ids=m.placed[t],sum=ids.reduce((s,i)=>s+r.fish[i],0);
            R(x-76,277,152,112,'#1c4148',12);
            T('TANK '+(t+1),x,299,10,U.white);
            T('TARGET '+r.targets[t]+'°',x,321,11,U.yellow);
            T(ids.length===2?(sum/2)+'°':ids.length+' / 2 FISH',x,349,13,U.mint);
            for(let k=0;k<2;k++)O(x-17+k*34,371,8,ids[k]===undefined?'#52717a':palette[ids[k]]);
          }
          T(m.message,180,414,9,U.white);
          T('UNDO  •  MOVES '+m.moves+'  •  SCORE '+m.score,180,440,9,U.muted);
        }
      };
    }
  );
})();
