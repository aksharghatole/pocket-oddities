/* Pocket After-Hours Lift — carry moonlit passengers to the floors on their tickets. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket After-Hours Lift','strategy','🛗','Run a tiny midnight elevator and deliver five sleepy visitors without taking three wrong turns.','Each visitor shows a floor number. Tap UP or DOWN to move exactly one floor. When you reach the visitor’s floor, they hop out and the next ticket appears. Avoid moving away from the ticket or trying to go beyond floors 1–3; three bad moves end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const route=[2,0,1,2,0];
      function move(dir){
        const m=api.state;if(m.ended)return;
        const next=m.floor+dir,target=route[m.rider];
        if(next<0||next>2||Math.sign(target-m.floor)!==dir){
          m.mistakes++;m.note=next<0||next>2?'The lift cannot go past this floor.':'That turn moves away from the ticket.';
          api.beep(170);
          if(m.mistakes>=3)api.finish(false,'Three wrong turns. The night manager is taking over.');
          return;
        }
        m.floor=next;m.note='The lift hums softly between floors.';
        if(m.floor===target){
          m.rider++;api.addScore(8);
          if(m.rider===route.length)api.finish(true,'Five passengers delivered. The moonlit shift is complete!');
          else m.note='Doors open. Next ticket: floor '+(route[m.rider]+1)+'.';
        }
      }
      return {
        init(){const m=api.state;m.floor=0;m.rider=0;m.mistakes=0;m.note='The lift is waiting at floor 1.';api.controls([['UP','up'],['DOWN','down']]);},
        action(name){if(name==='up')move(1);if(name==='down')move(-1);},
        tap(x,y){if(y<300||y>430)return;move(x<180?1:-1);},
        draw(){
          const m=api.state,target=route[Math.min(m.rider,route.length-1)];
          base('#151b2c');R(0,0,360,450,'#151b2c',0);
          T('POCKET AFTER-HOURS LIFT',180,38,19,U.yellow);
          T('RIDERS '+m.rider+' / 5     WRONG TURNS '+m.mistakes+' / 3',180,70,11,U.mint);
          R(102,104,156,210,'#252d42',14);
          for(let f=0;f<3;f++){
            const y=261-f*64;
            R(112,y,136,53,f===m.floor?'#384c62':'#20283b',8);
            T('FLOOR '+(f+1),139,y+29,11,f===m.floor?U.yellow:U.white);
            L(115,y+46,245,y+46,'#556073',1);
          }
          R(160,249-m.floor*64,52,48,'#b7a47c',6);
          T('🛗',186,281-m.floor*64,23,'#fff1c7');
          R(51,118,40,47,'#263349',10);T('→',71,148,23,U.mint);
          T('TICKET',180,340,11,U.white);
          O(180,374,24,'#f1d478');T(String(target+1),180,382,20,'#252d42');
          T(m.note,180,422,10,m.note.startsWith('Doors')?U.mint:U.white);
        }
      };
    }
  );
})();