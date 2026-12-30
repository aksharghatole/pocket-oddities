/* Pocket Escapement Regulator — calibrate the rate and beat of three mechanical clocks. */
(() => {
  'use strict';
  const jobs = [
    { name:'POCKET WATCH', length:2, beat:-1, clue:'A short pendulum runs fast. Correct its length and center the escapement beat.' },
    { name:'STATION CLOCK', length:4, beat:1, clue:'The long pendulum needs a slower rate and a balanced tick-tock.' },
    { name:'MARINE CHRONOMETER', length:3, beat:0, clue:'This precision movement needs an even beat and a neutral rate.' }
  ];
  window.PocketOddities.register(
    ['Pocket Escapement Regulator','puzzle','⏱️','Calibrate three mechanical clocks by tuning pendulum length and escapement beat.','Read the timing report. Adjust pendulum length and beat balance, then test the clock. Match all three movements. Three failed tests end the session.'],
    api => {
      const {base,R,O,L,T}=api.art, c=api.colors;
      function reset(){
        const s=api.state;
        s.score=0;s.round=0;s.errors=0;s.elapsed=0;s.t=110;s.ended=false;
        s.length=3;s.beat=0;s.feedback='';s.note='Tune the pendulum and escapement, then test.';
        s.rate=0;s.beatError=0;
      }
      function testClock(){
        const s=api.state;
        if(s.ended)return;
        const job=jobs[s.round];
        s.rate=(s.length-job.length)*12;
        s.beatError=(s.beat-job.beat)*8;
        if(s.rate===0&&s.beatError===0){
          api.addScore(20);s.feedback='RATE STABLE · BEAT EVEN · +20';
          s.round++;
          if(s.round===jobs.length){
            api.finish(true,'All three movements are calibrated. The clocks keep reliable time!');
            return;
          }
          s.length=3;s.beat=0;s.note='Next movement. Recheck the pendulum and beat.';
        }else{
          s.errors++;
          s.feedback=s.rate!==0?'RATE ERROR '+(s.rate>0?'FAST':'SLOW')+' · '+Math.abs(s.rate)+' s/day':'BEAT ERROR · '+Math.abs(s.beatError)+' ms';
          s.note=job.clue;
          api.beep(170);
          if(s.errors>=3)api.finish(false,'Three timing tests failed. Reset the regulator and try again.');
        }
      }
      return {
        init(){
          reset();
          api.controls([
            ['LENGTH −','length-down'],['LENGTH +','length-up'],
            ['BEAT −','beat-down'],['BEAT +','beat-up'],
            ['TEST CLOCK','test',true],['RESTART','restart']
          ]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended)return;
          if(name==='length-down')s.length=Math.max(1,s.length-1);
          if(name==='length-up')s.length=Math.min(5,s.length+1);
          if(name==='beat-down')s.beat=Math.max(-2,s.beat-1);
          if(name==='beat-up')s.beat=Math.min(2,s.beat+1);
          if(name==='test')testClock();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=dt;s.t=Math.max(0,110-s.elapsed);
          if(s.t<=0)api.finish(false,'The calibration window expired. Start another clock session.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The calibration window expired. Start another clock session.');},
        draw(){
          const s=api.state,job=jobs[Math.min(s.round,jobs.length-1)];
          base('#18243a');
          T('ESCAPEMENT REGULATOR',180,34,19,c.yellow);
          T('MOVEMENT '+Math.min(s.round+1,3)+' / 3  ·  ERRORS '+s.errors+'/3',180,61,11,c.mint);
          T(job.name,180,87,15,c.white);
          R(24,105,312,205,'#263a52',16);
          // Clock face and pendulum.
          O(180,174,57,'#dce8f0');O(180,174,50,'#263a52');
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6-Math.PI/2;
            O(180+Math.cos(a)*42,174+Math.sin(a)*42,2.5,c.yellow);
          }
          L(180,174,180+s.beat*9,202,'#e8c27b',3);
          O(180+s.beat*9,202,8,'#e8c27b');
          T('12',180,137,9,c.white);
          T('LENGTH  '+s.length+' / 5',180,246,12,c.mint);
          R(74,261,212,8,'#42536b',4);R(74,261,212*((s.length-1)/4),8,c.mint,4);
          T('BEAT  '+(s.beat>0?'+':'')+s.beat+'  ·  RANGE −2 TO +2',180,289,10,c.white);
          R(27,327,306,53,'#263a52',12);
          T('RATE ERROR  '+(s.rate>0?'+':'')+s.rate+' s/day',180,345,12,s.rate===0?c.mint:c.pink);
          T('BEAT ERROR  '+(s.beatError>0?'+':'')+s.beatError+' ms',180,365,11,s.beatError===0?c.mint:c.pink);
          T(s.feedback||s.note,180,405,10,s.feedback.startsWith('RATE STABLE')?c.mint:c.white);
          T('TIME '+Math.ceil(s.t)+'s',180,435,12,c.yellow);
        }
      };
    }
  );
})();
