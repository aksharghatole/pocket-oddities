/* Pocket Cricket Field Captain — set a three-player field to counter each batter's scoring pattern. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Cricket Field Captain','strategy','🏏','Read the batter, choose a bowling line, and position three fielders to close the scoring gaps.','Each batter has a scoring habit. Tap three field positions, choose OFF, MIDDLE, or LEG line, then SET FIELD. Correct plans earn 20 points. Three exposed fields end the innings.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const U=api.colors;
      const spots=[
        {name:'SLIP',x:82,y:168},
        {name:'POINT',x:126,y:112},
        {name:'COVER',x:234,y:112},
        {name:'MID-ON',x:278,y:168},
        {name:'DEEP SQUARE',x:238,y:310},
        {name:'FINE LEG',x:88,y:310}
      ];
      const innings=[
        {name:'OFF-SIDE DRIVE',clue:'The batter opens the face and drives square through the off side.',line:'off',field:[0,1,2]},
        {name:'THE PULL SHOT',clue:'A short ball invites a hard pull across the leg side.',line:'middle',field:[3,4,5]},
        {name:'LATE GLANCE',clue:'The batter waits late and steers the ball behind square.',line:'leg',field:[0,4,5]}
      ];
      function reset(s){
        s.score=0;s.t=110;s.elapsed=0;s.inning=0;s.errors=0;s.selected=[];
        s.line='';s.note='Read the batter. Place three fielders and choose a line.';
        s.ended=false;s.won=false;
      }
      function finish(s,won,message){
        if(s.ended)return;
        s.ended=true;s.won=won;api.finish(won,message);
      }
      function setField(s){
        if(s.selected.length!==3){s.note='Choose exactly three fielders before setting the field.';return;}
        const target=innings[s.inning];
        const a=[...s.selected].sort((x,y)=>x-y).join(',');
        const b=[...target.field].sort((x,y)=>x-y).join(',');
        if(s.line===target.line&&a===b){
          api.addScore(20);api.beep(680);s.inning++;
          if(s.inning===innings.length){finish(s,true,'Three smart fields. The batting side found no gaps!');return;}
          s.selected=[];s.line='';s.note='Well set. Read the next batter and reset your field.';
        }else{
          s.errors++;api.beep(165);
          if(s.errors>=3){finish(s,false,'Three scoring gaps exposed. The innings got away from you.');return;}
          s.note='The batter found a gap. Adjust the field and bowling line. '+s.errors+'/3 errors.';
        }
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([
            ['OFF LINE','off'],['MIDDLE LINE','middle'],['LEG LINE','leg'],
            ['SET FIELD','set'],['CLEAR FIELD','clear'],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='off'||name==='middle'||name==='leg'){s.line=name;s.note='Bowling line: '+name.toUpperCase()+'. Finish the three-player field.';}
          else if(name==='clear'){s.selected=[];s.note='Field cleared. Choose three new positions.';}
          else if(name==='set')setField(s);
        },
        tap(x,y){
          const s=api.state;if(s.ended)return;
          const index=spots.findIndex(p=>Math.hypot(p.x-x,p.y-y)<=29);
          if(index<0)return;
          if(s.selected.includes(index))s.selected=s.selected.filter(v=>v!==index);
          else if(s.selected.length<3)s.selected.push(index);
          s.note=s.selected.length+'/3 fielders placed.';
        },
        timeout(){finish(api.state,false,'The fielding captain ran out of time.');},
        draw(){
          const s=api.state,inning=innings[Math.min(s.inning,innings.length-1)];
          base('#102c2a');R(0,0,360,450,'#102c2a');
          T('FIELD CAPTAIN',180,29,21,U.yellow);
          T('PLAN '+Math.min(s.inning+1,3)+' / 3',91,58,11,U.mint);
          T('ERRORS '+s.errors+' / 3',270,58,11,s.errors?U.pink:U.white);
          R(20,76,320,77,'#1b4038',12);
          T(inning.name,180,98,14,U.white);
          T(inning.clue,180,121,10,U.muted);
          T('TAP FIELD POSITIONS · '+s.selected.length+'/3',180,142,9,U.yellow);
          O(180,238,144,'#28634b');
          O(180,238,135,'#347a55');
          O(180,238,50,'#b9a36c');
          R(165,207,30,62,'#e5d5a7',4);
          L(180,208,180,268,'#796747',2);
          O(180,238,5,'#f7e8c1');
          spots.forEach((p,i)=>{
            const selected=s.selected.includes(i);
            O(p.x,p.y,selected?18:14,selected?U.yellow:'#d9e7d1');
            O(p.x,p.y,selected?7:5,selected?'#244235':'#52745a');
            T(p.name,p.x,p.y+(p.y<200?-23:27),8,selected?U.yellow:U.white);
          });
          R(22,379,316,47,'#1b4038',11);
          T('LINE: '+(s.line?s.line.toUpperCase():'NOT SET')+'  ·  SCORE '+s.score,180,397,11,U.white);
          T(s.note,180,416,9,U.mint);
          if(s.ended){
            R(45,182,270,78,'#0b211f',12);
            T(s.won?'INNINGS CONTROLLED':'INNINGS LOST',180,210,17,s.won?U.mint:U.pink);
            T(s.inning+' smart fields · '+s.errors+' errors',180,237,11,U.white);
          }
        }
      };
    }
  );
})();
