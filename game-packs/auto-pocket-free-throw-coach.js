/* Pocket Free-Throw Coach — tune release angle and power for three different shots. */
(() => {
  'use strict';
  const drills = [
    { name:'SHORT CORNER', angle:42, power:6, cue:'A compact arc from the short corner.' },
    { name:'TOP OF THE KEY', angle:48, power:8, cue:'Clear the front rim with a higher release.' },
    { name:'DEEP FREE THROW', angle:36, power:9, cue:'A flatter, stronger release carries to the far hoop.' }
  ];
  window.PocketOddities.register(
    ['Pocket Free-Throw Coach','strategy','🏀','Tune release angle and power to sink three basketball shots.','Read each court cue, adjust your release angle and shot power, then shoot. Match both values to swish the ball. Three misses end the practice; complete all three shots for a perfect score.'],
    api => {
      const {base,R,O,S,L,T}=api.art, c=api.colors;
      function reset(){
        Object.assign(api.state,{score:0,round:0,misses:0,elapsed:0,t:100,ended:false,angle:40,power:5,feedback:'',note:'Set the release angle and power, then shoot.'});
      }
      function shoot(){
        const s=api.state;if(s.ended)return;
        const d=drills[s.round];
        if(s.angle===d.angle&&s.power===d.power){
          api.addScore(20);api.beep(640+s.round*80);
          s.feedback='SWISH!  +20';s.round++;
          if(s.round===drills.length){api.finish(true,'Three clean shots. You have earned the free-throw badge!');return;}
          s.angle=40;s.power=5;s.note='Next court: '+drills[s.round].cue;
        }else{
          s.misses++;s.feedback=s.angle!==d.angle?'ANGLE IS OFF':'POWER IS OFF';
          s.note=d.cue;api.beep(150);
          if(s.misses>=3)api.finish(false,'Three shots missed. Reset your stance and try another practice set.');
        }
      }
      return {
        init(){
          reset();
          api.controls([
            ['ANGLE −','angle-down'],['ANGLE +','angle-up'],
            ['POWER −','power-down'],['POWER +','power-up'],
            ['SHOOT','shoot',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended)return;
          if(name==='angle-down')s.angle=Math.max(30,s.angle-1);
          if(name==='angle-up')s.angle=Math.min(60,s.angle+1);
          if(name==='power-down')s.power=Math.max(3,s.power-1);
          if(name==='power-up')s.power=Math.min(10,s.power+1);
          if(name==='shoot')shoot();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,100-s.elapsed);
          if(s.t<=0)api.finish(false,'Practice time is over. Come back for another shooting session.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'Practice time is over. Come back for another shooting session.');},
        draw(){
          const s=api.state,d=drills[Math.min(s.round,drills.length-1)];
          base('#18283b');
          T('FREE-THROW COACH',180,32,21,c.yellow);
          T('SHOT '+Math.min(s.round+1,3)+' / 3  ·  MISSES '+s.misses+'/3',180,59,12,c.white);
          T(d.name,180,88,15,c.mint);
          R(24,105,312,242,'#284b45',16);
          R(35,116,290,220,'#b87a4c',10);
          L(180,118,180,335,'#e6bd91',1);
          // Backboard, rim and net.
          R(246,145,8,54,'#e8f1f5',3);
          L(220,173,273,173,'#ffffff',4);
          S(247,178,17,'#fff0c0',2);
          L(231,180,239,197,'#f4d8b0',1);L(263,180,255,197,'#f4d8b0',1);
          // Release trajectory preview responds to the two controls.
          const rad=s.angle*Math.PI/180, reach=65+s.power*11, lift=26+s.angle*2.4;
          let px=80,py=295;
          for(let i=1;i<=12;i++){
            const q=i/12,nx=80+reach*q,ny=295-lift*Math.sin(Math.PI*q)-s.power*5*q;
            L(px,py,nx,ny,'#ffe7a4',2);px=nx;py=ny;
          }
          O(80,295,10,'#d96b37');O(77,292,3,'#f5c58d');
          T('ANGLE  '+s.angle+'°',98,374,13,c.white);
          T('POWER  '+s.power+'/10',260,374,13,c.white);
          R(24,391,312,34,'#203a50',9);
          T(s.feedback||s.note,180,408,10,s.feedback.startsWith('SWISH')?c.mint:c.white);
          T('TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,442,12,c.yellow);
        }
      };
    }
  );
})();