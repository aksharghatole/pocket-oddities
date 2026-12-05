/* Pocket Venus Flytrap — snap at flies, stay still for the harmless garden visitors. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Venus Flytrap','reflex','🪴','Feed a tiny flytrap without snapping at its garden guests.','Tap SNAP for a fly. Tap WAIT for a moth or wasp. Catch five flies; three wrong reactions end the round.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const visitors=[
        {kind:'fly',icon:'✦',color:'#ffe082'},
        {kind:'wasp',icon:'⚡',color:'#ffd15b'},
        {kind:'fly',icon:'✦',color:'#ffe082'},
        {kind:'moth',icon:'◈',color:'#d9c0ff'},
        {kind:'fly',icon:'✦',color:'#ffe082'},
        {kind:'wasp',icon:'⚡',color:'#ffd15b'},
        {kind:'fly',icon:'✦',color:'#ffe082'},
        {kind:'fly',icon:'✦',color:'#ffe082'}
      ];
      function react(snap) {
        const s=api.state;
        if(s.ended)return;
        const v=visitors[s.index], correct=snap===(v.kind==='fly');
        if(correct) {
          if(snap){s.caught++;api.addScore(20);api.beep(540+s.caught*45);s.note='A fly snack! '+s.caught+'/5.';}
          else {api.addScore(5);s.note='Good restraint. '+v.kind+' is harmless.';}
        } else {
          s.misses++;api.beep(150);s.note='Wrong reaction · '+s.misses+'/3.';
          if(s.misses>=3){api.finish(false,'Too many guests were snapped or too many flies escaped.');return;}
        }
        s.index++;
        if(s.index===visitors.length) {
          if(s.caught===5)api.finish(true,'Five flies caught, and every guest left unharmed!');
          else api.finish(false,'The garden closed before five flies were caught.');
        }
      }
      return {
        init() {
          const s=api.state;
          s.t=50;s.index=0;s.caught=0;s.misses=0;s.note='Snap only when the visitor is a fly.';
          api.controls([['SNAP','snap',true],['WAIT','wait',true]]);
        },
        action(name){if(name==='snap')react(true);if(name==='wait')react(false);},
        timeout(){if(!api.state.ended)api.finish(false,'The flytrap closed for the night.');},
        draw() {
          const s=api.state,v=visitors[Math.min(s.index,visitors.length-1)];
          base('#192a28');
          T('POCKET VENUS FLYTRAP',180,34,19,'#eff0c3');
          T('FLIES '+s.caught+'/5    WRONG '+s.misses+'/3',180,65,12,'#c7e5ce');
          R(35,103,290,232,'#29443b',20);
          L(180,305,180,236,'#4d996c',12);
          O(180,206,58,'#5eb47a');O(132,208,33,'#70c984');O(228,208,33,'#70c984');
          L(145,189,180,205,'#b7e98e',5);L(215,189,180,205,'#b7e98e',5);
          O(180,205,18,'#273a32');O(180,205,7,'#e9e8a6');
          R(103,303,154,25,'#9b624a',10);
          T('VISITOR '+(s.index+1)+' / 8',180,129,11,'#d3e7d6');
          O(180,163,22,v.color);T(v.icon,180,163,20,'#23353a');
          T(v.kind.toUpperCase(),180,244,13,v.color);
          T(s.note,180,374,11,'#eaf1e8');
          T('SNAP a fly · WAIT for moths and wasps',180,410,10,'#bfdbca');
        }
      };
    }
  );
})();
