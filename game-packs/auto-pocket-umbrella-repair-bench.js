/* Pocket Umbrella Repair Bench — repair three storm-worn umbrellas in the right tool order. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Umbrella Repair Bench','puzzle','☂️','Restore three battered umbrellas by choosing the correct repair tools in sequence.','Read each repair ticket and use the tools in the correct order: straighten bent ribs, fit a runner, set canopy tension, or patch a leak. Complete all three repairs for 60 points. Three wrong tool choices or the 105-second workshop timer ends the shift.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const tickets=[
        {name:'CITY PARASOL',fault:'BENT RIB + LOOSE RUNNER + PINHOLE',clue:'A bent spoke has jammed the slider; seal the tiny canopy leak last.',steps:['ribs','runner','patch'],accent:'#f2b56b'},
        {name:'STORM WALKER',fault:'JAMMED RUNNER + SLACK CANOPY + CROOKED RIB',clue:'Free the runner first, tension the canopy, then straighten the spoke.',steps:['runner','tension','ribs'],accent:'#83c5ff'},
        {name:'GARDEN SHADE',fault:'CANOPY LEAK + CROOKED RIB + SLACK CANOPY',clue:'Patch the fabric first, straighten the rib, then set the final tension.',steps:['patch','ribs','tension'],accent:'#91e0b2'}
      ];
      const tools={ribs:'STRAIGHTEN RIBS',runner:'FIT RUNNER',tension:'SET TENSION',patch:'PATCH CANOPY'};
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=105;s.level=1;
        s.ticket=0;s.step=0;s.mistakes=0;
        s.note='Choose the first repair tool shown by the ticket clues.';
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.ticket>=tickets.length)return;
        if(name==='restart'){reset(s);return;}
        if(!Object.prototype.hasOwnProperty.call(tools,name))return;
        const ticket=tickets[s.ticket];
        if(name!==ticket.steps[s.step]){
          s.mistakes++;s.step=0;
          s.note='Wrong tool. Re-check the repair order · '+s.mistakes+'/3';
          api.beep(155);
          if(s.mistakes>=3)api.finish(false,'Three repair attempts went wrong. The workshop shift is over.');
          return;
        }
        s.step++;
        api.beep(520+s.step*90);
        if(s.step===ticket.steps.length){
          api.addScore(20);
          if(s.ticket===tickets.length-1){
            api.finish(true,'All three umbrellas are weather-ready. Excellent workshop work!');
            return;
          }
          s.ticket++;s.level=s.ticket+1;s.step=0;
          s.note='Repair complete. Read the next umbrella ticket.';
        }else{
          s.note=tools[name]+' complete · '+s.step+'/3. Continue the repair.';
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['STRAIGHTEN RIBS','ribs',true],
            ['FIT RUNNER','runner',true],
            ['SET TENSION','tension',true],
            ['PATCH CANOPY','patch',true],
            ['RESTART','restart',true]
          ]);
        },
        action,
        timeout(){
          if(!api.state.ended)api.finish(false,'The repair shop closed before all three umbrellas were restored.');
        },
        draw(){
          const s=api.state,t=tickets[Math.min(s.ticket,tickets.length-1)];
          base('#172333');R(0,0,360,450,'#172333');
          T('UMBRELLA REPAIR BENCH',180,30,17,U.yellow);
          T('TICKET '+(s.ticket+1)+' / 3 · '+t.name,180,56,11,U.mint);
          R(25,77,310,92,'#263a50',12);
          T('FAULTS: '+t.fault,180,101,9,t.accent);
          T(t.clue,180,128,9,U.white);
          O(180,245,74,'#314b64');
          O(180,245,62,t.accent);
          O(180,245,51,'#263a50');
          for(let i=0;i<8;i++){
            const a=(-Math.PI/2)+(Math.PI*2*i/8);
            L(180,245,180+Math.cos(a)*68,245+Math.sin(a)*68,'#e7edf4',3);
          }
          O(180,245,9,U.yellow);
          L(180,253,180,315,'#d7e3ef',5);
          R(37,337,286,37,'#263a50',9);
          R(43,343,Math.max(0,274*(s.step/3)),25,t.accent,6);
          T('REPAIR STEPS '+s.step+'/3',180,362,10,U.white);
          T('SCORE '+s.score+' · MISSES '+s.mistakes+'/3 · '+Math.ceil(s.t)+'s',180,394,10,U.muted);
          T(s.note,180,428,9,U.white);
        }
      };
    }
  );
})();