/* Pocket Glassblower — control heat, rotation and breath to shape three molten-glass forms. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Glassblower','strategy','🫧','Shape molten glass into three precise forms by balancing furnace heat, gather rotation and breath pulses.','For each piece, set the glass temperature, wheel rotation and number of breath pulses to match the master profile. Heat and cool in 10-degree steps, adjust rotation, then blow and shape. Three failed forms end the shift.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const recipes=[
        {name:'BELL VASE',temp:700,spin:3,breaths:2,profile:[2,3,4,3,2]},
        {name:'TALL GOBLET',temp:740,spin:2,breaths:3,profile:[1,2,3,4,3]},
        {name:'ROUND ORB',temp:680,spin:4,breaths:1,profile:[3,4,4,4,3]}
      ];
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      const state=()=>{if(!api.state)api.state={};return api.state;};
      function resetPiece(s){s.temp=650;s.spin=2;s.breaths=0;s.note='Warm the gather, set the wheel and blow the glass.';}
      function reset(s){Object.assign(s,{piece:0,defects:0,formed:0,elapsed:0,remaining:105,score:0,ended:false});resetPiece(s);}
      function act(name){
        const s=state();if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='heat')s.temp=clamp(s.temp+10,600,800);
        else if(name==='cool')s.temp=clamp(s.temp-10,600,800);
        else if(name==='spin-faster')s.spin=clamp(s.spin+1,1,5);
        else if(name==='spin-slower')s.spin=clamp(s.spin-1,1,5);
        else if(name==='blow'){s.breaths=clamp(s.breaths+1,0,4);api.beep(330+s.breaths*35);}
        else if(name==='shape'){
          const target=recipes[s.piece];
          if(Math.abs(s.temp-target.temp)<=5&&s.spin===target.spin&&s.breaths===target.breaths){
            s.formed++;api.addScore(60);api.beep(680+s.piece*80);
            if(s.formed===recipes.length){s.ended=true;api.finish(true,'Three flawless glass forms leave the furnace.');return;}
            s.piece++;resetPiece(s);
          }else{
            s.defects++;s.note='The glass slumped or twisted. Compare heat, rotation and breath.';
            api.beep(140);
            if(s.defects>=3){s.ended=true;api.finish(false,'Three glass forms failed. The gather has cooled.');}
          }
        }
        if(!s.ended&&name!=='shape')s.note='Heat '+s.temp+'° · wheel '+s.spin+' · breaths '+s.breaths+'.';
      }
      return {
        init(){reset(state());api.controls([['COOL','cool',true],['HEAT','heat',true],['SPIN −','spin-slower',true],['SPIN +','spin-faster',true],['BLOW','blow',true],['SHAPE','shape',true],['RESTART','restart']]);},
        action(name){act(name);},
        tap(x,y){
          if(y<345)return;
          if(x<60)act('cool');else if(x<120)act('heat');else if(x<180)act('spin-slower');else if(x<240)act('spin-faster');else if(x<300)act('blow');else act('shape');
        },
        update(dt){const s=state();if(s.ended)return;s.elapsed+=Math.max(0,Math.min(.05,dt));s.remaining=Math.max(0,105-s.elapsed);if(s.remaining<=0){s.ended=true;api.finish(false,'The furnace cooled before the final form was shaped.');}},
        timeout(){const s=state();if(!s.ended){s.ended=true;api.finish(false,'The furnace cooled before the final form was shaped.');}},
        draw(){
          const s=state(),r=recipes[Math.min(s.piece,2)];
          base('#172632');R(0,0,360,450,'#172632');
          T('POCKET GLASSBLOWER',180,27,19,'#f5d7a0');
          T('FORM '+Math.min(s.piece+1,3)+'/3  ·  DEFECTS '+s.defects+'/3  ·  '+Math.ceil(s.remaining)+'s',180,54,10,'#b9d6d8');
          R(22,74,316,54,'#263f4a',12);T(r.name,180,96,15,'#f4c98e');
          T('MASTER PROFILE',92,151,10,'#b5d2d1');T('YOUR GATHER',267,151,10,'#b5d2d1');
          R(22,164,316,151,'#203944',14);
          const ys=[190,216,242,268,294];
          for(let i=0;i<5;i++){
            const target=r.profile[i]*12,actual=(s.breaths+1)*r.profile[i]*3;
            R(45,ys[i]-8,115,16,'#142a35',5);R(200,ys[i]-8,115,16,'#142a35',5);
            R(102-target/2,ys[i]-6,target,12,'#80b9bb',4);
            R(257-actual/2,ys[i]-6,actual,12,'#f0a66f',4);
          }
          O(180,329,28,'#ed9b61');O(180,329,18,'#ffcf88');O(180,329,9,'#fff0c4');
          R(22,352,316,56,'#2b4651',10);
          const labels=['COOL','HEAT','SPIN −','SPIN +','BLOW','SHAPE'],xs=[48,101,154,207,260,315];
          labels.forEach((label,i)=>{R(xs[i]-23,359,46,32,i===5?'#b16b4d':'#45616b',7);T(label,xs[i],379,9,'#fff0d8');});
          T('TEMP '+s.temp+'°  ·  SPIN '+s.spin+'/5  ·  BREATH '+s.breaths+'/4',180,430,10,'#d5e5df');
          T('FORMED '+s.formed+'/3  ·  SCORE '+s.score,180,444,9,'#e7c99d');
        }
      };
    }
  );
})();
