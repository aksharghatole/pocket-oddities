(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Set Sorting','puzzle','🔷',
    'Sort tokens into two overlapping collections.',
    'Each token has two properties. Tap the matching region: left only, both, right only, or neither. Sort three trays. Three wrong placements end the game.'
  ], api => {
    const trays = [
      {left:'Blue', right:'Round', tokens:[['Blue','Round'],['Red','Square'],['Blue','Square'],['Red','Round']]},
      {left:'Large', right:'Striped', tokens:[['Small','Striped'],['Large','Striped'],['Small','Plain'],['Large','Plain']]},
      {left:'Gold', right:'Star', tokens:[['Gold','Star'],['Silver','Star'],['Gold','Moon'],['Silver','Moon']]}
    ];
    const {base,R,T}=api.art;
    function load(s){s.index=0;s.note='Choose where this token belongs.';}
    function region(tray,token){
      const l=token[0]===tray.left,r=token[1]===tray.right;
      return l?(r?1:0):(r?2:3);
    }
    function choose(i){
      const s=api.state;if(s.ended)return;
      const tray=trays[s.round];
      if(i!==region(tray,tray.tokens[s.index])){
        s.errors++;s.note='Wrong region. Check both properties.';api.beep(180);
        if(s.errors>=3)api.finish(false,'Three tokens misplaced.');
        return;
      }
      api.addScore(5);api.beep(600);s.index++;
      if(s.index===tray.tokens.length){
        if(s.round===trays.length-1){api.finish(true,'All trays sorted!');return;}
        s.round++;load(s);
      }else s.note='Correct. Next token!';
    }
    return {
      init(){const s=api.state;s.round=0;s.errors=0;load(s);api.controls([['LEFT','left'],['BOTH','both'],['RIGHT','right'],['NEITHER','neither']]);},
      action(name){const i=['left','both','right','neither'].indexOf(name);if(i>=0)choose(i);},
      draw(){
        const s=api.state,tray=trays[s.round],token=tray.tokens[s.index]??['Done',''];
        base('#223348');T('POCKET SET SORTING',180,30,18,'#ffe0a3');
        T('TRAY '+(s.round+1)+'/3   ERRORS '+s.errors+'/3',180,60,12,'#c5dce3');
        R(38,86,284,54,'#354b63',9);
        T(token.join(' · '),180,113,18,'#ffffff');
        T(tray.left,110,169,15,'#81d6bd');T(tray.right,250,169,15,'#f4bd80');
        R(40,185,180,140,'#377968',25);
        R(140,185,180,140,'#a36b39',25);
        R(140,185,80,140,'#718050',10);
        T('LEFT',88,255,13,'#ffffff');T('BOTH',180,255,13,'#ffffff');T('RIGHT',270,255,13,'#ffffff');
        T('NEITHER = outside both',180,353,13,'#c5dce3');
        T(s.note,180,409,12,'#ffe0a3');
      }
    };
  });
})();
