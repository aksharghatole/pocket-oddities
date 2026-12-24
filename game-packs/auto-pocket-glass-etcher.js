/* Pocket Glass Etcher — trace resist masks, calibrate the blast, and rinse etched glass. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Glass Etcher','puzzle','🪟','Create three precise glass etchings by tracing a resist pattern, setting blast pressure, and choosing the rinse cycle.','For each pane, tap the four stencil points in the displayed order. Choose the exact sandblast pressure and rinse cycle, then ETCH. A wrong point or setting costs a strike; three strikes or an expired shift ends the workshop.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const panes=[
        {name:'BOTANICAL PANEL',path:['A','C','B','D'],pressure:'MEDIUM',rinse:'SHORT'},
        {name:'TIDAL WINDOW',path:['B','D','A','C'],pressure:'HIGH',rinse:'LONG'},
        {name:'STAR COMPASS',path:['C','A','D','B'],pressure:'LOW',rinse:'MEDIUM'}
      ];
      const points={A:[92,174],B:[268,174],C:[92,274],D:[268,274]};
      const pressures=['LOW','MEDIUM','HIGH'],rinses=['SHORT','MEDIUM','LONG'];
      const controls=[
        ['POINT A','point-A',true],['POINT B','point-B',true],['POINT C','point-C',true],['POINT D','point-D',true],
        ['LOW PRESSURE','pressure-LOW',true],['MEDIUM PRESSURE','pressure-MEDIUM',true],['HIGH PRESSURE','pressure-HIGH',true],
        ['SHORT RINSE','rinse-SHORT',true],['MEDIUM RINSE','rinse-MEDIUM',true],['LONG RINSE','rinse-LONG',true],
        ['ETCH PANE','etch',true],['RESTART','restart']
      ];
      function resetPane(s){
        s.trace=[];s.pressure='';s.rinse='';
        s.note='Trace the four stencil points in order.';
      }
      function reset(s){
        Object.assign(s,{score:0,pane:0,strikes:0,remaining:120,ended:false});
        resetPane(s);
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function strike(s,message){
        s.strikes++;s.note=message+' Strikes '+s.strikes+'/3.';
        api.beep(150);
        if(s.strikes>=3)finish(false,'Three flawed panes ended the glass workshop.');
      }
      function act(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name.startsWith('point-')){
          const p=name.slice(6),expected=panes[s.pane].path[s.trace.length];
          if(s.trace.length>=4)return;
          if(p===expected){s.trace.push(p);s.note='Stencil point '+p+' secured ('+s.trace.length+'/4).';api.beep(410+s.trace.length*35);}
          else {s.trace=[];strike(s,'Wrong stencil point. The resist mask must be retraced.');}
        }else if(name.startsWith('pressure-')){s.pressure=name.slice(9);s.note='Blast pressure set to '+s.pressure+'.';}
        else if(name.startsWith('rinse-')){s.rinse=name.slice(6);s.note='Rinse cycle set to '+s.rinse+'.';}
        else if(name==='etch'){
          const p=panes[s.pane];
          if(s.trace.length!==4){s.note='Complete the four-point resist mask first.';return;}
          if(!s.pressure||!s.rinse){s.note='Choose both blast pressure and rinse cycle.';return;}
          if(s.pressure!==p.pressure||s.rinse!==p.rinse){
            strike(s,'The etch was flawed. Check the glass thickness and grit residue.');
            s.trace=[];s.pressure='';s.rinse='';return;
          }
          api.addScore(20);api.beep(720);s.pane++;
          if(s.pane===panes.length){finish(true,'Three flawless panes. The glass studio is complete!');return;}
          resetPane(s);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action:act,
        tap(x,y){
          if(y>140&&y<310){
            const nearest=Object.entries(points).sort((a,b)=>Math.hypot(x-a[1][0],y-a[1][1])-Math.hypot(x-b[1][0],y-b[1][1]))[0];
            if(Math.hypot(x-nearest[1][0],y-nearest[1][1])<42)act('point-'+nearest[0]);
          }
        },
        update(dt){const s=api.state;if(s.ended)return;s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));if(s.remaining<=0)finish(false,'The glass workshop shift expired before all panes were etched.');},
        timeout(){finish(false,'The glass workshop shift expired before all panes were etched.');},
        draw(){
          const s=api.state,p=panes[Math.min(s.pane,panes.length-1)];
          base('#17212b');R(0,0,360,450,'#17212b');
          T('POCKET GLASS ETCHER',180,27,17,'#f1d49a');
          T('PANE '+Math.min(s.pane+1,3)+'/3 · '+p.name,180,51,10,'#b9d9e8');
          T('SCORE '+s.score+'   STRIKES '+s.strikes+'/3   '+Math.ceil(s.remaining)+'s',180,73,10,'#e5eaf0');
          R(38,91,284,225,'#304653',12);R(48,101,264,205,'#8fc3d0',8);
          R(58,111,244,185,'#b7d9d9',4);
          T('RESIST MASK · '+p.path.join(' → '),180,129,10,'#17333d');
          const coords=s.trace.map(k=>points[k]);
          for(let i=1;i<coords.length;i++)L(coords[i-1][0],coords[i-1][1],coords[i][0],coords[i][1],'#244a57',5);
          for(const [k,pos] of Object.entries(points)){
            O(pos[0],pos[1],17,s.trace.includes(k)?'#244a57':'#edf4e8');
            T(k,pos[0],pos[1]+4,12,s.trace.includes(k)?'#ffffff':'#244653');
          }
          R(24,326,312,83,'#263946',9);
          T('BLAST '+(s.pressure||'—')+'  ·  RINSE '+(s.rinse||'—'),180,348,11,'#f1d49a');
          T('TRACE '+s.trace.length+'/4  ·  TARGET '+p.pressure+' / '+p.rinse,180,369,10,'#d8e9ec');
          T(s.note,180,396,9,'#e8eff0');
          T('ETCH ONLY WHEN THE MASK AND FINISH SETTINGS MATCH',180,431,8,'#9fc2cc');
        }
      };
    }
  );
})();
