/* Pocket Wind Farm Yawwright — align turbine nacelles and pitch blades to the wind. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wind Farm Yawwright','strategy','🌬️','Turn three wind turbines into the wind and choose the right blade pitch.','Read the wind direction and strength for each turbine. Rotate the nacelle in 45-degree steps, choose Low, Balanced, or High blade pitch, then test the turbine. Finish all three sites before time runs out.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const U=api.colors;
      const rounds=[
        {name:'RIDGE ARRAY',bearing:90,wind:'GENTLE',pitch:'low',explain:'A light breeze needs shallow blade pitch.'},
        {name:'COASTAL ARRAY',bearing:225,wind:'GUSTY',pitch:'high',explain:'Strong gusts need a steep blade pitch.'},
        {name:'VALLEY ARRAY',bearing:45,wind:'STEADY',pitch:'balanced',explain:'A steady wind works best with balanced pitch.'}
      ];
      const compass=['N','NE','E','SE','S','SW','W','NW'];
      const pitchNames={low:'LOW',balanced:'BALANCED',high:'HIGH'};
      const angle=a=>((a%360)+360)%360;
      function resetSettings(m){m.yaw=0;m.pitch='balanced';}
      function finishRound(m){
        const r=rounds[m.round];
        if(m.yaw===r.bearing&&m.pitch===r.pitch){
          api.addScore(20);m.note='Excellent alignment. Power output stable.';
          m.round++;
          if(m.round===rounds.length){api.finish(true,'All three arrays are aligned. The wind farm is producing clean power!');return;}
          resetSettings(m);
        }else{
          m.misses++;m.note=m.yaw!==r.bearing?'Nacelle is not facing the wind.':'Blade pitch does not match wind strength.';
          api.beep(165);
          if(m.misses>=3)api.finish(false,'Too many inefficient turbine tests. Review wind direction and strength, then try again.');
        }
      }
      return {
        init(){
          const m=api.state;m.score=0;m.ended=false;m.round=0;m.misses=0;m.t=105;m.elapsed=0;m.yaw=0;m.pitch='balanced';m.note='Align the first turbine.';
          api.controls([
            ['ROTATE LEFT','yaw-left'],['ROTATE RIGHT','yaw-right'],
            ['LOW PITCH','pitch-low'],['BALANCED PITCH','pitch-balanced'],['HIGH PITCH','pitch-high'],
            ['TEST TURBINE','test'],['RESTART','restart']
          ]);
        },
        action(name){
          const m=api.state;
          if(name==='restart'){m.score=0;m.ended=false;m.round=0;m.misses=0;m.t=105;m.elapsed=0;resetSettings(m);m.note='Align the first turbine.';return;}
          if(m.ended)return;
          if(name==='yaw-left'){m.yaw=angle(m.yaw-45);return;}
          if(name==='yaw-right'){m.yaw=angle(m.yaw+45);return;}
          if(name==='pitch-low'||name==='pitch-balanced'||name==='pitch-high'){m.pitch=name.slice(6);return;}
          if(name==='test')finishRound(m);
        },
        update(dt){
          const m=api.state;if(m.ended)return;
          m.t=Math.max(0,m.t-dt);m.elapsed+=dt;
          if(m.t<=0)api.finish(false,'The wind window has closed. Restart the shift and align each array sooner.');
        },
        draw(){
          const m=api.state,r=rounds[Math.min(m.round,2)];
          base('#10283a');
          T('WIND FARM YAWWRIGHT',180,34,20,U.yellow);
          T('TURBINE '+Math.min(m.round+1,3)+' / 3',180,62,13,U.mint);
          R(26,82,308,246,'#1c4052',16);
          // Wind direction and turbine nacelle.
          O(180,192,91,'#244f60');S(180,192,91,'#5d8790',2);
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4-Math.PI/2,x=180+78*Math.cos(a),y=192+78*Math.sin(a);
            T(compass[i],x,y+4,10,'#b8d5d8');
          }
          const wa=r.bearing*Math.PI/180-Math.PI/2;
          L(180-48*Math.cos(wa),192-48*Math.sin(wa),180+48*Math.cos(wa),192+48*Math.sin(wa),'#ffd166',5);
          T('WIND',180+55*Math.cos(wa),192+55*Math.sin(wa)+4,9,U.yellow);
          const ya=m.yaw*Math.PI/180-Math.PI/2;
          L(180,192,180+61*Math.cos(ya),192+61*Math.sin(ya),'#8ef0c2',8);
          O(180,192,13,'#e8f2ee');
          T('NACELLE '+compass[Math.round(m.yaw/45)%8],180,302,12,U.white);
          T(r.name,180,351,16,U.yellow);
          T('WIND: '+r.wind+'     TARGET: '+compass[Math.round(r.bearing/45)%8],180,376,12,U.white);
          T('BLADE PITCH: '+pitchNames[m.pitch],180,398,13,U.mint);
          R(26,414,308,25,'#244657',8);
          T('MISSES '+m.misses+'/3  ·  '+Math.ceil(m.t)+'s',180,431,11,U.white);
          T(m.note,180,447,10,U.muted);
        }
      };
    }
  );
})();
