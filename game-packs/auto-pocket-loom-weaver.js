/* Pocket Loom Weaver — thread each row of a small handloom to match the textile draft. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Loom Weaver','puzzle','🧵','Weave three small textiles by setting each warp crossing to pass over or under the thread.','Read the highlighted row in the loom draft. Tap each of the four large thread switches to choose OVER or UNDER, then tap WEAVE ROW. Finish all twelve rows before the loom clock runs out. Four spoiled rows end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const U=api.colors;
      const drafts=[
        [[1,0,1,0],[0,1,0,1],[1,1,0,0],[0,0,1,1]],
        [[1,1,0,1],[0,1,1,0],[1,0,0,1],[0,1,0,0]],
        [[0,1,1,0],[1,0,1,1],[1,1,0,0],[0,0,1,1]]
      ];
      const names=['River Stripe','Market Check','Sunset Diamond'];
      const totalRows=12;
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      function reset(s){
        s.level=1;s.row=0;s.picks=[0,0,0,0];s.errors=0;s.timer=120;s.t=120;
        s.elapsed=0;s.note='Match the highlighted draft row.';s.score=0;s.ended=false;
      }
      function pattern(s){return drafts[s.level-1][Math.min(s.row,3)];}
      function toggle(s,col){if(s.ended||col<0||col>3)return;s.picks[col]=1-s.picks[col];}
      function weave(s){
        if(s.ended)return;
        const target=pattern(s);
        if(s.picks.every((v,i)=>v===target[i])){
          api.addScore(35);api.beep(520+s.row*22);
          s.note='Clean row! The shuttle passes through.';
          s.row++;
          if(s.row>=4){
            if(s.level===3){api.finish(true,'All three textiles are woven without a broken thread.');return;}
            s.level++;s.row=0;s.note=names[s.level-1]+' started. Keep the weave even.';
          }
        }else{
          s.errors++;api.beep(150);
          s.note='Snagged thread. Check the over/under draft.';
          if(s.errors>=4){api.finish(false,'Four rows snagged. The textile needs a fresh warp.');return;}
        }
        s.picks=[0,0,0,0];
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['WEAVE ROW','weave',true],['CLEAR ROW','clear'],['RESTART','restart']]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='weave')weave(s);
          if(name==='clear'){s.picks=[0,0,0,0];s.note='Current row cleared.';}
        },
        tap(x,y){
          if(y<185||y>360)return;
          const col=Math.floor((x-32)/74);
          if(x>=32&&x<328)toggle(api.state,col);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.timer=Math.max(0,120-s.elapsed);
          if(s.timer<=0)api.finish(false,'The loom shift ended before the cloth was finished.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The loom shift ended before the cloth was finished.');},
        draw(){
          const s=api.state,target=pattern(s);
          base('#29253a');
          T('POCKET LOOM WEAVER',180,31,21,'#f2d9a7');
          T(names[s.level-1]+'  ·  TEXTILE '+s.level+'/3',180,59,12,'#c6d9d0');
          T('ROW '+(s.row+1)+'/4     SNAGS '+s.errors+'/4',180,84,12,s.errors?'#f0a69c':'#c6d9d0');
          R(22,101,316,104,'#413c55',13);
          T('WEAVING DRAFT  ·  GOLD = OVER',180,123,11,'#f2d9a7');
          target.forEach((v,i)=>{
            const x=76+i*69;
            R(x-23,139,46,45,v?'#d7a75f':'#77758b',8);
            T(v?'OVER':'UNDER',x,166,9,'#29253a');
            T('WARP '+(i+1),x,195,8,'#e8e1d4');
          });
          R(22,220,316,133,'#413c55',13);
          T('YOUR SHUTTLE PICKS  ·  TAP TO TOGGLE',180,244,10,'#c6d9d0');
          s.picks.forEach((v,i)=>{
            const x=76+i*69;
            R(x-28,258,56,68,v?'#d7a75f':'#77758b',10);
            O(x,279,10,v?'#fff0bd':'#c4c2d2');
            T(v?'OVER':'UNDER',x,311,10,'#29253a');
            T('THREAD '+(i+1),x,340,8,'#e8e1d4');
          });
          R(22,366,316,59,'#343148',11);
          T(s.note,180,389,11,'#f4e9d5');
          T('TIME '+Math.ceil(s.timer)+'s     SCORE '+s.score,180,412,10,'#c6d9d0');
          T('Tap a thread card, then weave the row',180,447,10,'#d7c9b6');
        }
      };
    }
  );
})();