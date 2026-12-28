/* Pocket Kaleidoscope Studio — compose fourfold rotational patterns. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Kaleidoscope Studio','puzzle','🔮','Compose a fourfold-symmetric mosaic by coloring each mirrored tile orbit.','Choose a pigment, tap a tile to color its four mirrored partners, then CHECK PATTERN. Match all four target colors in each of three mosaics. Three failed checks end the session.'],
    api => {
      const {base,R,O,L,T,panel}=api.art, C=api.colors;
      const palettes=['#43c6ac','#f08aa8','#f2c66d','#a88be8'];
      const labels=['MINT','ROSE','GOLD','VIOLET'];
      const orbitMap=[[0,1,2,0],[2,3,3,1],[1,3,3,2],[0,2,1,0]];
      const targets=[[0,1,2,3],[2,0,3,1],[1,3,0,2]];
      const rounds=['SUNLIT GLASS','ROSE WINDOW','MOON PRISM'];
      function resetRound(m){m.tiles=[-1,-1,-1,-1];m.selected=0;m.note='Color each mirrored orbit, then check.';}
      function act(name){
        const m=api.state;if(m.ended)return;
        if(name==='restart'){m.round=0;m.errors=0;m.score=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);return;}
        if(name.startsWith('pigment-')){m.selected=Number(name.slice(8));return;}
        if(name.startsWith('orbit-')){const id=Number(name.slice(6));if(id>=0&&id<4)m.tiles[id]=m.selected;return;}
        if(name!=='check')return;
        if(m.tiles.every((v,i)=>v===targets[m.round][i])){
          api.addScore(20);m.round++;
          if(m.round===targets.length){api.finish(true,'A perfect kaleidoscope! Every mirrored facet is aligned.');return;}
          resetRound(m);m.note='Beautiful! A new pattern awaits.';
        }else{
          m.errors++;m.note='Not quite symmetrical yet. Adjust the pigments and retry.';api.beep(170);
          if(m.errors>=3)api.finish(false,'The prism faded. Try composing the patterns again.');
        }
      }
      return {
        init(){const m=api.state;m.round=0;m.errors=0;m.remaining=120;m.t=120;resetRound(m);api.controls([['MINT','pigment-0'],['ROSE','pigment-1'],['GOLD','pigment-2'],['VIOLET','pigment-3'],['CHECK PATTERN','check',true],['RESTART','restart']]);},
        action(name){act(name);},
        tap(x,y){
          if(y>=145&&y<=405&&x>=45&&x<=315){const c=Math.floor((x-54)/63),r=Math.floor((y-155)/63);if(r>=0&&r<4&&c>=0&&c<4)act('orbit-'+orbitMap[r][c]);}
        },
        update(dt){const m=api.state;if(m.ended)return;m.remaining=Math.max(0,m.remaining-dt);m.t=m.remaining;if(m.remaining===0)api.finish(false,'Time ran out before the final mosaic was complete.');},
        draw(){
          const m=api.state;base('#20283b');R(0,0,360,450,'#20283b',0);
          T('POCKET KALEIDOSCOPE',180,35,18,'#f2c66d');
          T('MOSAIC '+Math.min(m.round+1,3)+' / 3   ·   ERRORS '+m.errors+'/3',180,66,11,'#9fe3d0');
          T(rounds[Math.min(m.round,2)],180,101,13,'#ffffff');
          T('SELECTED: '+labels[m.selected],180,126,10,palettes[m.selected]);
          const x0=54,y0=155,s=63;
          for(let r=0;r<4;r++)for(let c=0;c<4;c++){
            const id=orbitMap[r][c],v=m.tiles[id],x=x0+c*s,y=y0+r*s;
            R(x+2,y+2,s-4,s-4,v<0?'#46546b':palettes[v],8);
            if(v<0){O(x+s/2,y+s/2,8,'#8290a7');}
            else{O(x+s/2,y+s/2,5,'#ffffff');}
          }
          R(28,424,304,1,'#46546b',0);
          T(m.note,180,440,9,m.note.startsWith('Beautiful')?'#9fe3d0':'#c5cede');
        }
      };
    }
  );
})();
