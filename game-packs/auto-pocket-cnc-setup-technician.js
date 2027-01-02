/* Pocket CNC Setup Technician — choose safe spindle/feed presets for three machining jobs. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket CNC Setup Technician','puzzle','⚙️','Set safe spindle speed and feed for three machining jobs.','Read each material and cutter specification. Choose the setup that keeps both surface speed and chip load in the safe operating window. Three incorrect setups end the shift.'],
    api => {
      const {base,R,O,S,T}=api.art;
      const jobs=[
        {name:'6061 ALUMINUM',material:'Aluminum 6061',diameter:10,flutes:2,targetRpm:6000,targetFeed:600,chip:0.05,surface:188.5,correct:1,options:[[4000,600],[6000,600],[8000,500]]},
        {name:'MILD STEEL',material:'Mild steel',diameter:8,flutes:4,targetRpm:2000,targetFeed:240,chip:0.03,surface:50.3,correct:2,options:[[1500,180],[2500,240],[2000,240]]},
        {name:'PLYWOOD',material:'Plywood',diameter:6,flutes:2,targetRpm:12000,targetFeed:1920,chip:0.08,surface:226.2,correct:0,options:[[12000,1920],[9000,1800],[16000,2000]]}
      ];
      const cards=[[65,260],[180,260],[295,260]];
      function metrics(job,option){
        const [rpm,feed]=job.options[option];
        return {rpm,feed,chip:feed/(rpm*job.flutes),surface:Math.PI*job.diameter*rpm/1000};
      }
      function safe(job,option){
        const v=metrics(job,option);
        return Math.abs(v.chip-job.chip)<=job.chip*.02 && Math.abs(v.surface-job.surface)<=job.surface*.02;
      }
      function load(m,index){
        m.job=index;m.selected=-1;m.note='Choose the safe spindle + feed preset.';
      }
      return {
        init(){
          const m=api.state;
          m.t=120;m.elapsed=0;m.score=0;m.mistakes=0;m.complete=false;m.job=0;m.selected=-1;
          m.note='Choose the safe spindle + feed preset.';
          api.controls([]);
        },
        tap(x,y){
          const m=api.state;
          if(m.complete)return;
          const j=jobs[m.job];
          if(y<205||y>330)return;
          const option=cards.findIndex(([cx])=>Math.abs(cx-x)<=48);
          if(option<0)return;
          m.selected=option;
          const v=metrics(j,option);
          if(safe(j,option)){
            api.addScore(20);api.beep(620);
            if(m.job===jobs.length-1){
              m.complete=true;api.finish(true,'All three machine setups are inside their safe cutting windows. Shift certified!');return;
            }
            load(m,m.job+1);m.note='Safe setup accepted. Next material loaded.';
          }else{
            m.mistakes++;api.beep(160);
            m.note='Unsafe: '+v.chip.toFixed(3)+' mm/tooth · '+v.surface.toFixed(1)+' m/min. Recheck both limits.';
            if(m.mistakes>=3){m.complete=true;api.finish(false,'Three unsafe machine setups. Review chip load and surface speed.');}
          }
        },
        draw(){
          const m=api.state,j=jobs[m.job];
          base('#172331');
          R(0,0,360,450,'#172331');
          T('CNC SETUP TECH',180,34,19,'#f5d58e');
          T('JOB '+(m.job+1)+' / 3 · '+j.name,180,63,12,'#a8e5d2');
          R(24,82,312,104,'#263d4a',12);
          T(j.material,180,105,15,'#ffffff');
          T('CUTTER Ø'+j.diameter+' mm  ·  '+j.flutes+' FLUTES',180,131,11,'#c3d6df');
          T('TARGET CHIP '+j.chip.toFixed(3)+' mm/tooth',180,155,11,'#f5d58e');
          T('TARGET SURFACE '+j.surface.toFixed(1)+' m/min',180,174,10,'#a8e5d2');
          T('CHOOSE A MACHINE PRESET',180,215,12,'#ffffff');
          j.options.forEach(([rpm,feed],i)=>{
            const [x,y]=cards[i],v=metrics(j,i),ok=safe(j,i);
            R(x-51,y-35,102,70,m.selected===i?'#426c69':'#294455',10);
            S(x,y,47,m.selected===i?'#f5d58e':'#658b9a',m.selected===i?3:1);
            T(String.fromCharCode(65+i),x,y-17,14,'#f5d58e');
            T(rpm.toLocaleString('en-US')+' RPM',x,y+3,10,'#ffffff');
            T(feed.toLocaleString('en-US')+' mm/min',x,y+19,9,'#d0e2e8');
          });
          R(24,354,312,63,'#263d4a',11);
          T('ERRORS '+m.mistakes+'/3     SCORE '+m.score,180,376,12,'#ffffff');
          T(m.note,180,400,9,m.mistakes?'#ffb6a0':'#a8e5d2');
          if(m.complete){
            R(36,158,288,116,'#101a24',13);
            T(m.mistakes>=3?'SHIFT STOPPED':'SETUP CERTIFIED',180,196,18,m.mistakes>=3?'#ffb6a0':'#a8e5d2');
            T(m.mistakes>=3?'Review the cutting limits':'Three materials · safe toolpaths',180,226,11,'#ffffff');
            T('CNC TRAINING BAY',180,250,10,'#f5d58e');
          }
        }
      };
    }
  );
})();
