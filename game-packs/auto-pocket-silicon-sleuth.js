/* Pocket Silicon Sleuth — inspect a wafer grid and locate the faulty die in each diagnostic scan. */
(() => {
  'use strict';
  window.PocketOddities.register(
    [
      'Pocket Silicon Sleuth',
      'puzzle',
      '🔬',
      'Inspect tiny chip dies, compare their signal traces, and isolate the single faulty component in each wafer scan.',
      'Each scan hides one faulty die among nine. Read the diagnostic clue, inspect the trace patterns, and tap the suspect die. Find all three faults before time runs out. Three wrong inspections end the lab shift.'
    ],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const U=api.colors;
      const scans=[
        {fault:4,type:'OPEN TRACE',clue:'Find the die with a severed signal trace.',detail:'OPEN'},
        {fault:2,type:'REVERSED DIODE',clue:'Find the die whose diode points against the signal.',detail:'DIODE'},
        {fault:6,type:'THERMAL HOTSPOT',clue:'Find the die overheating under load.',detail:'HOT'}
      ];
      function reset(s){
        Object.assign(s,{scan:0,errors:0,score:0,elapsed:0,remaining:95,ended:false,note:'Inspect all nine dies and isolate the fault.'});
      }
      function finish(won,message){
        if(api.state.ended)return;
        api.finish(won,message);
      }
      function inspect(index){
        const s=api.state;
        if(s.ended||index<0||index>8)return;
        if(index===scans[s.scan].fault){
          api.addScore(20);api.beep(660);s.scan++;
          if(s.scan===scans.length){
            finish(true,'All three faulty dies isolated. Wafer inspection passed!');
            return;
          }
          s.note='Fault isolated. Load the next wafer scan.';
        }else{
          s.errors++;api.beep(160);
          s.note='That die is healthy. Follow the diagnostic clue and inspect again.';
          if(s.errors>=3)finish(false,'Three healthy dies were flagged. The wafer batch was rejected.');
        }
      }
      function center(index){
        return {x:30+(index%3)*102+44,y:122+Math.floor(index/3)*88+34};
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['DIE 1','die-0'],['DIE 2','die-1'],['DIE 3','die-2'],
            ['DIE 4','die-3'],['DIE 5','die-4'],['DIE 6','die-5'],
            ['DIE 7','die-6'],['DIE 8','die-7'],['DIE 9','die-8'],
            ['RESTART','restart']
          ]);
        },
        action(name){
          if(name==='restart'){reset(api.state);return;}
          const match=/^die-([0-8])$/.exec(name);
          if(match)inspect(Number(match[1]));
        },
        tap(x,y){
          if(api.state.ended||x<30||x>336||y<122||y>386)return;
          const col=Math.floor((x-30)/102),row=Math.floor((y-122)/88);
          if(col>=0&&col<3&&row>=0&&row<3)inspect(row*3+col);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,95-s.elapsed);
          if(s.remaining<=0)finish(false,'The inspection window closed before all three faults were isolated.');
        },
        timeout(){finish(false,'The inspection window closed before all three faults were isolated.');},
        draw(){
          const s=api.state,scan=scans[Math.min(s.scan,scans.length-1)];
          base('#101c32');R(0,0,360,450,'#101c32');
          T('SILICON SLEUTH',180,25,21,U.mint);
          T('WAFER SCAN '+Math.min(s.scan+1,3)+'/3',88,53,10,U.white);
          T('ERRORS '+s.errors+'/3',272,53,10,s.errors?U.pink:U.white);
          R(20,70,320,43,'#1e3550',9);
          T(scan.clue,180,91,11,U.yellow);
          for(let i=0;i<9;i++){
            const p=center(i),x=30+(i%3)*102,y=122+Math.floor(i/3)*88;
            R(x,y,88,72,'#1c3852',8);
            R(x+7,y+7,74,58,'#244862',5);
            L(x+13,y+20,x+34,y+20,'#8acdbd',2);
            L(x+54,y+20,x+75,y+20,'#8acdbd',2);
            L(x+13,y+52,x+75,y+52,'#668da9',2);
            R(x+34,y+27,20,18,'#426b86',3);
            O(p.x,p.y+1,4,'#b8eadb');
            if(i===scan.fault){
              if(scan.detail==='OPEN'){
                R(x+34,y+16,20,8,'#1c3852');
                L(x+34,y+20,x+39,y+20,U.yellow,3);
                L(x+49,y+20,x+54,y+20,U.yellow,3);
                L(x+42,y+13,x+47,y+27,U.pink,2);
              }else if(scan.detail==='DIODE'){
                T('←',p.x,p.y,22,U.pink);
                T('REV',p.x,p.y+23,7,U.yellow);
              }else{
                O(p.x,p.y,13,'#f06c62');
                O(p.x,p.y,7,'#ffd17d');
                S(p.x,p.y,17,'#f58d65',2);
              }
            }else{
              T('D'+(i+1),p.x,p.y+1,8,'#d5e8ef');
            }
            T('DIE '+(i+1),p.x,y+64,7,U.muted);
          }
          R(20,395,320,32,'#1e3550',8);
          T(scan.type+'  ·  '+s.score+' PTS  ·  '+Math.ceil(s.remaining)+'s',180,411,10,U.white);
          T(s.note,180,440,8,U.mint);
        }
      };
    }
  );
})();
