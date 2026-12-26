/* Pocket Static — build a charge by alternating thumb strokes, then release it in the sweet spot. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Static','reflex','🧲','Build a balloon’s static charge with alternating thumb taps, then release it to catch a paperclip.','Alternate RUB LEFT and RUB RIGHT to build charge. Release when the meter reaches the bright target band. Catch five clips before three misses.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const targets=[46,62,74,56,84];
      const targetWidth=8;
      const clips=[['paperclip','#e7c77d'],['safety pin','#9dd6d0'],['tiny key','#f1a7bd'],['star charm','#b6a7ef'],['silver bell','#9fc4f0']];
      function init(){
        const m=api.state;
        m.caught=0;m.misses=0;m.charge=0;m.lastSide='';m.note='Alternate your strokes to charge faster.';m.clock=0;m.round=0;m.finished=false;
        api.controls([['RUB LEFT','rub-left',true],['RELEASE','release',true],['RUB RIGHT','rub-right',true]]);
      }
      function release(){
        const m=api.state;if(m.finished)return;
        const target=targets[m.caught];
        if(Math.abs(m.charge-target)<=targetWidth){
          m.caught++;m.charge=0;m.lastSide='';m.note='Snap! '+clips[m.caught-1][0]+' caught.';
          api.addScore(4+m.caught);api.beep(520+m.caught*65);
          if(m.caught===targets.length){m.finished=true;api.finish(true,'Five keepsakes caught. The balloon’s charge was just right.');}
        }else{
          m.misses++;m.note=m.charge<target-targetWidth?'Too little charge. Build it with alternating strokes.':'Too much charge! Let the sparks settle and try again.';
          api.beep(170);
          m.charge=0;m.lastSide='';
          if(m.misses>=3){m.finished=true;api.finish(false,'Three clips slipped away. Alternate your strokes and watch the bright band.');}
        }
      }
      function action(name){
        const m=api.state;if(m.finished)return;
        if(name==='release'){release();return;}
        if(name!=='rub-left'&&name!=='rub-right')return;
        const side=name==='rub-left'?'L':'R';
        const alternating=m.lastSide!==''&&m.lastSide!==side;
        m.charge=Math.min(100,m.charge+(alternating?13:4));
        m.lastSide=side;m.clock+=.18;
        m.note=alternating?'Good rhythm — the charge is climbing.':'Keep alternating to make a stronger spark.';
        api.beep(250+Math.round(m.charge*2));
      }
      function draw(){
        const m=api.state;const target=targets[Math.min(m.caught,targets.length-1)];
        base('#17233a');
        for(let i=0;i<18;i++){const x=(i*73+19)%360,y=(i*47+28)%168;O(x,y,1.5,'#52647b');}
        T('POCKET STATIC',180,34,22,'#f5e9ce');
        T('CATCH FIVE KEEPSAKES',180,61,10,'#a9c7d4');
        T('CAUGHT '+m.caught+'/5     MISSES '+m.misses+'/3',180,88,11,'#f0d48a');
        // Balloon and its gently wavering thread.
        const wobble=Math.sin(m.clock*2.4)*5, bx=180+wobble,by=213;
        const radius=47+m.charge*.12;
        O(bx,by,radius+8,'rgba(238,133,176,0.12)');
        O(bx,by,radius,'#e98ab4');O(bx-13,by-15,radius*.25,'#ffd3e2');
        R(bx-7,by+radius-2,14,8,'#c85f90',3);
        L(bx,by+radius+5,bx+Math.sin(m.clock)*10,322,'#f3d9ba',2);
        if(m.charge>28){for(let i=0;i<4;i++){const sx=bx+Math.sin(m.clock*3+i*2)*70,sy=by-60+((m.clock*24+i*31)%118);O(sx,sy,2+(i%2),'#f8df86');}}
        // Five keepsake markers.
        for(let i=0;i<clips.length;i++){
          const x=54+i*63,active=i===m.caught;
          if(i<m.caught){T('✓',x,324,17,'#8fe0bd');}
          else {if(active)O(x,323,19,'rgba(255,224,137,.2)');S(x,323,active?11:8,active?'#ffe18c':'#738498',2);T('✧',x,327,13,active?clips[i][1]:'#8b9aaa');}
        }
        T(m.caught<5?'NEXT: '+clips[m.caught][0].toUpperCase():'ALL CAUGHT',180,350,9,'#c6d8dd');
        // Charge meter with a fresh target band for the next keepsake.
        const left=46,width=268,barY=379;
        R(left,barY,width,20,'#32445b',8);
        const zoneX=left+width*(target-targetWidth)/100,zoneW=width*(targetWidth*2)/100;
        R(zoneX,barY,zoneW,20,'#86d9b9',6);
        R(left,barY,Math.max(0,width*m.charge/100),20,'#f0a5cb',8);
        T('0',left,413,8,'#9eafbf');T('CHARGE '+Math.round(m.charge)+'%',180,414,10,'#f5e9ce');T('100',left+width,413,8,'#9eafbf');
        T(m.note,180,443,9,'#b8cad4');
      }
      return {init,action,draw,update(dt){const m=api.state;if(!m.finished&&m.charge>0)m.charge=Math.max(0,m.charge-dt*1.5);}};
    }
  );
})();
