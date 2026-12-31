/* Pocket Deep-Sea ROV Pilot — precise thruster and tether control for sample recovery. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Deep-Sea ROV Pilot','strategy','🤿','Pilot a tethered underwater ROV to three survey sites and recover samples without losing control.','Use the thrusters to line up with each glowing survey marker. Pay out or reel in the tether to match its safe length, then tap SAMPLE. Three recovered samples win; three bad approaches or running out of time end the dive.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const sites=[
        {x:165,y:200,tether:40,label:'CORAL ARCH'},
        {x:210,y:245,tether:55,label:'VENT GARDEN'},
        {x:180,y:175,tether:25,label:'GLASS SPONGE'}
      ];
      const move=5;
      function setControls(){
        api.controls([
          ['◀ LEFT','left'],['RIGHT ▶','right'],
          ['▲ UP','up'],['▼ DOWN','down'],
          ['PAY OUT +','out'],['REEL IN −','in'],
          ['TAKE SAMPLE','sample',true]
        ]);
      }
      function reset(){
        const m=api.state;
        m.t=120;m.elapsed=0;m.level=1;m.x=180;m.y=220;m.tether=30;
        m.lives=3;m.samples=0;m.note='Trim thrusters and match the tether.';
        m.ended=false;
      }
      function sample(){
        const m=api.state, target=sites[m.level-1];
        const aligned=Math.abs(m.x-target.x)<=8&&Math.abs(m.y-target.y)<=8&&Math.abs(m.tether-target.tether)<=5;
        if(!aligned){
          m.lives--;m.note='Unsafe approach. Re-align before sampling.';
          api.beep(170);
          if(m.lives<=0)api.finish(false,'Three unsafe approaches. The ROV returned to the surface.');
          return;
        }
        m.samples++;api.addScore(20);
        if(m.samples===sites.length){
          api.finish(true,'All three deep-sea samples recovered. Excellent piloting!');
          return;
        }
        m.level++;m.note='Sample secured. Navigate to the next marker.';
      }
      return {
        init(){reset();setControls();},
        action(name){
          const m=api.state;
          if(m.ended)return;
          if(name==='left')m.x=Math.max(25,m.x-move);
          else if(name==='right')m.x=Math.min(335,m.x+move);
          else if(name==='up')m.y=Math.max(125,m.y-move);
          else if(name==='down')m.y=Math.min(330,m.y+move);
          else if(name==='out')m.tether=Math.min(80,m.tether+5);
          else if(name==='in')m.tether=Math.max(10,m.tether-5);
          else if(name==='sample')sample();
        },
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.t=Math.max(0,m.t-dt);
          if(m.t===0)api.finish(false,'Dive timer expired. The ROV surfaced without completing the survey.');
        },
        draw(){
          const m=api.state, target=sites[m.level-1]||sites[sites.length-1];
          base('#082433');
          O(180,205,155,'#0d3544');
          for(let i=0;i<7;i++)L(22,125+i*31,338,125+i*31,'#174454',1);
          T('DEEP-SEA ROV',180,37,22,U.white);
          T('SITE '+m.level+'/3 · '+target.label,180,65,12,U.mint);
          O(target.x,target.y,22,'#1c6a70');
          O(target.x,target.y,10,'#9df4cf');
          O(target.x,target.y,4,'#ffffff');
          L(m.x,m.y,target.x,target.y,'#9df4cf',1);
          R(m.x-17,m.y-12,34,24,'#e5b96b',7);
          O(m.x-12,m.y,4,'#102c3b');O(m.x+12,m.y,4,'#102c3b');
          O(m.x,m.y-3,4,'#fff4c7');
          L(m.x,m.y+12,180,383,'#e0c47c',2);
          R(24,355,312,57,'#123d4d',10);
          T('TETHER '+m.tether+' m',180,375,13,U.white);
          R(42,387,276,7,'#28576a',4);
          R(42,387,276*m.tether/80,7,U.mint,4);
          T('ROV '+Math.round(m.x)+', '+Math.round(m.y),180,337,11,U.muted);
          T('SAMPLES '+m.samples+'/3   ♥ '+m.lives+'   '+Math.ceil(m.t)+'s',180,433,11,U.yellow);
          T(m.note,180,104,11,U.white);
        }
      };
    }
  );
})();
