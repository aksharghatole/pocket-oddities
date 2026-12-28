/* Pocket Voltage Drop Engineer — size low-voltage copper runs safely. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Voltage Drop Engineer','puzzle','⚡','Choose the thinnest copper wire that keeps a circuit within its voltage-drop limit.','Read the supply voltage, one-way cable length and current. Choose a wire gauge, inspect its round-trip voltage drop, and verify that it stays at or below 3%. Complete three field jobs.'],
    api => {
      const {base,R,T}=api.art;
      const wires=[
        {awg:18,ohms:0.02095,color:'#d68b43'},
        {awg:16,ohms:0.01317,color:'#c77b39'},
        {awg:14,ohms:0.008286,color:'#b86d34'},
        {awg:12,ohms:0.005211,color:'#a85e30'}
      ];
      const jobs=[
        {name:'GARDEN PUMP',volts:12,length:8,amps:3},
        {name:'WORKSHOP LED RUN',volts:24,length:12,amps:2},
        {name:'SENSOR MAST',volts:48,length:18,amps:1.5}
      ];
      const drop=(job,wire)=>2*job.length*job.amps*wire.ohms;
      const pct=(job,wire)=>drop(job,wire)/job.volts*100;
      const best=job=>wires.filter(w=>pct(job,w)<=3).sort((a,b)=>b.awg-a.awg)[0].awg;
      function finish(message){api.finish(true,message);}
      function resetRound(m){m.awg=18;m.note='Choose a gauge, then inspect the run.';}
      function action(name){
        const m=api.state;if(m.ended)return;
        if(name==='restart'){
          m.round=0;m.errors=0;m.score=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);return;
        }
        if(name.startsWith('awg-')){
          const n=Number(name.slice(4));
          if(wires.some(w=>w.awg===n))m.awg=n;
        }else if(name==='inspect'){
          const job=jobs[m.round],wire=wires.find(w=>w.awg===m.awg);
          if(wire&&m.awg===best(job)){
            api.addScore(20);m.round++;
            if(m.round===jobs.length){finish('All three cable runs meet the 3% limit with the thinnest suitable wire.');return;}
            resetRound(m);m.note='Run approved. Move to the next circuit.';
          }else{
            m.errors++;m.note='Not the thinnest safe choice. Check the live voltage drop.';
            api.beep(170);
            if(m.errors>=3)api.finish(false,'Three cable selections missed the engineering target.');
          }
        }
      }
      return {
        init(){
          const m=api.state;m.round=0;m.errors=0;m.remaining=120;m.t=120;m.ended=false;resetRound(m);
          api.controls([
            ['AWG 18','awg-18'],['AWG 16','awg-16'],
            ['AWG 14','awg-14'],['AWG 12','awg-12'],
            ['INSPECT RUN','inspect',true],['RESTART','restart']
          ]);
        },
        action,
        update(dt){
          const m=api.state;if(m.ended)return;
          m.remaining=Math.max(0,m.remaining-dt);m.t=m.remaining;
          if(m.remaining===0)api.finish(false,'The field inspection window closed. Restart to try again.');
        },
        draw(){
          const m=api.state,job=jobs[Math.min(m.round,2)];
          const wire=wires.find(w=>w.awg===m.awg);
          const voltage=drop(job,wire),ratio=pct(job,wire),limit=job.volts*.03;
          base('#172b3a');R(0,0,360,450,'#172b3a',0);
          T('VOLTAGE DROP ENGINEER',180,34,18,'#f5d28b');
          T('FIELD JOB '+Math.min(m.round+1,3)+' / 3  ·  ERRORS '+m.errors+'/3',180,63,11,'#a8d8df');
          T(job.name,180,101,16,'#ffffff');
          R(24,121,312,84,'#29465a',12);
          T(job.volts+' V SUPPLY   ·   '+job.length+' m ONE WAY',180,148,12,'#e4f0f4');
          T(job.amps+' A LOAD   ·   MAXIMUM DROP 3%',180,179,12,'#e4f0f4');
          R(24,220,312,125,'#29465a',12);
          T('SELECTED COPPER CONDUCTOR',180,244,11,'#a8d8df');
          R(65,260,230,15,wire.color,7);
          T('AWG '+m.awg,180,296,20,'#ffffff');
          T('DROP '+voltage.toFixed(3)+' V  ·  '+ratio.toFixed(2)+'%',180,327,13,ratio<=3?'#9ce3b7':'#ffb2a2');
          R(24,361,312,43,'#29465a',10);
          T('LIMIT '+limit.toFixed(2)+' V  ·  '+(ratio<=3?'WITHIN LIMIT':'OVER LIMIT'),180,387,12,'#ffffff');
          T(m.note,180,433,10,m.note.startsWith('Run approved')?'#9ce3b7':'#d4e2e9');
        }
      };
    }
  );
})();