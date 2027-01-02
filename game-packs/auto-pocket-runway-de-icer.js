/* Pocket Runway De-Icer — prepare safe aircraft surfaces before take-off. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Runway De-Icer','strategy','❄️','Prepare three aircraft for departure by choosing the right de-icing fluid, mix and spray coverage.','Read the frost report. Select the fluid, concentration and coverage that match the aircraft, then inspect your work. Three approved aircraft clear the runway.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const fluids=['TYPE I','TYPE IV'];
      const mixes=[50,75,100];
      const coverages=['WINGS','FULL AIRFRAME'];
      const jobs=[
        {aircraft:'REGIONAL TURBOPROP',report:'LIGHT FROST · WING LEADING EDGES',fluid:0,mix:50,coverage:0},
        {aircraft:'COMMUTER JET',report:'FREEZING DRIZZLE · ALL SURFACES',fluid:1,mix:75,coverage:1},
        {aircraft:'WIDEBODY JET',report:'HEAVY FROST · FULL AIRFRAME',fluid:0,mix:100,coverage:1}
      ];
      function reset(){
        const m=api.state;
        m.t=110;m.elapsed=0;m.round=0;m.fluid=0;m.mix=0;m.coverage=0;
        m.faults=0;m.approved=0;m.ended=false;m.score=0;
        m.note='Match all three settings to the frost report.';
        api.controls([['CHANGE FLUID','fluid'],['MIX +25%','mix'],['SPRAY AREA','coverage'],['INSPECT AIRCRAFT','inspect'],['RESTART','restart']]);
      }
      return {
        init(){reset();},
        action(name){
          const m=api.state;
          if(name==='restart'){reset();return;}
          if(m.ended)return;
          if(name==='fluid')m.fluid=(m.fluid+1)%fluids.length;
          else if(name==='mix')m.mix=(m.mix+1)%mixes.length;
          else if(name==='coverage')m.coverage=(m.coverage+1)%coverages.length;
          else if(name==='inspect'){
            const job=jobs[m.round];
            if(m.fluid===job.fluid&&mixes[m.mix]===job.mix&&m.coverage===job.coverage){
              m.approved++;m.round++;api.addScore(20);
              if(m.round===jobs.length){api.finish(true,'Three aircraft cleared for safe departure. Excellent ground crew work!');return;}
              m.fluid=0;m.mix=0;m.coverage=0;m.note='Approved. Next aircraft is entering the de-icing bay.';
            }else{
              m.faults++;m.note='Inspection failed. Recheck the fluid, mix and spray area.';
              api.beep(165);
              if(m.faults>=3)api.finish(false,'Three inspections failed. The runway is closed until the next shift.');
            }
          }
        },
        update(dt){
          const m=api.state;if(m.ended)return;
          m.elapsed+=dt;m.t=Math.max(0,110-m.elapsed);
          if(m.t<=0)api.finish(false,'The departure window closed before the aircraft were cleared.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The departure window closed before the aircraft were cleared.');},
        draw(){
          const m=api.state,job=jobs[Math.min(m.round,jobs.length-1)];
          base('#17263b');
          T('RUNWAY DE-ICER',180,31,21,U.yellow);
          T('GROUND CREW SHIFT  ·  '+(m.round+1)+'/3',180,58,12,U.mint);
          R(24,78,312,112,'#263d57',13);
          T(job.aircraft,180,103,14,U.white);
          T(job.report,180,135,11,U.yellow);
          T('APPROVED '+m.approved+'/3   ·   FAULTS '+m.faults+'/3',180,168,10,U.muted);
          R(35,211,290,112,'#d9e6ee',13);
          R(51,232,258,68,'#314e69',9);
          R(70,243,70,45,'#9eb8c8',5);R(220,243,70,45,'#9eb8c8',5);
          L(180,238,180,293,'#dce7ed',3);
          O(180,265,9,'#f6cf78');
          T('FLUID',91,348,10,U.muted);T(fluids[m.fluid],91,373,17,U.white);
          T('MIX',180,348,10,U.muted);T(mixes[m.mix]+'%',180,373,17,U.white);
          T('COVERAGE',269,348,10,U.muted);T(coverages[m.coverage],269,373,11,U.white);
          R(26,392,308,39,'#263d57',9);
          T(m.note,180,416,10,m.faults?U.orange:U.mint);
          T('Three clean inspections = 60 points',180,447,10,U.muted);
        }
      };
    }
  );
})();
