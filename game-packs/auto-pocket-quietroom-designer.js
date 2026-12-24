/* Pocket Quietroom Designer — place acoustic panels to calm three noisy rooms. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Quietroom Designer', 'puzzle', '🔇', 'Place acoustic panels to quiet three rooms without wasting a single panel.', 'Tap cells to place three panels. A panel quiets its cell and its orthogonal neighbours. Cover every glowing noise hotspot, then submit the room. Three failed designs end the shift.'],
    api => {
      const rooms = [
        { name: 'CAFE', hot: [[0,0],[2,1],[3,3]] },
        { name: 'LIBRARY', hot: [[0,3],[1,1],[3,0]] },
        { name: 'STUDIO', hot: [[0,0],[1,3],[3,2]] }
      ];
      let s;
      const near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<=1;
      function covered(room, panels, spot){ return panels.some(p=>near(p,spot)); }
      function reset(){ s.room=0; s.misses=0; s.score=0; s.elapsed=0; s.remaining=110; s.ended=false; s.panels=[]; s.note='Place three panels beside the noise hotspots.'; }
      function resetRoom(){ s.panels=[]; s.note='Place three panels beside the noise hotspots.'; }
      function submit(){
        if(s.panels.length!==3){s.note='Place all three acoustic panels first.';return;}
        const r=rooms[s.room], missed=r.hot.filter(h=>!covered(r,s.panels,h));
        if(missed.length){s.misses++;s.note=missed.length+' hotspot(s) still echo. Reposition your panels.';s.panels=[];
          if(s.misses>=3)api.finish(false,'Three room designs failed the acoustic inspection.');
          return;
        }
        api.addScore(20);s.room++;
        if(s.room===rooms.length){api.finish(true,'Three peaceful rooms. The sound inspector approves!');return;}
        resetRoom();
      }
      function init(){s=api.state;reset();
        api.controls([['UNDO PANEL','undo',true],['TEST ROOM','submit',true],['RESTART','restart']]);
      }
      function tap(x,y){
        if(s.ended||s.panels.length>=3)return;
        const col=Math.floor((x-36)/72),row=Math.floor((y-126)/62);
        if(col<0||col>3||row<0||row>3)return;
        if(s.panels.some(p=>p[0]===col&&p[1]===row)){s.note='That cell already has a panel.';return;}
        s.panels.push([col,row]);s.note='Panels '+s.panels.length+'/3. Test when all three are placed.';
      }
      function draw(){
        const a=api.art,r=rooms[Math.min(s.room,rooms.length-1)];
        a.base('#202b35');a.R(0,0,360,450,'#202b35');
        a.T('QUIETROOM DESIGNER',180,27,17,'#e8e2ce');
        a.T(r.name+'  /  ROOM '+(s.room+1)+' OF 3',180,52,10,'#a9c9c8');
        a.T('MISSED '+s.misses+'/3   '+Math.ceil(s.remaining)+'s',180,77,10,'#e4ad83');
        a.R(30,100,300,282,'#35454c',10);
        for(let y=0;y<4;y++)for(let x=0;x<4;x++){
          const px=36+x*72,py=126+y*62;
          a.R(px+2,py+2,66,56,'#53666a',5);
          if(r.hot.some(h=>h[0]===x&&h[1]===y)){a.O(px+35,py+29,12,'#d66f58');a.T('♪',px+35,33+py,15,'#fff0d6');}
          if(s.panels.some(p=>p[0]===x&&p[1]===y)){a.R(px+12,py+8,46,40,'#e0c17c',5);a.T('▥',px+35,py+34,20,'#574a36');}
        }
        a.T('RED = NOISE     GOLD = PANEL',180,402,10,'#d9d5c5');
        a.T(s.note,180,426,9,'#f2e9d4');
      }
      return {init,draw,tap,action(name){if(name==='restart'){reset();return;}if(s.ended)return;if(name==='undo'&&s.panels.length){s.panels.pop();s.note='Last panel removed.';}if(name==='submit')submit();},
        update(dt){if(s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)api.finish(false,'The acoustic inspection window closed.');},
        timeout(){api.finish(false,'The acoustic inspection window closed.');}};
    }
  );
})();