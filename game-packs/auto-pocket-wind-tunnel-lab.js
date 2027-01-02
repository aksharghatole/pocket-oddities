/* Pocket Wind Tunnel Lab — tune an airfoil across three controlled wind-tunnel runs. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wind Tunnel Lab','strategy','🛩️','Tune three experimental airfoils in a miniature wind tunnel.','Adjust angle of attack and flap setting, then run the tunnel. Match the target lift and drag readings exactly for each test wing. Three clean runs earn 60 points; three failed tests or the 105-second timer end the session.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const wings=[
        {name:'TRAINING GLIDER',angle:4,flap:1,lift:11,drag:6,accent:'#8bd6ff'},
        {name:'COURIER WING',angle:7,flap:2,lift:20,drag:11,accent:'#f4c36d'},
        {name:'RACER WING',angle:9,flap:0,lift:18,drag:9,accent:'#c5a5ff'}
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=105;s.level=1;
        s.wing=0;s.angle=6;s.flap=1;s.mistakes=0;
        s.note='Set the wing, then run the tunnel.';
      }
      function action(name){
        const s=api.state;
        if(s.ended||s.wing>=wings.length)return;
        if(name==='angle-down')s.angle=Math.max(0,s.angle-1);
        else if(name==='angle-up')s.angle=Math.min(12,s.angle+1);
        else if(name==='flap-down')s.flap=Math.max(0,s.flap-1);
        else if(name==='flap-up')s.flap=Math.min(3,s.flap+1);
        else if(name==='test'){
          const target=wings[s.wing];
          const lift=s.angle*2+s.flap*3;
          const drag=s.angle+s.flap*2;
          if(lift!==target.lift||drag!==target.drag){
            s.mistakes++;s.note='Test outside the envelope · '+s.mistakes+'/3';
            api.beep(155);
            if(s.mistakes>=3)api.finish(false,'Three tunnel tests missed their target. Rebuild the wing and try again.');
            return;
          }
          api.addScore(20);api.beep(680);
          if(s.wing===wings.length-1){api.finish(true,'All three airfoils passed the tunnel. Excellent engineering!');return;}
          s.wing++;s.level=s.wing+1;s.angle=6;s.flap=1;
          s.note='Clean airflow! Next experimental wing loaded.';
        }
      }
      return {
        init(){reset(api.state);api.controls([
          ['ANGLE −','angle-down',true],['ANGLE +','angle-up',true],
          ['FLAP −','flap-down',true],['FLAP +','flap-up',true],
          ['RUN TUNNEL','test',true]
        ]);},
        action,
        timeout(){if(!api.state.ended)api.finish(false,'The wind-tunnel session ended before all three wings passed.');},
        draw(){
          const s=api.state,w=wings[Math.min(s.wing,wings.length-1)];
          base('#142638');R(0,0,360,450,'#142638');
          T('POCKET WIND TUNNEL LAB',180,31,19,U.yellow);
          T('WING '+(s.wing+1)+' / 3 · '+w.name,180,57,11,U.mint);
          R(24,76,312,65,'#263f55',11);
          T('TARGET LIFT '+w.lift+'  ·  TARGET DRAG '+w.drag,180,101,13,w.accent);
          T('ANGLE OF ATTACK '+s.angle+'°   ·   FLAP '+s.flap,180,124,11,U.white);
          R(24,157,312,168,'#1c3549',12);
          for(let i=0;i<7;i++)L(35+i*48,174,35+i*48,307,'#31536a',1);
          for(let i=0;i<4;i++)L(34,182+i*39,326,182+i*39,'#31536a',1);
          for(let i=0;i<5;i++){
            const y=193+i*25;
            L(40,y,92,y,'#8bd6ff',2);L(83,y-5,92,y,'#8bd6ff',2);L(83,y+5,92,y,'#8bd6ff',2);
            L(268,y,320,y,'#8bd6ff',2);L(268,y,277,y-5,'#8bd6ff',2);L(268,y,277,y+5,'#8bd6ff',2);
          }
          const a=s.angle*Math.PI/180;
          const x1=83,y1=247,x2=277,y2=247-Math.tan(a)*194;
          L(x1,y1,x2,y2,w.accent,7);
          L(x1+12,y1+13,x2-5,y2+13,'#d4e5ef',2);
          O(180,247,5,U.white);
          R(28,340,304,72,'#263f55',10);
          T('ANGLE '+s.angle+'°  ·  FLAP '+s.flap,180,360,13,U.white);
          T('LIFT '+(s.angle*2+s.flap*3)+'  /  DRAG '+(s.angle+s.flap*2),180,382,12,U.mint);
          T('SCORE '+s.score+'  ·  MISSES '+s.mistakes+'/3  ·  '+Math.ceil(s.t)+'s',180,401,9,U.muted);
          T(s.note,180,434,9,U.white);
        }
      };
    }
  );
})();
