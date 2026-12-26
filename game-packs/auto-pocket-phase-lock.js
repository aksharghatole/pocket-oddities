(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Phase Lock','puzzle','🔐',
    'Align a twelve-position lock using a limited number of turns.',
    'Tap +3 or +5 to rotate the pointer. Reach the gold target in exactly three turns. Reset freely before the third turn. Three failed attempts end the shift.'
  ], api => {
    const targets=[11,1,3];
    const {base,R,T,O,L}=api.art;
    function reset(s){s.pos=0;s.turns=0;s.note='Choose a turn.';}
    function turn(s,n){
      if(s.ended)return;
      s.pos=(s.pos+n)%12;s.turns++;
      if(s.turns<3){s.note='Choose the next turn.';return;}
      if(s.pos===targets[s.round]){
        api.addScore(20);api.beep(620);
        if(s.round===2){api.finish(true,'All locks aligned.');return;}
        s.round++;reset(s);s.note='Lock opened. Next dial.';
      }else{
        s.tries--;api.beep(220);s.note='Target missed.';
        if(!s.tries){api.finish(false,'The shift ended.');return;}
        reset(s);s.note='Target missed. Try again.';
      }
    }
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['+3','three',true],['+5','five'],['RESET','reset']]);},
      action(name){const s=api.state;if(s.ended)return;if(name==='three')turn(s,3);if(name==='five')turn(s,5);if(name==='reset')reset(s);},
      draw(){
        const s=api.state,cx=180,cy=222,r=112;
        base('#222b42');R(0,0,360,450,'#222b42');
        T('POCKET PHASE LOCK',180,28,17,'#f5d69b');
        T('LOCK '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c4dbe5');
        T('TARGET '+targets[s.round]+'   ·   TURN '+s.turns+' / 3',180,82,14,'#f5d69b');
        O(cx,cy,130,'#36455d');
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6-Math.PI/2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
          O(x,y,16,i===targets[s.round]?'#a87831':'#465975');
          T(String(i),x,y,12,'#ffffff');
        }
        const a=s.pos*Math.PI/6-Math.PI/2;
        L(cx,cy,cx+Math.cos(a)*83,cy+Math.sin(a)*83,'#66d8bf',5);
        O(cx,cy,10,'#66d8bf');T('POSITION '+s.pos,180,376,15,'#66d8bf');
        T(s.note,180,411,12,'#c4dbe5');
      }
    };
  });
})();
