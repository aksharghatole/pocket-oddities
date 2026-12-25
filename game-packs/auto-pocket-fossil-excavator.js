/* Pocket Fossil Excavator — carefully uncover fossil fragments without damaging the specimen. */
(() => {
  'use strict';
  const sites=[
    {name:'JURASSIC SHORE',hint:'A curled ammonite shell lies beneath the shale.',fossils:[1,5,6],fragile:[3,12]},
    {name:'ANCIENT DELTA',hint:'Follow the long leaf impression through the silt.',fossils:[4,8,12],fragile:[2,14]},
    {name:'REEF LIMESTONE',hint:'A small trilobite is preserved in the limestone.',fossils:[2,6,10],fragile:[5,13]}
  ];
  window.PocketOddities.register(
    ['Pocket Fossil Excavator','puzzle','🦴','Excavate three delicate fossil specimens by brushing away sediment and preserving every fragile fragment.','Tap sediment squares to excavate. Find all three fossil fragments at each site before your eight brush strokes run out. Fragile amber inclusions crack if struck. Three cracks end the dig. Complete three sites for 60 points.'],
    api=>{
      const {base,R,O,L,T}=api.art;
      function reset(s){
        Object.assign(s,{score:0,site:0,revealed:[],brushes:8,cracks:0,elapsed:0,remaining:110,ended:false,note:'Brush carefully. Each square can be excavated once.'});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function excavate(index){
        const s=api.state;if(s.ended||!Number.isInteger(index)||index<0||index>=16||s.revealed.includes(index))return;
        s.revealed.push(index);s.brushes--;
        const site=sites[s.site];
        if(site.fossils.includes(index)){
          api.beep(650);s.note='A fossil fragment! '+site.fossils.filter(i=>s.revealed.includes(i)).length+'/3 recovered.';
        }else if(site.fragile.includes(index)){
          s.cracks++;api.beep(130);s.note='CRACK! A fragile inclusion was damaged. '+s.cracks+'/3.';
          if(s.cracks>=3){finish(false,'Three specimens were damaged. The excavation has been stopped.');return;}
        }else{
          api.beep(280);s.note='Loose sediment cleared. Keep following the layer.';
        }
        const found=site.fossils.filter(i=>s.revealed.includes(i)).length;
        if(found===3){
          api.addScore(20);
          if(s.site===sites.length-1){finish(true,'All three fossils recovered intact. The museum collection is complete!');return;}
          s.site++;s.revealed=[];s.brushes=8;s.note=sites[s.site].name+': '+sites[s.site].hint;return;
        }
        if(s.brushes===0){
          s.cracks++;s.note='The brush allowance ran out before the fossil was complete. '+s.cracks+'/3.';
          if(s.cracks>=3){finish(false,'The excavation budget was exhausted and too many specimens were lost.');return;}
          if(s.site===sites.length-1){finish(false,'The final fossil remained buried. The collection is incomplete.');return;}
          s.site++;s.revealed=[];s.brushes=8;s.note=sites[s.site].name+': '+sites[s.site].hint;
        }
      }
      return {
        init(){reset(api.state);api.controls([['RESTART DIG','restart']]);},
        action(name){if(name==='restart')reset(api.state);},
        tap(x,y){
          if(y<136||y>414||x<24||x>336)return;
          const col=Math.floor((x-28)/77),row=Math.floor((y-145)/65);
          if(col>=0&&col<4&&row>=0&&row<4)excavate(row*4+col);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,110-s.elapsed);
          if(s.remaining<=0)finish(false,'The excavation permit expired before the collection was complete.');
        },
        timeout(){finish(false,'The excavation permit expired before the collection was complete.');},
        draw(){
          const s=api.state,site=sites[Math.min(s.site,sites.length-1)];
          base('#252b35');R(0,0,360,450,'#252b35');
          T('FOSSIL EXCAVATOR',180,26,19,'#f2d6a0');
          T('SITE '+(s.site+1)+'/3 · '+site.name,180,51,10,'#b7d9d5');
          T('SCORE '+s.score+'  CRACKS '+s.cracks+'/3  '+Math.ceil(s.remaining)+'s',180,73,10,'#f1c58c');
          R(20,88,320,45,'#39434d',8);
          T(site.hint,180,115,9,'#f1e6d0');
          for(let i=0;i<16;i++){
            const col=i%4,row=Math.floor(i/4),x=28+col*77,y=145+row*65;
            R(x,y,69,57,'#756a57',6);
            if(s.revealed.includes(i)){
              if(site.fossils.includes(i)){
                R(x+5,y+5,59,47,'#c99d5d',5);O(x+34,y+28,13,'#e7d2a1');L(x+15,y+29,x+53,y+25,'#75513b',3);
                T('✦',x+34,y+33,13,'#68462f');
              }else if(site.fragile.includes(i)){
                R(x+5,y+5,59,47,'#573f3b',5);L(x+14,y+12,x+54,y+44,'#e58d78',3);L(x+54,y+12,x+14,y+44,'#e58d78',3);
              }else{
                R(x+5,y+5,59,47,'#a59b84',5);T('·',x+34,y+33,22,'#d9d0b9');
              }
            }else{
              R(x+5,y+5,59,47,'#8c8069',5);L(x+13,y+18,x+55,y+18,'#a99a7b',2);L(x+18,y+35,x+48,y+35,'#a99a7b',2);
              T('?',x+34,y+32,16,'#e8d8b8');
            }
          }
          T('BRUSHES LEFT '+s.brushes+'  ·  FRAGMENTS '+site.fossils.filter(i=>s.revealed.includes(i)).length+'/3',180,421,9,'#f0d9ae');
          T(s.note,180,440,8,'#b8d1d0');
        }
      };
    }
  );
})();