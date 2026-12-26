/* Pocket Seed Vault Curator — preserve rare seed batches by matching their storage climate. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Seed Vault Curator','puzzle','🌱','Calibrate a seed bank chamber to preserve three rare botanical collections.','Adjust moisture, temperature and light for each seed batch. Match all three storage readings exactly, then test the chamber. Three failed tests or a 100-second shift ends the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const batches=[
        {name:'ANCIENT BARLEY',origin:'DRY HIGHLAND',moisture:3,temp:2,light:1,why:'Dry, cool and dark storage.'},
        {name:'MOONFLOWER',origin:'TROPICAL CANOPY',moisture:6,temp:5,light:2,why:'Warm and humid, but shielded from light.'},
        {name:'GLACIER POPPY',origin:'ALPINE SLOPE',moisture:4,temp:1,light:4,why:'Cold storage with a little ambient light.'}
      ];
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
      function reset(s){
        Object.assign(s,{batch:0,moisture:4,temp:3,light:2,failures:0,timer:100,score:0,note:'Set the chamber climate, then test it.',ended:false,last:null});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function testBatch(){
        const s=api.state;if(s.ended)return;
        const b=batches[s.batch];
        const exact=s.moisture===b.moisture&&s.temp===b.temp&&s.light===b.light;
        if(exact){
          api.addScore(20);api.beep(620+s.batch*80);s.last='STABLE';
          s.batch++;
          if(s.batch===batches.length){finish(true,'All three collections are safely sealed in the seed vault.');return;}
          s.moisture=4;s.temp=3;s.light=2;s.note=batches[s.batch].name+' received. Calibrate its chamber.';
        }else{
          s.failures++;api.beep(155);s.last='UNSAFE';
          const hints=[];
          if(s.moisture!==b.moisture)hints.push('moisture');
          if(s.temp!==b.temp)hints.push('temperature');
          if(s.light!==b.light)hints.push('light');
          s.note='Unsafe '+hints.join(', ')+'. Check the collection profile.';
          if(s.failures>=3)finish(false,'Three unstable storage tests. The seed vault shift is over.');
        }
      }
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        const changes={'moisture-down':['moisture',-1,0,8],'moisture-up':['moisture',1,0,8],'temp-down':['temp',-1,0,8],'temp-up':['temp',1,0,8],'light-down':['light',-1,0,8],'light-up':['light',1,0,8]};
        if(name==='test'){testBatch();return;}
        const c=changes[name];if(c){s[c[0]]=clamp(s[c[0]]+c[1],c[2],c[3]);s.last=null;}
      }
      return {
        init(){
          reset(api.state);
          api.controls([['MOISTURE −','moisture-down',true],['MOISTURE +','moisture-up',true],['TEMP −','temp-down',true],['TEMP +','temp-up',true],['LIGHT −','light-down',true],['LIGHT +','light-up',true],['TEST CHAMBER','test',true],['RESTART','restart']]);
        },
        action,
        update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));if(s.timer===0)finish(false,'The vault shift ended before every collection was secured.');},
        timeout(){finish(false,'The vault shift ended before every collection was secured.');},
        draw(){
          const s=api.state,b=batches[Math.min(s.batch,2)];
          base('#17251f');R(0,0,360,450,'#17251f');
          T('SEED VAULT CURATOR',180,28,18,'#e6f1d8');
          T('COLLECTION '+Math.min(s.batch+1,3)+'/3',92,56,11,'#a8d7a0');
          T('FAILURES '+s.failures+'/3',270,56,11,'#efaa8c');
          R(24,76,312,72,'#294237',12);T(b.name,180,101,16,'#f3dfad');T(b.origin,180,125,10,'#b9d9bd');
          R(32,164,296,166,'#20382e',12);
          const metrics=[['MOISTURE',s.moisture,'#67c8c2'],['TEMPERATURE',s.temp,'#f3ad72'],['LIGHT',s.light,'#e7d77d']];
          metrics.forEach((m,i)=>{const y=196+i*45;T(m[0],88,y,10,'#d9e8d6');R(142,y-9,142,12,'#43584a',5);R(142,y-9,m[1]*17.75,12,m[2],5);T(String(m[1])+'/8',302,y,10,'#f3f0d8');});
          T('Set each reading with the controls below.',180,316,9,'#b9d9bd');
          R(32,348,296,42,'#294237',8);T('TIME '+Math.ceil(s.timer)+'s     SCORE '+s.score,180,374,12,'#f3dfad');
          T(s.note,180,421,9,s.failures?'#ffb49b':'#c7dfc5');
          if(s.last)T('LAST TEST: '+s.last,180,440,9,s.last==='STABLE'?'#9be0a1':'#ffad91');
        }
      };
    }
  );
})();
