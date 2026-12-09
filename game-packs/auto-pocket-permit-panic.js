/* Rule-reading reflex game: decide which visitors satisfy a changing permit. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Permit Panic','reflex','🛂','Run a tiny border desk for visitors with delightfully odd permits.','Read the rule at the top. Admit a visitor only when their color, shape, and mark satisfy it; otherwise return them. Use the large ADMIT and RETURN buttons. Get 9 calls right before making 3 mistakes.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const colors={teal:'#54d6c2',coral:'#ff8b78',violet:'#be9bff',gold:'#ffd46b'};
      const rules=[
        ['TEAL ONLY',v=>v.c==='teal'],['CIRCLE OR LEAF',v=>v.s==='circle'||v.m==='leaf'],
        ['NO VIOLET MOONS',v=>!(v.c==='violet'&&v.m==='moon')],['CORAL TRIANGLES',v=>v.c==='coral'&&v.s==='triangle'],
        ['SQUARES OR STARS',v=>v.s==='square'||v.m==='star'],['NO LEAVES',v=>v.m!=='leaf']
      ];
      const visitors=[
        ['circle','teal','star'],['triangle','coral','leaf'],['square','violet','moon'],
        ['circle','coral','moon'],['triangle','teal','star'],['square','gold','leaf'],
        ['circle','violet','star'],['triangle','coral','moon'],['square','teal','moon'],
        ['circle','gold','leaf'],['triangle','violet','star'],['square','coral','leaf'],
        ['circle','teal','moon'],['triangle','gold','leaf'],['square','violet','star'],
        ['circle','coral','star'],['triangle','teal','moon'],['square','gold','moon']
      ].map(([s,c,m])=>({s,c,m}));
      const glyph={star:'✦',moon:'☾',leaf:'❧'};
      function next(m){m.rule=rules[m.round%rules.length];m.visitor=visitors[(m.round*5+2)%visitors.length];m.allowed=m.rule[1](m.visitor);}
      function decide(m,admit){
        if(m.done)return;
        if(admit===m.allowed){m.correct++;m.note=admit?'Stamped! A perfect call.':'Good return — the rule holds.';api.addScore(1);api.beep(520);}
        else{m.misses++;m.note=admit?'Wrong stamp! Check the rule.':'A valid visitor was turned away.';api.beep(170);}
        m.round++;
        if(m.correct>=9){m.done=true;api.finish(true,'Nine clean decisions. The permit desk is yours!');return;}
        if(m.misses>=3){m.done=true;api.finish(false,'Three mistakes! The queue has escaped.');return;}
        next(m);
      }
      return {
        init(){const m=api.state;m.round=0;m.correct=0;m.misses=0;m.done=false;m.started=false;m.note='Read the rule, then choose.';next(m);api.controls([['ADMIT','admit',true],['RETURN','return',true]]);},
        update(dt){const m=api.state;if(m.started&&!m.done)m.elapsed=(m.elapsed||0)+dt;},
        action(name){const m=api.state;m.started=true;if(name==='admit')decide(m,true);else if(name==='return')decide(m,false);},
        tap(x,y){if(y>=330){api.state.started=true;decide(api.state,x<180);}},
        draw(){
          const m=api.state,v=m.visitor;base('#14212b');R(0,0,360,450,'#14212b');
          T('POCKET PERMIT PANIC',180,38,19,'#f3d88e');
          T('CORRECT '+m.correct+' / 9',100,70,12,'#9ce3d1');T('MISTAKES '+m.misses+' / 3',264,70,12,'#ff9d91');
          R(24,91,312,76,'#283b45',14);T('TODAY’S RULE',180,115,10,'#b4c4bf');T(m.rule[0],180,145,18,'#f6e5bb');
          R(38,180,284,154,'#263a44',18);T('VISITOR '+String(m.round+1).padStart(2,'0'),180,203,10,'#a9c5c4');
          if(v.s==='circle')O(180,254,33,colors[v.c]);
          else if(v.s==='square')R(147,221,66,66,colors[v.c],10);
          else{L(180,218,145,281,colors[v.c],6);L(145,281,215,281,colors[v.c],6);L(215,281,180,218,colors[v.c],6);}
          T(glyph[v.m],180,265,25,'#17232b');T(v.c.toUpperCase()+' · '+v.s.toUpperCase()+' · '+v.m.toUpperCase(),180,315,10,'#e6e8dc');
          T('ADMIT IF THE RULE MATCHES',180,357,10,'#a8c9bf');R(36,379,288,9,'#394c53',5);R(36,379,288*Math.min(1,m.correct/9),9,'#54d6c2',5);
          T(m.note,180,422,11,m.misses?'#ffb3a7':'#d8e4d8');
          if(m.done){R(34,166,292,114,'#10191e',16);T(m.correct>=9?'STAMP MASTER':'DESK OVERRUN',180,210,19,'#ffe2a0');T(m.correct+' correct · '+m.misses+' mistakes',180,248,13,'#e8e0d5');}
        }
      };
    }
  );
})();
