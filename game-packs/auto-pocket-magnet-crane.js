/* Pocket Magnet Crane — polarity and alignment cargo-recovery puzzle. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Magnet Crane','puzzle','🧲','Recover magnetic cargo by aligning the crane and matching each crate’s polarity.','Move the crane left or right, switch magnetic polarity, then lower the magnet over each cargo crate. Match both its lane and polarity. Clear all three salvage decks before time or misses run out.'],
    api => {
      const {base,R,O,S,L,T}=api.art, U=api.colors;
      const lanes=[80,180,280];
      const decks=[
        [{x:80,p:1},{x:280,p:-1},{x:180,p:1}],
        [{x:280,p:-1},{x:80,p:1},{x:180,p:-1}],
        [{x:180,p:1},{x:280,p:1},{x:80,p:-1}]
      ];
      const polarityLabel=p=>p>0?'NORTH +':'SOUTH −';
      function finishIfDone(m){
        if(m.deck>=decks.length){
          api.finish(true,'All nine magnetic crates recovered. The harbor is clear!');
          return true;
        }
        return false;
      }
      function spend(m){
        m.moves++;
        if(m.moves>=m.moveLimit){
          api.finish(false,'The crane ran out of operating moves. Salvage the deck more carefully.');
          return true;
        }
        return false;
      }
      return {
        init(){
          const m=api.state;
          m.deck=0;m.crate=0;m.lane=1;m.craneX=lanes[m.lane];m.polarity=1;
          m.moves=0;m.moveLimit=36;m.misses=0;m.missLimit=3;
          m.remaining=100;m.note='Align the magnet with the first crate.';
          m.recovered=0;m.ended=false;m.t=100;
          api.controls([
            ['◀ LEFT','left',true],
            ['RIGHT ▶','right',true],
            ['FLIP POLARITY','flip'],
            ['LOWER MAGNET','lift']
          ]);
        },
        action(name){
          const m=api.state;
          if(m.ended)return;
          if(name==='left'||name==='right'){
            m.lane=Math.max(0,Math.min(2,m.lane+(name==='left'?-1:1)));\n            m.craneX=lanes[m.lane];
            m.note='Crane at '+m.craneX+'. '+polarityLabel(m.polarity);
            spend(m);return;
          }
          if(name==='flip'){
            m.polarity*=-1;
            m.note='Magnet switched to '+polarityLabel(m.polarity)+'.';
            spend(m);return;
          }
          if(name!=='lift')return;
          const target=decks[m.deck][m.crate];
          const aligned=m.craneX===target.x;
          const matched=m.polarity===target.p;
          if(aligned&&matched){
            m.recovered++;m.crate++;
            api.addScore(10);
            m.note='Cargo secured! '+m.recovered+'/9 recovered.';
            spend(m);
            if(m.ended)return;
            if(m.crate>=decks[m.deck].length){
              m.deck++;m.crate=0;m.note='Deck '+(m.deck+1)+' ready. New cargo detected.';
              if(finishIfDone(m))return;
            }
          }else{
            m.misses++;
            m.note=!aligned?'Missed the lane. Move the crane over the crate.':'Wrong polarity. Flip the magnet and try again.';
            api.beep(160);
            spend(m);
            if(m.ended)return;
            if(m.misses>=m.missLimit)api.finish(false,'Three lifts failed. The harbor crew called off the recovery.');
          }
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.remaining=Math.max(0,m.remaining-dt);
          m.t=m.remaining;
          if(m.remaining<=0)api.finish(false,'The tide window closed before the salvage was complete.');
        },
        tap(x,y){
          if(y>330&&y<430){
            if(x<90)this.action('left');
            else if(x>270)this.action('right');
            else if(x<180)this.action('flip');
            else this.action('lift');
          }
        },
        draw(){
          const m=api.state, target=decks[Math.min(m.deck,2)][Math.min(m.crate,2)];
          base('#102638');
          T('MAGNET CRANE',180,38,22,U.yellow);
          T('SALVAGE DECK '+Math.min(m.deck+1,3)+' / 3',180,67,12,U.mint);
          R(24,100,312,235,'#1b4051',18);
          R(38,268,284,48,'#28596a',8);
          lanes.forEach((x,i)=>{
            L(x,120,x,315,'#4d8290',2);
            O(x,292,17,'#39778a');
            T('LANE '+(i+1),x,320,9,U.white);
          });
          const crateX=target.x,crateY=252;
          R(crateX-22,crateY-18,44,36,target.p>0?'#f5bd63':'#8ac8ed',7);
          T(target.p>0?'N':'S',crateX,crateY+5,18,'#173348');
          L(m.craneX,113,m.craneX,170,'#dcebf0',5);
          O(m.craneX,181,18,m.polarity>0?'#f2c66d':'#8ac8ed');
          L(m.craneX-10,194,m.craneX,211,m.polarity>0?'#f2c66d':'#8ac8ed',4);
          L(m.craneX+10,194,m.craneX,211,m.polarity>0?'#f2c66d':'#8ac8ed',4);
          S(m.craneX,252,28,m.craneX===target.x?'#a5f0c8':'#ffffff55',2);
          R(24,350,312,66,'#203d50',12);
          T(polarityLabel(m.polarity),180,371,13,m.polarity>0?'#f5bd63':'#8ac8ed');
          T('MOVES '+m.moves+'/'+m.moveLimit+'  ·  MISSES '+m.misses+'/'+m.missLimit,180,395,11,U.white);
          T(m.note,180,440,10,U.muted);
          R(24,83,312,7,'#315365',4);
          R(24,83,312*(m.remaining/100),7,U.mint,4);
          T('CRATES '+m.recovered+'/9',180,96,10,U.white);
        }
      };
    }
  );
})();
