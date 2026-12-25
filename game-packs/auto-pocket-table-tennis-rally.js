/* Pocket Table Tennis Rally — read the opponent's guard and return each ball on time. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Table Tennis Rally','reflex','🏓','Read the opponent’s court position, time your return, and place nine table-tennis shots into open lanes.','The opponent guards one lane on every ball. Wait until the ball enters the bright return window, then tap LEFT, CENTER, or RIGHT to send it into an open lane. Three missed or mistimed returns end the match. Complete three rallies for a perfect 60.'],
    api => {
      const rallies=[
        {name:'OPENING RALLY',guards:[1,0,2]},
        {name:'CROSS-COURT RALLY',guards:[2,1,0]},
        {name:'CHAMPIONSHIP POINT',guards:[0,2,1]}
      ];
      const lanes=['LEFT','CENTER','RIGHT'];
      let s;
      const guard=()=>rallies[s.rally].guards[s.ball];
      function finish(won,message){if(s&&!s.ended)api.finish(won,message);}
      function reset(){
        if(!s)return;
        Object.assign(s,{rally:0,ball:0,misses:0,hits:0,clean:0,score:0,remaining:100,
          phase:0,pause:0,awaiting:true,ended:false,
          note:'Watch the guard. Return when the ball reaches the bright zone.'});
      }
      function nextBall(){
        s.awaiting=false;s.pause=.38;s.ball++;
        if(s.ball===3){
          if(s.clean===3)api.addScore(2);
          s.rally++;
          if(s.rally===rallies.length){
            finish(true,'Nine returns landed. Match point — the table is yours!');
            return;
          }
          s.ball=0;s.clean=0;
          s.note='Rally won. The opponent is changing position.';
        }
      }
      function miss(message){
        if(!s||s.ended||!s.awaiting)return;
        s.misses++;s.clean=0;s.note=message+'  '+s.misses+'/3 misses.';
        api.beep(150);
        if(s.misses>=3){finish(false,'Three returns missed. The opponent takes the match.');return;}
        nextBall();
      }
      function strike(lane){
        if(!s||s.ended||!s.awaiting)return;
        if(s.phase<.42||s.phase>.94){miss('Mistimed! Hit while the ball is inside the bright return window.');return;}
        if(lane===guard()){miss('The opponent covered '+lanes[lane]+'. Aim for an open lane.');return;}
        s.hits++;s.clean++;api.addScore(6);api.beep(520+s.hits*18);
        s.note='Clean return to '+lanes[lane]+'. '+s.clean+'/3 in this rally.';
        nextBall();
      }
      function act(name){
        if(name==='restart'){reset();return;}
        if(s.ended)return;
        if(name==='left')strike(0);
        else if(name==='center')strike(1);
        else if(name==='right')strike(2);
      }
      function draw(){
        if(!s)return;
        const a=api.art,r=rallies[Math.min(s.rally,rallies.length-1)],g=r.guards[Math.min(s.ball,2)];
        a.base('#102b37');a.R(0,0,360,450,'#102b37');
        a.T('POCKET TABLE TENNIS',180,25,18,'#f5d88b');
        a.T(r.name+'  ·  '+Math.min(s.rally+1,3)+'/3',180,49,10,'#c6e8df');
        a.T('SCORE '+s.score+'   MISSES '+s.misses+'/3   '+Math.ceil(s.remaining)+'s',180,71,10,'#f3c5a0');
        a.R(27,91,306,250,'#236b65',12);
        a.R(43,108,274,216,'#2b8b7b',7);
        a.L(180,108,180,324,'#e8eadb',2);
        a.L(43,216,317,216,'#e8eadb',2);
        a.R(43,208,274,16,'#dce5d8',2);a.R(43,213,274,6,'#f7f0d8',1);
        a.R(48+g*88,112,84,26,'#163f49',6);
        a.T('GUARD: '+lanes[g],90+g*88,130,9,'#f5d88b');
        const bx=180+Math.sin(s.phase*Math.PI)*45,by=122+s.phase*176;
        a.L(180,132,bx,by,'#f5d88b',2);a.O(bx,by,9,'#fff4c8');a.O(bx-2,by-2,3,'#ffffff');
        a.R(42,355,276,12,'#355761',5);
        a.R(42+276*.42,355,276*.52,12,'#6ad8b0',5);
        a.O(42+276*Math.min(1,s.phase),361,7,'#f5d88b');
        a.T(s.phase>=.42&&s.phase<=.94?'RETURN NOW':'WAIT FOR THE BRIGHT WINDOW',180,389,11,s.phase>=.42&&s.phase<=.94?'#8ff0c7':'#f5d88b');
        a.T('BALL '+(s.ball+1)+'/3  ·  CLEAN '+s.clean+'/3',180,414,10,'#d8e9df');
        a.T(s.note,180,439,8,'#f4ead3');
      }
      return {
        init(){
          s=api.state;reset();
          api.controls([['RETURN LEFT','left',true],['RETURN CENTER','center',true],['RETURN RIGHT','right',true],['RESTART','restart']]);
        },
        draw,action:act,
        tap(x,y){if(!s||s.ended||y<345)return;strike(x<120?0:x<240?1:2);},
        update(dt){
          if(!s||s.ended)return;
          const step=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,s.remaining-step);
          if(s.remaining<=0){finish(false,'The match clock expired before the final rally.');return;}
          if(s.pause>0){s.pause=Math.max(0,s.pause-step);if(s.pause===0){s.phase=0;s.awaiting=true;}return;}
          if(!s.awaiting)return;
          s.phase+=step/1.9;
          if(s.phase>=1)miss('The ball passed your paddle.');
        },
        timeout(){finish(false,'The match clock expired before the final rally.');}
      };
    }
  );
})();