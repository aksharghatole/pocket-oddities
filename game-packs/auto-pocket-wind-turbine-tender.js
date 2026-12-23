/* Pocket Wind Turbine Tender — tune blade pitch through shifting coastal gusts. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Wind Turbine Tender','strategy','🌬️','Keep a small wind turbine inside its safe operating band as coastal gusts change.','Use PITCH − and PITCH + to adjust the blades. Hold rotor speed inside the green band at each of three sites. Too slow stalls the turbine; too fast causes overspeed. Three damaging excursions end the shift.'],
    api => {
      const {base,R,O,L,T,meter}=api.art, U=api.colors;
      const sites=[
        {name:'LIGHTHOUSE RIDGE',wind:4.5,gust:.28,phase:.2,pitch:3},
        {name:'SALT MARSH',wind:4.7,gust:.34,phase:1.4,pitch:4},
        {name:'CLIFF GARDEN',wind:4.5,gust:.3,phase:2.5,pitch:2}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      function reset(m){
        m.site=0;m.pitch=3;m.rpm=0;m.progress=0;m.strain=0;m.damage=0;
        m.t=75;m.elapsed=0;m.wind=0;m.note='Set blade pitch, then hold a steady rotor speed.';
      }
      function finishSite(m){
        m.site++;m.progress=0;m.strain=0;m.rpm=0;
        if(m.site>=sites.length){api.finish(true,'Three turbines running safely. The coastal grid is stable!');return;}
        m.pitch=sites[m.site].pitch;m.note='Next site: '+sites[m.site].name+'. Tune the blades.';
      }
      return {
        init(){reset(api.state);api.controls([['PITCH −','lower',true],['PITCH +','raise',true],['RESET PITCH','reset',true]]);},
        action(name){
          const m=api.state;if(m.ended)return;
          if(name==='lower')m.pitch=clamp(m.pitch-1,1,5);
          if(name==='raise')m.pitch=clamp(m.pitch+1,1,5);
          if(name==='reset')m.pitch=sites[m.site]?.pitch||3;
          m.note='Blade pitch '+m.pitch+'/5.';
        },
        tap(x,y){
          const m=api.state;if(m.ended)return;
          if(y>270&&y<365){if(x<180)this.action('lower');else this.action('raise');}
        },
        update(dt){
          const m=api.state;if(m.ended||m.site>=sites.length)return;
          dt=clamp(Number(dt)||0,0,.1);m.elapsed+=dt;m.t=Math.max(0,m.t-dt);
          if(m.t<=0){api.finish(false,'The service window closed before all turbines were stabilized.');return;}
          const site=sites[m.site];
          m.wind=site.wind+Math.sin(m.elapsed*1.7+site.phase)*site.gust;
          m.rpm=m.wind*(.72+m.pitch*.12);
          if(m.rpm>=4.2&&m.rpm<=6.6){
            m.progress+=dt;m.strain=Math.max(0,m.strain-dt*1.5);
            if(m.progress>=4.2){api.addScore(100);api.beep(620);finishSite(m);}
          }else{
            m.strain+=dt;
            if(m.strain>=1.5){
              m.strain=0;m.damage++;m.note=m.rpm<4.2?'STALL! Increase pitch or wait for a stronger gust.':'OVERSPEED! Lower the blade pitch.';
              api.beep(155);
              if(m.damage>=3)api.finish(false,'Three damaging speed excursions. The turbine needs a rebuild.');
            }
          }
        },
        draw(){
          const m=api.state,site=sites[Math.min(m.site,2)];
          base('#142b39');R(0,0,360,450,'#142b39');
          T('WIND TURBINE TENDER',180,34,18,U.yellow);
          T('SITE '+Math.min(m.site+1,3)+' / 3  ·  DAMAGE '+m.damage+'/3',180,61,11,U.white);
          R(25,82,310,252,'#203e4b',18);
          T(site.name,180,108,12,U.mint);
          O(180,209,82,'#18313d');O(180,209,72,'#315666');
          const spin=m.elapsed*2.4, cx=180,cy=209;
          O(cx,cy,12,'#f4c76c');
          for(let i=0;i<3;i++){
            const a=spin+i*Math.PI*2/3,ex=cx+Math.cos(a)*69,ey=cy+Math.sin(a)*69;
            L(cx,cy,ex,ey,'#d8e9d8',8);O(ex,ey,8,'#f4c76c');
          }
          T('BLADE PITCH',180,309,10,U.white);
          for(let i=1;i<=5;i++)R(91+(i-1)*37,318,29,12,i<=m.pitch?U.yellow:'#49606b',5);
          T('WIND '+m.wind.toFixed(1)+' m/s',180,359,11,U.mint);
          T('ROTOR '+m.rpm.toFixed(1)+' krpm',180,381,13,m.rpm>=4.2&&m.rpm<=6.6?U.mint:'#ff9b79');
          R(42,397,276,12,'#435b63',6);R(42+276*4.2/8,397,276*(6.6-4.2)/8,12,'#78c7a4',6);
          R(42+276*clamp(m.rpm/8,0,1)-4,394,8,18,U.yellow,4);
          T('SAFE BAND 4.2–6.6',180,426,10,U.white);
          T(m.note,180,445,9,U.muted);
        }
      };
    }
  );
})();
