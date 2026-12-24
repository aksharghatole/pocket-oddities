/* Pocket Magnet Salvage — recover charged components with a polarity-switched crane. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Magnet Salvage','strategy','🧲','Operate a magnetic crane to recover nine components from three cluttered salvage bays.','Move the crane across columns and depth levels. Match the target component’s polarity, then grab it. Wrong grabs damage the rig.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const bays=[
        {name:'ENGINE ROOM',parts:[{c:1,d:2,p:'N'},{c:2,d:1,p:'S'},{c:0,d:3,p:'N'}]},
        {name:'CARGO HOLD',parts:[{c:2,d:3,p:'S'},{c:0,d:1,p:'N'},{c:1,d:2,p:'S'}]},
        {name:'REACTOR VAULT',parts:[{c:0,d:2,p:'S'},{c:2,d:2,p:'N'},{c:1,d:3,p:'S'}]}
      ];
      const xs=[88,180,272],ys=[205,260,315];
      function reset(s){
        s.score=0;s.level=1;s.bay=0;s.step=0;s.col=1;s.depth=2;s.polarity='N';
        s.mistakes=0;s.remaining=100;s.t=100;s.ended=false;s.recovered=[];
        s.note='Match the target column, depth and magnetic polarity.';
      }
      function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
      function grab(s){
        if(s.ended)return;
        const target=bays[s.bay].parts[s.step];
        if(s.col!==target.c||s.depth!==target.d||s.polarity!==target.p){
          s.mistakes++;s.note='Magnetic lock rejected the grab. Recheck the readout.';api.beep(150);
          if(s.mistakes>=3)finish(s,false,'The crane overload limit was reached. Salvage operation aborted.');
          return;
        }
        s.recovered.push({col:s.col,depth:s.depth,polarity:s.polarity});
        s.step++;api.addScore(10);api.beep(640);s.note='Component secured. '+(9-s.bay*3-s.step)+' recoveries remain.';
        if(s.step===3){
          if(s.bay===2){finish(s,true,'All nine components recovered. The salvage crew is clear!');return;}
          s.bay++;s.step=0;s.col=1;s.depth=2;s.polarity='N';s.recovered=[];
          s.note='Bay cleared. Crane repositioned for the next compartment.';
        }
      }
      function move(s,name){
        if(name==='left')s.col=Math.max(0,s.col-1);
        if(name==='right')s.col=Math.min(2,s.col+1);
        if(name==='up')s.depth=Math.max(1,s.depth-1);
        if(name==='down')s.depth=Math.min(3,s.depth+1);
      }
      const buttons=[['◀','left'],['▶','right'],['▲','up'],['▼','down'],['FLIP N/S','flip',true],['GRAB','grab',true],['RESTART','restart']];
      return {
        init(){reset(api.state);api.controls(buttons);},
        action(name){
          const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
          if(['left','right','up','down'].includes(name)){move(s,name);return;}
          if(name==='flip'){s.polarity=s.polarity==='N'?'S':'N';s.note='Electromagnet polarity: '+s.polarity;return;}
          if(name==='grab')grab(s);
        },
        tap(x,y){
          const s=api.state;if(s.ended)return;
          if(y>=175&&y<=350){const c=xs.reduce((best,v,i)=>Math.abs(v-x)<Math.abs(xs[best]-x)?i:best,0);s.col=c;}
          if(y>=350&&y<=390)grab(s);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
          if(s.remaining<=0)finish(s,false,'The salvage shift ended before the crane could finish.');
        },
        draw(){
          const s=api.state,bay=bays[s.bay],target=bay.parts[s.step];
          base('#172337');T('POCKET MAGNET SALVAGE',180,31,19,U.yellow);
          T('BAY '+(s.bay+1)+'/3 · '+bay.name,180,58,12,U.mint);
          R(22,82,316,272,'#24364c',14);
          T('TARGET COMPONENT',180,103,11,U.white);
          T(target?'COLUMN '+(target.c+1)+' · DEPTH '+target.d+' · POLARITY '+target.p:'BAY COMPLETE',180,126,12,U.yellow);
          for(let d=0;d<3;d++)for(let c=0;c<3;c++){
            const x=xs[c],y=ys[d];R(x-35,y-22,70,44,'#344b63',8);
            O(x,y,10,'#8295a8');L(x-9,y-9,x+9,y+9,'#c4d4e4',2);
          }
          const cx=xs[s.col],cy=ys[s.depth-1];
          L(cx,155,cx,cy-25,U.pink,3);O(cx,cy,18,s.polarity==='N'?'#f08aab':'#85baff');
          T(s.polarity,cx,cy,12,'#152238');
          R(28,365,304,40,'#293d55',10);
          T('CRANE  C'+(s.col+1)+' / D'+s.depth+'   ·   '+s.polarity,180,385,12,U.white);
          T('RECOVERED '+(s.bay*3+s.step)+'/9 · ERRORS '+s.mistakes+'/3',180,425,11,U.muted);
          T(s.note,180,447,9,U.white);
        }
      };
    }
  );
})();
