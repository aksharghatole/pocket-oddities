/* Pocket Timeline Detective — reconstruct three incidents from timestamped evidence. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Timeline Detective','puzzle','🕵️','Put four timestamped clues in chronological order to reconstruct each incident.','Read the four evidence cards, then tap them from earliest to latest. Use Undo to correct your last choice. Solve all three cases for 60 points. Three wrong choices or the 120-second case timer ends the investigation.'],
    api => {
      const {base,R,O,S,T,L}=api.art,U=api.colors;
      const cases=[
        {
          name:'THE MISSING MASTERPIECE',
          brief:'Rebuild the museum security timeline.',
          events:[
            {id:'a',time:'JAN 08 · 09:15',text:'The gallery alarm was installed.',rank:1},
            {id:'b',time:'JAN 12 · 14:20',text:'The portrait arrived on loan.',rank:2},
            {id:'c',time:'JAN 03 · 10:00',text:'The new collection was catalogued.',rank:0},
            {id:'d',time:'JAN 15 · 02:10',text:'A power interruption was logged.',rank:3}
          ]
        },
        {
          name:'THE HARBOR RESCUE',
          brief:'Reconstruct the coastguard response.',
          events:[
            {id:'a',time:'06:40',text:'The rescue buoy sent its signal.',rank:2},
            {id:'b',time:'06:10',text:'The rescue crew left the pier.',rank:0},
            {id:'c',time:'07:05',text:'The storm warning was lifted.',rank:3},
            {id:'d',time:'06:25',text:'Radio reported a vessel adrift.',rank:1}
          ]
        },
        {
          name:'THE LOCKED ARCHIVE',
          brief:'Find the sequence behind the sealed records room.',
          events:[
            {id:'a',time:'14:20',text:'A spare key was duplicated.',rank:2},
            {id:'b',time:'14:35',text:'The archive case was sealed.',rank:3},
            {id:'c',time:'14:05',text:'A visitor entered the reading room.',rank:0},
            {id:'d',time:'14:12',text:'The guard signed the access log.',rank:1}
          ]
        }
      ];
      const labels={a:'CLUE A',b:'CLUE B',c:'CLUE C',d:'CLUE D'};
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=120;s.level=1;
        s.caseIndex=0;s.order=[];s.mistakes=0;
        s.note='Tap the evidence cards from earliest to latest.';
      }
      function act(name){
        const s=api.state;
        if(s.ended)return;
        if(name==='restart'){reset(s);return;}
        if(name==='undo'){if(s.order.length)s.order.pop();s.note='Last clue removed. Continue the timeline.';return;}
        if(!['a','b','c','d'].includes(name))return;
        if(s.order.includes(name))return;
        const current=cases[s.caseIndex];
        const event=current.events.find(item=>item.id===name);
        const nextRank=s.order.length;
        if(!event||event.rank!==nextRank){
          s.mistakes++;s.order=[];
          s.note='That clue is out of sequence. Re-check the timestamps · '+s.mistakes+'/3';
          api.beep(160);
          if(s.mistakes>=3)api.finish(false,'Three timeline errors. The investigation has gone cold.');
          return;
        }
        s.order.push(name);
        api.beep(480+s.order.length*85);
        if(s.order.length===4){
          api.addScore(20);
          if(s.caseIndex===cases.length-1){
            api.finish(true,'All three timelines reconstructed. Case closed!');
            return;
          }
          s.caseIndex++;s.level=s.caseIndex+1;s.order=[];
          s.note='Timeline verified. Open the next case file.';
        }else{
          s.note='Correct. '+s.order.length+'/4 events placed in sequence.';
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['CLUE A','a',true],['CLUE B','b',true],['CLUE C','c',true],
            ['CLUE D','d',true],['UNDO','undo',true],['RESTART','restart',true]
          ]);
        },
        action:act,
        timeout(){
          if(!api.state.ended)api.finish(false,'The investigation clock ran out before the timelines were complete.');
        },
        draw(){
          const s=api.state,c=cases[Math.min(s.caseIndex,cases.length-1)];
          base('#172238');R(0,0,360,450,'#172238');
          T('TIMELINE DETECTIVE',180,29,19,U.yellow);
          T('CASE '+(s.caseIndex+1)+' / 3 · '+c.name,180,54,10,U.mint);
          T(c.brief,180,76,10,U.white);
          c.events.forEach((event,i)=>{
            const x=i%2===0?96:264,y=i<2?160:267;
            const chosen=s.order.includes(event.id);
            R(x-77,y-39,154,82,chosen?'#365b68':'#293c57',11);
            S(x,y,chosen?35:34,chosen?U.mint:'#627b9b',2);
            O(x-61,y-25,11,chosen?U.mint:'#536d8c');
            T(event.id.toUpperCase(),x-61,y-21,10,'#ffffff');
            T(event.time,x+5,y-19,9,U.yellow);
            T(event.text,x,y+8,8,U.white);
            if(chosen)T(String(s.order.indexOf(event.id)+1),x+61,y-25,11,U.mint);
          });
          R(28,366,304,26,'#293c57',7);
          R(33,371,Math.max(0,294*s.order.length/4),16,U.mint,5);
          T('TIMELINE '+s.order.length+'/4',180,383,9,'#172238');
          T('SCORE '+s.score+' · ERRORS '+s.mistakes+'/3 · '+Math.ceil(s.t)+'s',180,411,10,U.muted);
          T(s.note,180,437,9,U.white);
        }
      };
    }
  );
})();
