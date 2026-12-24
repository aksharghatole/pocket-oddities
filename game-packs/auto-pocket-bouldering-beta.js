/* Pocket Bouldering Beta — read grip calls and climb three routes without burning out. */
(() => {
  'use strict';
  const routes = [
    { name:'THE OVERHANG', moves:[
      {grip:'H',min:2,safe:1,holds:[['F',3],['H',2],['H',1]]},
      {grip:'F',min:2,safe:1,holds:[['H',3],['F',2],['F',1]]},
      {grip:'H',min:3,safe:2,holds:[['H',2],['F',3],['H',3]]},
      {grip:'F',min:2,safe:1,holds:[['F',1],['F',2],['H',3]]},
      {grip:'H',min:2,safe:2,holds:[['H',1],['F',3],['H',2]]}
    ]},
    { name:'THE ARETE', moves:[
      {grip:'H',min:3,safe:2,holds:[['F',3],['H',2],['H',3]]},
      {grip:'F',min:2,safe:0,holds:[['F',2],['H',3],['F',1]]},
      {grip:'H',min:2,safe:1,holds:[['H',1],['H',2],['F',3]]},
      {grip:'F',min:3,safe:2,holds:[['H',3],['F',2],['F',3]]},
      {grip:'H',min:2,safe:0,holds:[['H',2],['F',3],['H',1]]}
    ]},
    { name:'THE FINAL FACE', moves:[
      {grip:'H',min:2,safe:0,holds:[['H',2],['F',1],['F',3]]},
      {grip:'F',min:3,safe:1,holds:[['H',3],['F',3],['H',1]]},
      {grip:'H',min:2,safe:2,holds:[['F',3],['F',1],['H',2]]},
      {grip:'F',min:2,safe:0,holds:[['F',2],['H',3],['F',1]]},
      {grip:'H',min:3,safe:1,holds:[['H',1],['H',3],['F',3]]}
    ]}
  ];
  window.PocketOddities.register([
    'Pocket Bouldering Beta','strategy','🧗',
    'Read a climbing wall, choose holds that meet each grip call, and top out on three routes.',
    'Each move calls for a hand (H) or foot (F) hold with a minimum strength. Pick LEFT, CENTER, or RIGHT only when its hold matches both clues. Stronger holds cost less stamina. Chalk up once per route to recover grip. Three falls or an empty stamina bar ends the session.'
  ], api => {
    const {base,R,O,T}=api.art;
    function reset(s){Object.assign(s,{route:0,step:0,score:0,falls:0,stamina:11,chalked:false,elapsed:0,remaining:120,ended:false,note:'Read the grip call, then choose a matching hold.'});}
    function finish(won,message){if(!api.state.ended)api.finish(won,message);}
    function action(name){
      const s=api.state;
      if(name==='restart'){reset(s);return;}
      if(s.ended)return;
      if(name==='chalk'){
        if(!s.chalked){s.stamina=Math.min(12,s.stamina+2);s.chalked=true;s.note='Chalk applied. Grip recovered by two.';api.beep(520);}
        else s.note='Your chalk bag is empty for this route.';
        return;
      }
      const lane={left:0,center:1,right:2}[name];
      if(lane===undefined)return;
      const route=routes[s.route],move=route.moves[s.step],hold=move.holds[lane];
      if(hold[0]!==move.grip||hold[1]<move.min){
        s.falls++;s.stamina=Math.max(0,s.stamina-1);
        s.note='Slip! Need '+move.grip+move.min+'. That hold was '+hold[0]+hold[1]+'.';
        api.beep(135);
        if(s.falls>=3)finish(false,'Three falls. The climbing session is over.');
        else if(s.stamina<=0)finish(false,'Your grip gave out before the top.');
        return;
      }
      s.stamina-=Math.max(1,4-hold[1]);api.addScore(4);api.beep(430+hold[1]*90);s.step++;
      if(s.stamina<=0&&s.step<route.moves.length){finish(false,'Your grip gave out before the top.');return;}
      if(s.step===route.moves.length){
        s.route++;
        if(s.route===routes.length){finish(true,'Three clean ascents. You topped out every route!');return;}
        s.step=0;s.stamina=11;s.chalked=false;s.note='Route topped out! New wall, fresh grip.';
      }else s.note='Good hold. '+(route.moves.length-s.step)+' moves to the top.';
    }
    return {
      init(){reset(api.state);api.controls([['LEFT HOLD','left',true],['CENTER HOLD','center',true],['RIGHT HOLD','right',true],['CHALK UP','chalk',true],['RESTART','restart']]);},
      action,
      tap(x,y){if(y>=120&&y<=320)action(x<120?'left':x<240?'center':'right');},
      update(dt){const s=api.state;if(s.ended)return;s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,120-s.elapsed);if(s.remaining<=0)finish(false,'The climbing gym closed before you topped out.');},
      timeout(){finish(false,'The climbing gym closed before you topped out.');},
      draw(){
        const s=api.state,route=routes[Math.min(s.route,routes.length-1)],move=route.moves[Math.min(s.step,route.moves.length-1)];
        base('#17252b');R(0,0,360,450,'#17252b');
        T('POCKET BOULDERING BETA',180,25,17,'#f2e8d5');
        T('ROUTE '+Math.min(s.route+1,3)+'/3 · '+route.name,180,49,10,'#9fc9c2');
        T('SCORE '+s.score+'   FALLS '+s.falls+'/3   '+Math.ceil(s.remaining)+'s',180,69,10,'#e9c77b');
        R(26,82,308,31,'#263b40',8);
        T('NEXT GRIP: '+(move.grip==='H'?'HAND':'FOOT')+' · MIN STRENGTH '+move.min,180,102,10,'#f2e8d5');
        R(24,121,312,190,'#24363a',12);
        route.moves.forEach((row,index)=>{
          const y=140+index*34,current=index===s.step;
          if(current)R(31,y-13,298,28,'#39534f',7);
          row.holds.forEach((hold,lane)=>{
            const x=79+lane*101,color=hold[0]==='H'?'#e4a86d':'#79b9d1';
            O(x,y,12+hold[1]*2,current?'#f4e5c8':'#17252b');
            O(x,y,9+hold[1],color);T(hold[0]+hold[1],x,y+4,9,'#17252b');
            if(index<s.step)T('✓',x+23,y+4,12,'#a9d9a5');
          });
        });
        T('GRIP',55,337,9,'#9fc9c2');R(91,328,210,15,'#35474b',7);
        R(91,328,210*(s.stamina/12),15,'#e4a86d',7);T(s.stamina+'/12',310,339,9,'#f2e8d5');
        T(s.chalked?'CHALK BAG EMPTY':'CHALK BAG READY',180,365,9,'#9fc9c2');
        T(s.note,180,408,9,'#f2e8d5');T('H = HAND HOLD · F = FOOT HOLD · HIGHER = STRONGER',180,433,8,'#9fc9c2');
      }
    };
  });
})();
