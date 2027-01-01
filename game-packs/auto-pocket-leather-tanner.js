/* Pocket Leather Tanner — balance tannery bath acidity, temperature and tannin for three hides. */
(() => {
  'use strict';
  const hides = [
    {name:'VEGETABLE-TAN WALLET',ph:40,temp:24,tannin:6,detail:'Firm natural grain · warm brown finish'},
    {name:'SOFT SATCHEL',ph:35,temp:28,tannin:4,detail:'Supple hand · even, open grain'},
    {name:'HARNESS STRAP',ph:45,temp:22,tannin:8,detail:'Dense structure · durable finish'}
  ];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  window.PocketOddities.register(
    ['Pocket Leather Tanner','strategy','👜','Tune a small tannery bath to finish three different leather hides with the right acidity, temperature and tannin load.','Read each hide card. Adjust bath pH in 0.5 steps, temperature in 1°C steps and tannin dose in 1-point steps. Tap TAN HIDE only when all three values match the recipe. Three spoiled hides or the 120-second timer ends the shift; three clean hides earn 60 points.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const controls=[
        ['pH −0.5','ph-down',true],['pH +0.5','ph-up',true],
        ['TEMP −1°','temp-down',true],['TEMP +1°','temp-up',true],
        ['TANNIN −','tannin-down',true],['TANNIN +','tannin-up',true],
        ['TAN HIDE','tan',true],['RESTART','restart',true]
      ];
      function load(s,index){
        s.hide=index;s.ph=40;s.temp=25;s.tannin=5;
        s.note='Match bath pH, temperature and tannin dose, then tan the hide.';
      }
      function reset(s){
        Object.assign(s,{score:0,errors:0,remaining:120,elapsed:0,ended:false});
        load(s,0);
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended||s.hide>=hides.length)return;
        if(name==='ph-down')s.ph=clamp(s.ph-5,25,60);
        if(name==='ph-up')s.ph=clamp(s.ph+5,25,60);
        if(name==='temp-down')s.temp=clamp(s.temp-1,18,34);
        if(name==='temp-up')s.temp=clamp(s.temp+1,18,34);
        if(name==='tannin-down')s.tannin=clamp(s.tannin-1,1,10);
        if(name==='tannin-up')s.tannin=clamp(s.tannin+1,1,10);
        if(name==='tan'){
          const h=hides[s.hide];
          if(s.ph!==h.ph||s.temp!==h.temp||s.tannin!==h.tannin){
            s.errors++;s.note='Bath out of specification. Adjust and try this hide again · '+s.errors+'/3';
            api.beep(170);
            if(s.errors>=3)api.finish(false,'Three hides were spoiled. The tannery shift is over.');
            return;
          }
          api.addScore(20);
          s.hide++;
          if(s.hide===hides.length){api.finish(true,'Three hides tanned to specification. A flawless tannery shift!');return;}
          load(s,s.hide);
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);
          if(s.remaining===0)api.finish(false,'The tannery shift ran out of time.');
        },
        draw(){
          const s=api.state,h=hides[Math.min(s.hide,hides.length-1)];
          base('#211c24');
          T('LEATHER TANNERY',180,35,21,'#f2d3a0');
          T(s.hide>=hides.length?'ALL HIDES FINISHED':'HIDE '+(s.hide+1)+' / 3',180,63,12,'#b9d9c8');
          R(25,83,310,112,'#49372e',15);
          T(h.name,180,108,15,'#fff0d6');
          T(h.detail,180,132,10,'#e2c4a4');
          T('TARGET  pH '+(h.ph/10).toFixed(1)+'   '+h.temp+'°C   TANNIN '+h.tannin,180,166,11,'#f7d18a');
          R(35,213,290,112,'#302a31',13);
          T('YOUR BATH',180,237,12,'#b9d9c8');
          T('pH  '+(s.ph/10).toFixed(1),90,270,18,'#f3d39b');
          T('TEMP  '+s.temp+'°C',180,270,15,'#f3d39b');
          T('TANNIN  '+s.tannin,270,270,14,'#f3d39b');
          R(35,344,290,12,'#5b514b',6);
          R(35,344,290*(s.remaining/120),12,'#c9a36c',6);
          T(Math.ceil(s.remaining)+'s LEFT   ·   ERRORS '+s.errors+'/3',180,380,12,'#fff0d6');
          T(s.note,180,414,10,'#c9c0b7');
        }
      };
    }
  );
})();