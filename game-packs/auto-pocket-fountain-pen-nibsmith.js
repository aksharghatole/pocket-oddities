/* Pocket Fountain Pen Nibsmith — tune three nibs for clean, balanced writing. */
(() => {
  'use strict';
  const nibs=[
    {name:'FINE NIB',gap:2,align:0,flow:2,start:[4,2,1],clue:'Fine line: narrow slit, centred tines, steady feed.'},
    {name:'MEDIUM NIB',gap:4,align:-1,flow:3,start:[2,1,4],clue:'Medium line: moderate slit, left tine slightly proud, balanced feed.'},
    {name:'BROAD NIB',gap:6,align:1,flow:4,start:[4,-1,2],clue:'Broad line: wider slit, right tine slightly proud, generous feed.'}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function restore(s){const n=nibs[s.nib];[s.gap,s.align,s.flow]=n.start;s.tested=false;}
  window.PocketOddities.register(
    ['Pocket Fountain Pen Nibsmith','puzzle','🖋️','Tune three fountain pen nibs so each writes a smooth, even line without scratch or skipping.','Read the nib brief and adjust slit gap, tine alignment and ink flow. Gap is 1–8, alignment is −3 to +3 (negative means left tine proud), and flow is 0–6. Tap TEST NIB when all three settings match the specification. A failed test resets that nib; three failed tests or the 110-second deadline ends the bench session.'],
    api=>{
      const {base,R,T}=api.art;
      function init(){
        const s=api.state;Object.assign(s,{score:0,elapsed:0,t:110,ended:false,level:1,nib:0,misses:0,gap:4,align:2,flow:1,tested:false,note:'Tune the nib, then test a short writing stroke.'});
        restore(s);
        api.controls([
          ['GAP −1','gap-down',true],['GAP +1','gap-up',true],
          ['TINE LEFT','align-left',true],['TINE RIGHT','align-right',true],
          ['FLOW −1','flow-down',true],['FLOW +1','flow-up',true],
          ['TEST NIB','test',true],['RESET NIB','reset',true]
        ]);
      }
      function miss(s){
        s.misses++;restore(s);s.note='Scratchy or uneven stroke — nib reset. '+s.misses+'/3 failed tests.';api.beep?.(155);
        if(s.misses>=3)api.finish(false,'Three nib tests failed. The customer has taken the pens back.');
      }
      function action(name){
        const s=api.state;if(s.ended||s.nib>=nibs.length)return;
        if(name==='reset'){restore(s);s.note='Current nib restored to its starting condition.';return;}
        if(name==='gap-down')s.gap=clamp(s.gap-1,1,8);
        else if(name==='gap-up')s.gap=clamp(s.gap+1,1,8);
        else if(name==='align-left')s.align=clamp(s.align-1,-3,3);
        else if(name==='align-right')s.align=clamp(s.align+1,-3,3);
        else if(name==='flow-down')s.flow=clamp(s.flow-1,0,6);
        else if(name==='flow-up')s.flow=clamp(s.flow+1,0,6);
        else if(name==='test'){
          const n=nibs[s.nib];
          if(s.gap!==n.gap||s.align!==n.align||s.flow!==n.flow){miss(s);return;}
          s.score+=20;s.nib++;s.level=s.nib+1;api.beep?.(500+s.nib*80);
          if(s.nib===nibs.length){api.finish(true,'Three smooth writing tests. The nibs are ready for the page!');return;}
          restore(s);s.note=nibs[s.nib].name+' ready — read the new brief and tune carefully.';return;
        }else return;
        s.note='Gap '+s.gap+' · Alignment '+(s.align>0?'+':'')+s.align+' · Flow '+s.flow+'.';
      }
      return {
        init,action,
        update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,110-s.elapsed);if(s.t<=0)api.finish(false,'The writing bench closed before all nibs were tuned.');},
        timeout(){if(!api.state.ended)api.finish(false,'The writing bench closed before all nibs were tuned.');},
        draw(){
          const s=api.state,n=nibs[Math.min(s.nib,nibs.length-1)];
          base('#172633');R(18,78,324,282,'#29404d',16);
          T('FOUNTAIN PEN NIBSMITH',180,34,18,'#f2d9a1');
          T('NIB '+Math.min(s.nib+1,3)+' / 3 · '+n.name,180,63,11,'#9dd9cf');
          T(n.clue,180,105,10,'#f3e8c8');
          R(48,127,264,106,'#e7dfcb',10);
          R(67,146,226,68,'#f8f4e8',6);
          T('Smooth line test',180,174,17,'#263a46');
          T('GAP  '+s.gap+'/8',88,260,13,'#ffffff');
          T('TINE  '+(s.align>0?'+':'')+s.align,180,260,13,'#ffffff');
          T('FLOW  '+s.flow+'/6',270,260,13,'#ffffff');
          T('FAILED TESTS '+s.misses+'/3',180,300,11,'#f1b4a4');
          T('SCORE '+s.score+'/60 · '+Math.ceil(s.t)+'s',180,329,12,'#f2d9a1');
          T(s.note,180,390,10,'#dce9e7');
          T('GAP 1–8 · ALIGN −3 TO +3 · FLOW 0–6',180,426,9,'#9dd9cf');
        }
      };
    }
  );
})();
