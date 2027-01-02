/* Pocket Mahjong Pairs — clear layered-free tile rows by matching exposed ends. */
(() => {
  'use strict';
  const layouts=[
    [['竹','風','月','星','花'],['花','星','月','風','竹']],
    [['竹','月','風','花','星'],['星','花','風','月','竹']],
    [['竹','星','月','風','花'],['花','風','月','星','竹']]
  ];
  const centers=col=>52+64*col;
  function makeTiles(round){
    return layouts[round].flatMap((row,r)=>row.map((value,col)=>({
      value,row:r,col,x:centers(col),y:r===0?210:292,removed:false
    })));
  }
  window.PocketOddities.register(
    ['Pocket Mahjong Pairs','puzzle','🀄','Clear three mahjong layouts by matching identical tiles from the open ends of each row.','Tap any exposed tile, then tap its matching twin. A tile is exposed when at least one horizontal side is open. Clear all five pairs in each layout. Three mismatches end the session; complete all three layouts for a perfect score.'],
    api=>{
      const {base,R,O,S,L,T}=api.art,c=api.colors;
      function reset(){
        Object.assign(api.state,{score:0,round:0,misses:0,elapsed:0,t:120,ended:false,selected:null,tiles:makeTiles(0),note:'Match two exposed tiles to clear a pair.',feedback:''});
      }
      function exposed(tile){
        if(tile.removed)return false;
        const row=api.state.tiles.filter(other=>!other.removed&&other.row===tile.row);
        return !row.some(other=>other.col===tile.col-1)||!row.some(other=>other.col===tile.col+1);
      }
      function tap(x,y){
        const s=api.state;if(s.ended)return;
        const tile=s.tiles.find(t=>!t.removed&&Math.abs(t.x-x)<=25&&Math.abs(t.y-y)<=29);
        if(!tile||!exposed(tile))return;
        if(s.selected===tile){s.selected=null;return;}
        if(!s.selected){s.selected=tile;s.feedback='FIND THE MATCHING TILE';return;}
        const first=s.selected;
        if(first.value===tile.value){
          first.removed=true;tile.removed=true;s.selected=null;
          api.addScore(4);api.beep(520+s.round*50);
          if(s.tiles.every(t=>t.removed)){
            s.round++;
            if(s.round===layouts.length){api.finish(true,'All three mahjong layouts cleared. A perfect tile run!');return;}
            s.tiles=makeTiles(s.round);s.feedback='LAYOUT CLEARED · +20';s.note='New row pattern. Match the exposed ends again.';
          }else s.feedback='PAIR CLEARED · +4';
        }else{
          s.misses++;s.selected=null;s.feedback='NOT A MATCH · '+s.misses+'/3';api.beep(150);
          if(s.misses>=3)api.finish(false,'Three mismatches. Study the open ends and try another tile run.');
        }
      }
      return{
        init(){reset();api.controls([['RESTART','restart']]);},
        action(name){if(name==='restart')reset();},
        tap,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)api.finish(false,'The mahjong table closed before all three layouts were cleared.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The mahjong table closed before all three layouts were cleared.');},
        draw(){
          const s=api.state;
          base('#17233a');
          T('MAHJONG PAIRS',180,32,22,c.yellow);
          T('LAYOUT '+Math.min(s.round+1,layouts.length)+' / '+layouts.length+'  ·  MISSES '+s.misses+'/3',180,60,11,c.mint);
          T('CLEAR THE EXPOSED ENDS',180,91,13,c.white);
          R(18,124,324,220,'#263d53',14);
          s.tiles.forEach(tile=>{
            if(tile.removed)return;
            const open=exposed(tile),chosen=s.selected===tile;
            R(tile.x-25,tile.y-29,50,58,chosen?'#f5d98b':open?'#f1e5c9':'#9aa8b7',7);
            if(chosen)S(tile.x,tile.y,27,c.yellow,3);
            T(tile.value,tile.x,tile.y+1,25,open?'#26394a':'#536273');
            if(!open)R(tile.x-25,tile.y-29,50,58,'#17233a88',7);
          });
          T('TOP ROW',180,158,9,c.muted);
          T('BOTTOM ROW',180,330,9,c.muted);
          R(24,366,312,43,'#263d53',10);
          T(s.feedback||s.note,180,386,10,s.feedback.startsWith('NOT A MATCH')?c.pink:c.white);
          T('TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,442,12,c.yellow);
        }
      };
    }
  );
})();
