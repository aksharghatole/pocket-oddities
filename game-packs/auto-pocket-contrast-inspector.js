/* Pocket Contrast Inspector — tune the lightest text that still meets WCAG AA. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Contrast Inspector','puzzle','◐','Tune text luminance until every sample reaches the WCAG AA contrast target without making the text unnecessarily dark.','Each card shows a paper luminance. Use INK LIGHTER and INK DARKER to tune the text. Find the lightest ink setting that still reaches at least 4.5:1 contrast, then test it. Three failed checks end the audit.'],
    api => {
      const {base,R,O,T}=api.art;
      const samples=[
        {name:'SUNLIT NOTICE',paper:0.95,start:35,target:15},
        {name:'STONE DIRECTORY',paper:0.72,start:30,target:10},
        {name:'DUSK BULLETIN',paper:0.48,start:25,target:5}
      ];
      const ratio=(paper,ink)=>{
        const a=Math.max(paper,ink),b=Math.min(paper,ink);
        return (a+0.05)/(b+0.05);
      };
      const grayHex=linear=>{
        const srgb=linear<=0.0031308?12.92*linear:1.055*Math.pow(linear,1/2.4)-0.055;
        return '#'+Math.round(srgb*255).toString(16).padStart(2,'0').repeat(3);
      };
      function load(s){
        const sample=samples[s.level-1];
        s.ink=sample.start;
        s.note='Find the lightest ink that passes 4.5:1.';
      }
      function miss(s,message){
        s.misses++;
        s.note=message+' '+(3-s.misses)+' checks left.';
        api.beep(170);
        if(s.misses>=3)api.finish(false,'The accessibility audit failed after three incorrect checks.');
      }
      return {
        init(){
          const s=api.state;
          s.level=1;s.misses=0;s.t=110;s.tests=0;
          load(s);
          api.controls([
            ['INK DARKER','ink-down',true],
            ['INK LIGHTER','ink-up',true],
            ['TEST CONTRAST','test',true],
            ['RESTART','restart',true]
          ]);
        },
        action(name){
          const s=api.state;
          if(s.ended)return;
          if(name==='restart'){
            s.score=0;s.level=1;s.misses=0;s.tests=0;s.ended=false;s.t=110;
            load(s);return;
          }
          if(name==='ink-down'){
            s.ink=Math.max(0,s.ink-5);
            s.note='Ink luminance: '+s.ink+'%.';
            api.beep(260);return;
          }
          if(name==='ink-up'){
            s.ink=Math.min(100,s.ink+5);
            s.note='Ink luminance: '+s.ink+'%.';
            api.beep(340);return;
          }
          if(name==='test'){
            s.tests++;
            const sample=samples[s.level-1];
            const measured=ratio(sample.paper,s.ink/100);
            if(s.ink===sample.target&&measured>=4.5){
              api.addScore(20);api.beep(760);
              if(s.level===samples.length){
                api.finish(true,'All three designs meet AA contrast with the lightest passing ink.');
                return;
              }
              s.level++;load(s);
            }else if(measured<4.5){
              miss(s,'Contrast is '+measured.toFixed(2)+':1 — too low.');
            }else{
              miss(s,'Contrast passes, but the ink is darker than necessary.');
            }
          }
        },
        timeout(){
          if(!api.state.ended)api.finish(false,'The audit timer expired before all samples passed.');
        },
        draw(){
          const s=api.state;
          const sample=samples[Math.min(s.level-1,samples.length-1)];
          const ink=s.ink/100;
          const measured=ratio(sample.paper,ink);
          const paper=grayHex(sample.paper);
          const foreground=grayHex(ink);
          base('#18252d');
          T('CONTRAST INSPECTOR',180,31,19,'#f2d79a');
          T('AUDIT '+s.level+'/3  ·  MISSES '+s.misses+'/3',180,59,11,'#9dddc9');
          R(30,82,300,174,'#263c46',14);
          R(48,100,264,112,paper,10);
          T('Aa  Accessible text sample',180,145,19,foreground);
          T(sample.name,180,187,10,foreground);
          T('PAPER LUMINANCE '+Math.round(sample.paper*100)+'%',180,235,10,'#c4d9dc');
          R(30,270,300,72,'#263c46',12);
          T('INK LUMINANCE  '+s.ink+'%',180,291,12,'#f5e8c6');
          R(54,307,252,12,'#53636b',6);
          R(54,307,252*s.ink/100,12,'#f0c978',6);
          T('LIVE CONTRAST  '+measured.toFixed(2)+':1',180,369,17,measured>=4.5?'#9de0bd':'#ffb6a4');
          T('TARGET 4.50:1  ·  LIGHTEST PASSING STEP',180,393,9,'#c6d9d5');
          T(s.note,180,438,9,s.ended?'#ffb6a4':'#e6e0c9');
        }
      };
    }
  );
})();
