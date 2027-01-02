/* Pocket Fiber Alignment Lab — minimize coupling loss by aligning three optical fiber cores. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fiber Alignment Lab','puzzle','🔬',
      'Align optical fiber cores at a precision splicing bench and minimize signal loss.',
      'Each fiber pair has a target X offset, Y offset and angular alignment. Use the six fine-adjustment controls to align the live core marker with the target crosshair, then TEST LOSS. A coupling loss at or below 0.05 dB passes. Three failed tests end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'NORTH SPAN',type:'SINGLE-MODE · 9 μm',target:[2,-1,1],start:[-2,2,-2]},
        {name:'RIDGE RELAY',type:'SINGLE-MODE · 9 μm',target:[-1,2,-2],start:[2,-2,2]},
        {name:'HARBOR BACKBONE',type:'BEND-INSENSITIVE · 9 μm',target:[1,1,2],start:[-2,-1,-2]}
      ];
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
      function loss(s){
        const j=jobs[s.job];
        const dx=s.x-j.target[0],dy=s.y-j.target[1],da=s.angle-j.target[2];
        return .12*dx*dx+.12*dy*dy+.08*da*da;
      }
      function load(s,index){
        const j=jobs[index];
        s.job=index;s.x=j.start[0];s.y=j.start[1];s.angle=j.start[2];
        s.note='Center the core, then test coupling loss.';
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function act(name){
        const s=api.state;
        if(name==='restart'){
          s.score=0;s.mistakes=0;s.elapsed=0;s.t=120;s.ended=false;load(s,0);return;
        }
        if(s.ended)return;
        if(name==='x-left')s.x=clamp(s.x-1,-3,3);
        else if(name==='x-right')s.x=clamp(s.x+1,-3,3);
        else if(name==='y-down')s.y=clamp(s.y+1,-3,3);
        else if(name==='y-up')s.y=clamp(s.y-1,-3,3);
        else if(name==='angle-ccw')s.angle=clamp(s.angle-1,-3,3);
        else if(name==='angle-cw')s.angle=clamp(s.angle+1,-3,3);
        else if(name==='test'){
          const measured=loss(s);
          if(measured<=.05){
            api.addScore(20);api.beep(700+s.job*70);
            if(s.job===jobs.length-1){finish(true,'All three fiber cores aligned. Optical link certified!');return;}
            load(s,s.job+1);s.note='Low-loss splice accepted. Next fiber pair loaded.';return;
          }
          s.mistakes++;api.beep(150);
          s.note='LOSS '+measured.toFixed(2)+' dB — recenter X, Y and angle.';
          if(s.mistakes>=3)finish(false,'Three high-loss tests. Recalibrate the alignment stage.');
          return;
        }else return;
        s.note='X '+s.x+' μm · Y '+s.y+' μm · θ '+s.angle+' mrad · estimated '+loss(s).toFixed(2)+' dB';
      }
      function controls(){
        api.controls([
          ['X LEFT','x-left',true],['X RIGHT','x-right',true],
          ['Y UP','y-up',true],['Y DOWN','y-down',true],
          ['ANGLE CCW','angle-ccw',true],['ANGLE CW','angle-cw',true],
          ['TEST LOSS','test',true],['RESTART','restart']
        ]);
      }
      return {
        init(){
          const s=api.state;
          s.score=0;s.mistakes=0;s.elapsed=0;s.t=120;s.ended=false;
          load(s,0);controls();
        },
        action:act,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)finish(false,'The fiber maintenance window expired.');
        },
        timeout(){finish(false,'The fiber maintenance window expired.');},
        draw(){
          const s=api.state,j=jobs[s.job],estimated=loss(s);
          base('#102534');R(0,0,360,450,'#102534');
          T('FIBER ALIGNMENT LAB',180,29,19,'#b8eee2');
          T('PAIR '+(s.job+1)+'/3 · FAILED TESTS '+s.mistakes+'/3',180,54,11,'#d2e2e8');
          R(22,70,316,49,'#1d4052',9);
          T(j.name,180,91,15,'#fff0c2');T(j.type,180,108,9,'#b8d3dc');
          R(42,137,276,146,'#173b4b',12);
          // Target core crosshair and current core position use the same calibrated scale.
          const tx=180+j.target[0]*19,ty=211+j.target[1]*19;
          const cx=180+s.x*19,cy=211+s.y*19;
          L(tx-18,ty,tx+18,ty,'#f3d28c',2);L(tx,ty-18,tx,ty+18,'#f3d28c',2);
          O(tx,ty,8,'#f3d28c');O(cx,cy,5,'#75e0ca');
          L(180,151,180,271,'#426c7c',1);L(52,211,308,211,'#426c7c',1);
          T('TARGET',85,153,8,'#f3d28c');T('LIVE CORE',268,153,8,'#75e0ca');
          T('X OFFSET',80,306,10,'#a9cbd4');T(s.x+' μm',80,328,16,'#ffffff');
          T('Y OFFSET',180,306,10,'#a9cbd4');T(s.y+' μm',180,328,16,'#ffffff');
          T('ANGLE',280,306,10,'#a9cbd4');T(s.angle+' mrad',280,328,16,'#ffffff');
          R(34,350,292,39,'#1d4052',8);
          T('EST. LOSS  '+estimated.toFixed(2)+' dB  ·  LIMIT 0.05 dB',180,374,11,estimated<=.05?'#75e0ca':'#f3d28c');
          T('SCORE '+s.score+'  ·  TIME '+Math.ceil(s.t)+'s',180,410,11,'#d2e2e8');
          T(s.note,180,434,9,'#b8eee2');
        }
      };
    }
  );
})();
