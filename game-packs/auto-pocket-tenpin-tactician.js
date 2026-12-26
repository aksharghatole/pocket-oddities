/* Pocket Tenpin Tactician — read the lane, tune your line and power, then clear the rack. */
(() => {
  'use strict';
  const frames = [
    { name:'FRAME ONE', aim:0, power:2, clue:'CENTER POCKET · FIRM ROLL' },
    { name:'FRAME TWO', aim:-1, power:3, clue:'LEFT POCKET · HARD ROLL' },
    { name:'FRAME THREE', aim:1, power:1, clue:'RIGHT POCKET · SOFT ROLL' }
  ];
  const aimNames=['FAR LEFT','LEFT','CENTER','RIGHT','FAR RIGHT'];
  const powerNames={1:'SOFT',2:'FIRM',3:'HARD'};
  const pinSpots=[[180,132],[164,151],[196,151],[148,170],[180,170],[212,170],[132,189],[164,189],[196,189],[228,189]];
  window.PocketOddities.register(
    ['Pocket Tenpin Tactician','strategy','🎳','Read three lane patterns, tune your aim and power, and clear every pin in a three-frame bowling challenge.','Use AIM LEFT / RIGHT and POWER − / + to set up each roll. Read the lane clue: center, left or right pocket, plus soft, firm or hard power. Roll once for a strike or use your second ball to collect a spare. Each frame is worth up to 20 points; three frames make a perfect 60. Three completely missed frames end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      function reset(s) {
        s.frame=0;s.rolls=0;s.aim=0;s.power=2;s.pins=10;s.faults=0;
        s.elapsed=0;s.remaining=120;s.ballActive=false;s.ballProgress=0;s.lastShot=null;
        s.note='Tune the line and power, then roll.';s.ended=false;s.t=120;
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function advance(points) {
        const s=api.state;
        api.addScore(points);
        s.frame++;s.rolls=0;s.pins=10;s.aim=0;s.power=2;
        if(s.frame>=frames.length) {
          finish(s.score>=40,s.score>=40?'Three frames played. The lane is yours!':'The pins stayed stubborn. Practice your pocket line and try again.');
          return;
        }
        s.note='Frame complete. Next: '+frames[s.frame].clue+'.';
      }
      function roll() {
        const s=api.state;
        if(s.ended||s.ballActive||s.frame>=frames.length||s.rolls>=2)return;
        s.rolls++;s.ballActive=true;s.ballProgress=0;
        s.lastShot={aim:s.aim,power:s.power};
        s.note='Ball away! Watch the pocket.';
        api.beep(300+s.power*80);
      }
      function resolveRoll() {
        const s=api.state,frame=frames[s.frame],shot=s.lastShot;
        const error=Math.abs(shot.aim-frame.aim)+Math.abs(shot.power-frame.power);
        const knocked=error===0?10:error===1?7:error===2?4:error===3?1:0;
        const actual=Math.min(s.pins,knocked);
        s.pins-=actual;s.ballActive=false;s.ballProgress=0;
        api.beep(actual?560+actual*18:145);
        if(s.pins===0) {
          if(s.rolls===1){s.note='STRIKE! Ten pins on the first ball.';advance(20);}
          else{s.note='SPARE! The second ball cleared the rack.';advance(15);}
          return;
        }
        if(s.rolls===1) {
          s.note=actual+' pins down. '+s.pins+' remain — adjust for the spare.';
          return;
        }
        const points=(10-s.pins)*2;
        if(points===0){s.faults++;s.note='GUTTER FRAME. No pins down. '+s.faults+'/3 missed frames.';}
        else s.note=points+' points this frame. Reset for the next rack.';
        if(s.faults>=3){finish(false,'Three frames missed completely. The lane is closed for tonight.');return;}
        advance(points);
      }
      function action(name) {
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended||s.ballActive||s.frame>=frames.length)return;
        if(name==='left')s.aim=Math.max(-3,s.aim-1);
        else if(name==='right')s.aim=Math.min(3,s.aim+1);
        else if(name==='power-down')s.power=Math.max(1,s.power-1);
        else if(name==='power-up')s.power=Math.min(3,s.power+1);
        else if(name==='roll')roll();
        else return;
        if(name!=='roll')s.note='Aim '+(s.aim>0?'+':'')+s.aim+' · '+powerNames[s.power]+' power.';
      }
      return {
        init(){
          reset(api.state);
          api.controls([['AIM LEFT','left',true],['AIM RIGHT','right',true],['POWER −','power-down'],['POWER +','power-up'],['ROLL','roll',true],['RESTART','restart']]);
        },
        action,
        tap(x,y){
          if(y>250&&y<390){if(x<90)action('left');else if(x<180)action('power-down');else if(x<270)action('power-up');else action('right');}
          else if(y>=390)roll();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          const step=Math.max(0,Math.min(.25,Number(dt)||0));
          s.elapsed+=step;s.remaining=Math.max(0,120-s.elapsed);
          if(s.ballActive){s.ballProgress=Math.min(1,s.ballProgress+step/0.8);if(s.ballProgress>=1)resolveRoll();}
          if(s.remaining<=0)finish(false,'Closing time! The final frame was not completed.');
        },
        timeout(){finish(false,'Closing time! The final frame was not completed.');},
        draw(){
          const s=api.state,frame=frames[Math.min(s.frame,frames.length-1)],p=Math.max(0,Math.min(1,s.ballProgress));
          base('#172b37');R(0,0,360,450,'#172b37');
          T('TENPIN TACTICIAN',180,27,20,'#f5e4c4');
          T('FRAME '+Math.min(s.frame+1,3)+' / 3   ·   SCORE '+s.score+'   ·   MISSED '+s.faults+'/3',180,51,10,'#b7d7d0');
          R(27,68,306,284,'#c8ad82',18);R(40,82,280,256,'#e5d0a7',12);
          for(let lane=0;lane<5;lane++)L(75+lane*52,91,75+lane*52,329,'#c4ad87',1);
          T(frame.name,180,99,10,'#4b4036');
          T(frame.clue,180,116,9,'#755b3e');
          for(let i=0;i<pinSpots.length;i++){
            const [x,y]=pinSpots[i];
            if(i<s.pins){O(x,y,8,'#fff8e9');R(x-3,y-2,6,9,'#dc6d62',2);O(x-2,y-4,2,'#ffffff');}
            else O(x,y,7,'#a89a80');
          }
          const aimX=180+s.aim*22;
          L(180,318,aimX,205,'#b48d5c',2);
          const ballY=315-p*105,ballX=180+s.aim*22*p;
          O(ballX,ballY,12,'#334a5d');O(ballX-4,ballY-4,3,'#e8f0ee');
          R(42,361,276,39,'#294451',9);
          T('AIM '+(s.aim>0?'+':'')+s.aim+' · '+aimNames[Math.max(0,Math.min(4,s.aim+2))],180,377,10,'#f3dfb8');
          T('POWER '+powerNames[s.power]+' · BALL '+Math.min(s.rolls+1,2)+'/2 · '+Math.ceil(s.remaining)+'s',180,392,9,'#b7d7d0');
          T(s.note,180,427,9,s.faults?'#f0a69b':'#f5e4c4');
        }
      };
    }
  );
})();
