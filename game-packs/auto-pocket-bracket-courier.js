(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Bracket Courier','puzzle','📬',
    'Unwrap nested message brackets in the right order.',
    'Tap two neighboring brackets that form a matching pair, such as ( and ). Removed pairs close the gap. Clear four messages before three bad pairings.'
  ], api => {
    const messages = ['([]){}', '{[()]}', '()[{}]', '[({})]'];
    const pairs = { '(':')', '[':']', '{':'}' };
    const {base,R,T} = api.art;
    function load(s) {
      s.tokens = [...messages[s.round]];
      s.pick = -1;
    }
    return {
      init() {
        const s=api.state;
        Object.assign(s,{round:0,errors:0,note:'Tap an adjacent opening and closing pair.'});
        load(s);
        api.controls([]);
      },
      tap(x,y) {
        const s=api.state;
        if(s.ended || y<186 || y>270 || x<12 || x>=348) return;
        const i=Math.floor((x-12)/56);
        if(i>=s.tokens.length) return;
        if(s.pick===i) {s.pick=-1;return;}
        if(s.pick<0) {s.pick=i;return;}
        const a=Math.min(i,s.pick), b=Math.max(i,s.pick);
        if(b===a+1 && pairs[s.tokens[a]]===s.tokens[b]) {
          s.tokens.splice(a,2);s.pick=-1;
          api.addScore(10);api.beep(540);
          s.note='Pair removed. Check the new neighbors.';
          if(!s.tokens.length) {
            s.round++;
            if(s.round===messages.length) {api.finish(true,'All four messages unwrapped.');return;}
            load(s);s.note='Next message!';
          }
        } else {
          s.errors++;s.pick=-1;s.note='Choose neighboring brackets in opening order.';
          api.beep(180);
          if(s.errors>=3) api.finish(false,'Three incorrect pairings.');
        }
      },
      timeout(){if(!api.state.ended) api.finish(false,'The delivery window closed.');},
      draw() {
        const s=api.state;
        base('#182737');
        T('BRACKET COURIER',180,30,22,'#f5e7ce');
        T('MESSAGE '+Math.min(s.round+1,4)+'/4    ERRORS '+s.errors+'/3',180,59,12,'#c4d5dc');
        R(18,92,324,218,'#263d50',16);
        T('MESSAGE STRIP',180,130,13,'#edca84');
        for(let i=0;i<s.tokens.length;i++) {
          const x=14+i*56;
          R(x,190,52,70,i===s.pick?'#92723c':'#39566b',9);
          T(s.tokens[i],x+26,225,28,'#fff0cf');
        }
        T('Tap two neighboring brackets',180,288,12,'#d1e0e5');
        T('Valid pairs: ( )   [ ]   { }',180,345,15,'#edca84');
        T(s.note,180,410,11,'#d1e0e5');
      }
    };
  });
})();
