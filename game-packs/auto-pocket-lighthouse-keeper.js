/* Pocket Lighthouse Keeper — aim a rotating beacon to guide ships through a dangerous channel. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Lighthouse Keeper','strategy','🗼',
      'Guide three ships safely through a rocky channel by aiming the lighthouse beam at each vessel.',
      'Rotate the lamp in 15° steps. Read each ship\'s bearing, aim the beam, then SIGNAL when it is aligned (within 7°). Each ship waits 24 seconds. Three missed signals end the watch.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const jobs=[
        {name:'NORTH STAR',bearing:60,water:'#83d8ee'},
        {name:'MERIDIAN',bearing:180,water:'#a7c9ff'},
        {name:'EVENING TIDE',bearing:300,water:'#f4bd83'}
      ];
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      const norm=a=>((a%360)+360)%360;
      const delta=(a,b)=>Math.abs(((a-b+540)%360)-180);
      function reset(s){
        s.round=0;s.bearing=0;s.misses=0;s.score=0;s.timer=110;s.window=24;
        s.note='Turn the lamp toward the incoming ship.';s.ended=false;
      }
      function controls(){
        api.controls([['↶ ROTATE −15°','left',true],['ROTATE +15° ↷','right',true],['SIGNAL SHIP','signal',true],['RESTART WATCH','restart']]);
      }
      return {
        init(){reset(api.state);controls();},
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);controls();return;}
          if(s.ended)return;
          if(name==='left'||name==='right'){
            s.bearing=norm(s.bearing+(name==='right'?15:-15));
            s.note='Lamp bearing '+s.bearing+'°. '+jobs[s.round].name+' is waiting.';
            api.beep(260);return;
          }
          if(name!=='signal')return;
          const job=jobs[s.round],off=delta(s.bearing,job.bearing);
          if(off<=7){
            api.addScore(20);api.beep(620+s.round*90);s.round++;
            if(s.round===jobs.length){api.finish(true,'All three ships found the safe channel. The lighthouse watch is complete!');return;}
            s.window=24;s.note='Safe passage confirmed. Next vessel: '+jobs[s.round].name+'.';
          }else{
            s.misses++;api.beep(145);
            s.note='Beam is '+off+'° off target. Re-aim before the ship reaches the rocks. '+s.misses+'/3 missed signals.';
            if(s.misses>=3)api.finish(false,'Three ships passed the safe signal window. The harbour watch is over.');
          }
        },
        tap(x,y){if(y>=350&&!api.state.ended)this.action('signal');},
        update(dt){
          const s=api.state;if(s.ended)return;
          const step=Math.max(0,Number(dt)||0);
          s.timer=Math.max(0,s.timer-step);s.window=Math.max(0,s.window-step);
          if(s.window===0&&s.round<jobs.length){
            s.misses++;s.window=24;
            s.note='The vessel passed without a safe signal. '+s.misses+'/3 missed signals.';
            if(s.misses>=3){api.finish(false,'Three ships passed the safe signal window. The harbour watch is over.');return;}
          }
          if(s.timer===0)api.finish(false,'The lighthouse watch ended before all ships were guided home.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The lighthouse watch ended before all ships were guided home.');},
        draw(){
          const s=api.state,idx=Math.min(s.round,jobs.length-1),job=jobs[idx];
          base('#10263a');R(0,0,360,450,'#10263a');
          T('LIGHTHOUSE KEEPER',180,30,20,'#ffe3a0');
          T('VESSEL '+Math.min(s.round+1,3)+'/3 · '+job.name,180,56,11,'#b9e6f2');
          O(180,225,153,'#1b4054');O(180,225,125,'#24566a');O(180,225,95,'#2c6876');
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6,x=180+Math.sin(a)*145,y=225-Math.cos(a)*145;
            O(x,y,3,'#a8d9dd');
          }
          const shipA=job.bearing*Math.PI/180,sx=180+Math.sin(shipA)*139,sy=225-Math.cos(shipA)*139;
          L(180,225,sx,sy,job.water,2);O(sx,sy,9,job.water);O(sx,sy,3,'#ffffff');
          const lampA=s.bearing*Math.PI/180,bx=180+Math.sin(lampA)*151,by=225-Math.cos(lampA)*151;
          L(180,225,bx,by,'#ffe18a',7);O(bx,by,5,'#fff4c2');
          O(180,225,34,'#e6c77e');R(165,205,30,40,'#8b7252',5);O(180,205,10,'#fff0b0');
          T('AIM '+s.bearing+'°',180,402,15,'#ffe18a');
          T('TARGET '+job.bearing+'°  ·  ±7°',180,424,11,'#b9e6f2');
          T('MISSES '+s.misses+'/3  ·  '+Math.ceil(s.window)+'s WINDOW  ·  '+Math.ceil(s.timer)+'s',180,374,10,'#f5d7a0');
          T(s.note,180,447,8,'#d7e5eb');
        }
      };
    }
  );
})();
