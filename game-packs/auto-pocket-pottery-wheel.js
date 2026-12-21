/* Pocket Pottery Wheel — shape three clay vessels to match the kiln cards. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Pottery Wheel','strategy','🏺','Shape three clay vessels by tuning their foot, belly and rim widths before firing.','Choose a vessel band, then tap WIDER or NARROWER. Match all three target widths and fire the pot. Each vessel has eight shaping moves and three failed firings end the workshop.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const clamp=api.helpers.clamp;
      const recipes=[
        {name:'TEA CUP',start:[3,3,2],target:[2,4,3]},
        {name:'WATER JAR',start:[2,4,3],target:[3,5,2]},
        {name:'TALL VASE',start:[3,2,3],target:[2,5,4]}
      ];
      const labels=['FOOT','BELLY','RIM'];
      function reset(s){
        s.stage=0;s.widths=recipes[0].start.slice();s.band=1;s.moves=0;s.misses=0;
        s.note='Shape the highlighted band, then fire.';s.t=100;s.elapsed=0;s.ended=false;s.fired=0;
      }
      function load(s){
        const r=recipes[s.stage];s.widths=r.start.slice();s.band=1;s.moves=0;
        s.note='Shape the '+r.name.toLowerCase()+'.';
      }
      function fire(s){
        if(s.ended)return;
        const target=recipes[s.stage].target;
        if(s.widths.every((v,i)=>v===target[i])){
          const efficiency=Math.max(0,8-s.moves);
          api.addScore(45+efficiency*5);api.beep(760);s.fired++;s.stage++;
          if(s.stage===recipes.length){api.finish(true,'Three balanced vessels fired perfectly. The pottery workshop is complete!');return;}
          load(s);return;
        }
        s.misses++;s.note='The silhouette is off. Compare each band with the kiln card.';
        api.beep(160);
        if(s.misses>=3)api.finish(false,'Three misshapen pots cracked in the kiln. Try the workshop again.');
      }
      return {
        init(){
          const s=api.state;reset(s);
          api.controls([['FOOT','band-foot',true],['BELLY','band-belly',true],['RIM','band-rim',true],['NARROWER','narrow',true],['WIDER','wide',true],['FIRE POT','fire',true],['RESTART','restart',false]]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='band-foot'){s.band=0;return;}
          if(name==='band-belly'){s.band=1;return;}
          if(name==='band-rim'){s.band=2;return;}
          if(name==='fire'){fire(s);return;}
          if(name!=='wide'&&name!=='narrow')return;
          if(s.moves>=8){s.note='Eight shaping moves used. Fire the vessel or restart.';return;}
          const next=s.widths[s.band]+(name==='wide'?1:-1);
          if(next<1||next>6){s.note='The clay cannot be shaped beyond this width.';return;}
          s.widths[s.band]=next;s.moves++;s.note=labels[s.band]+' set to '+next+'.';
          api.beep(340);
        },
        tap(x,y){
          const s=api.state;
          if(y>335&&y<410){
            if(x<120)s.band=0;else if(x<240)s.band=1;else s.band=2;
          }else if(y>=410)this.action('fire');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.05,dt));
          if(s.elapsed>=100)api.finish(false,'The clay dried before the final vessel was fired.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The clay dried before the final vessel was fired.');},
        draw(){
          const s=api.state,r=recipes[Math.min(s.stage,2)],target=r.target;
          base('#182a35');
          T('POCKET POTTERY WHEEL',180,28,19,'#f4d9a2');
          T('VESSEL '+Math.min(s.stage+1,3)+' / 3  ·  CRACKS '+s.misses+'/3',180,53,11,'#b8d8d4');
          R(22,75,316,250,'#263e48',16);
          T(r.name,180,99,14,'#f3c88b');
          const cy=[153,207,261],scale=17;
          for(let i=0;i<3;i++){
            const width=s.widths[i]*scale,targetWidth=target[i]*scale;
            R(52,cy[i]-15,256,30,'#192d36',8);
            R(180-targetWidth,cy[i]-11,targetWidth*2,22,'#476a70',5);
            R(180-width,cy[i]-13,width*2,26,i===s.band?'#f1b96f':'#d28e61',6);
            if(i===s.band)S(180,cy[i],width*scale+5,'#ffe7b2',2);
            T(labels[i],48,cy[i]+4,9,'#a9c9c8');
            T(String(target[i]),315,cy[i]+4,11,'#f5d8a3');
          }
          T('CLAY WIDTH',180,298,10,'#9fbfc0');
          R(35,342,290,45,'#1d333d',10);
          T('SELECTED: '+labels[s.band]+'  ·  '+s.widths[s.band]+' / 6',180,360,12,'#f5d8a3');
          T('MOVES '+s.moves+'/8  ·  FIRED '+s.fired+'/3',180,406,11,'#b9d5d1');
          T(s.note,180,436,10,'#f4d8ad');
        }
      };
    }
  );
})();
