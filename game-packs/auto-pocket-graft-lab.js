/* Pocket Graft Lab — choose compatible rootstock/scion pairs across three orchard challenges. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Graft Lab','puzzle','🌱','Match fruit-tree scions with compatible rootstocks to build a thriving orchard.','Read each nursery order, then tap the compatible rootstock and scion pair. Complete three grafts before time runs out.'],
    api => {
      const {base,R,O,T}=api.art, U=api.colors;
      const rounds=[
        {name:'THE APPLE ROW',fruit:'Honeycrisp apple',root:'M.26 apple',key:'apple-m26',hint:'Choose a dwarfing apple rootstock.'},
        {name:'THE PEAR TERRACE',fruit:'Conference pear',root:'Quince A',key:'pear-quince',hint:'This pear variety is compatible with quince.'},
        {name:'THE CITRUS HOUSE',fruit:'Meyer lemon',root:'Trifoliate orange',key:'lemon-trifoliate',hint:'Pick the cold-hardy citrus rootstock.'}
      ];
      const choices=[
        ['apple-m26','Honeycrisp × M.26'],['apple-quince','Honeycrisp × Quince'],
        ['pear-quince','Conference × Quince A'],['pear-m26','Conference × M.26'],
        ['lemon-trifoliate','Meyer lemon × Trifoliate'],['lemon-quince','Meyer lemon × Quince'],
        ['apple-trifoliate','Honeycrisp × Trifoliate'],['pear-trifoliate','Conference × Trifoliate'],
        ['lemon-m26','Meyer lemon × M.26']
      ];
      const labels=choices.map(([key,label])=>[label,'graft-'+key,true]);
      function reset(){
        const s=api.state;
        s.round=0;s.mistakes=0;s.remaining=100;s.t=100;s.elapsed=0;
        s.feedback='Choose the right graft for the nursery order.';
        s.ended=false;s.score=0;
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      return {
        init(){reset();api.controls([...labels,['RESTART ORCHARD','restart',true]]);},
        action(name){
          const s=api.state;
          if(name==='restart'){reset();return;}
          if(s.ended||!name.startsWith('graft-'))return;
          const selected=name.slice(6),order=rounds[s.round];
          if(!order)return;
          if(selected===order.key){
            s.feedback='Successful graft! '+order.fruit+' is thriving.';
            api.addScore(20);
            s.round++;
            if(s.round===rounds.length){finish(true,'Three compatible grafts. Your orchard is flourishing!');return;}
          }else{
            s.mistakes++;
            s.feedback='That pairing is incompatible. Check the nursery order.';
            api.beep(180);
            if(s.mistakes>=3)finish(false,'Three failed grafts. Review rootstock compatibility and try again.');
          }
        },
        update(dt){
          const s=api.state;
          if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.remaining=Math.max(0,100-s.elapsed);s.t=s.remaining;
          if(s.remaining<=0)finish(false,'The nursery shift ended before all grafts were completed.');
        },
        timeout(){finish(false,'The nursery shift ended before all grafts were completed.');},
        draw(){
          const s=api.state,order=rounds[Math.min(s.round,2)];
          base('#142b25');
          T('POCKET GRAFT LAB',180,39,22,U.yellow);
          T('ORCHARD '+Math.min(s.round+1,3)+' / 3',180,68,13,U.mint);
          R(24,91,312,116,'#244338',18);
          T(order.name,180,119,15,U.yellow);
          T('SCION: '+order.fruit,180,149,13,U.white);
          T('ROOTSTOCK: '+order.root,180,176,13,U.white);
          T(order.hint,180,193,10,U.muted);
          R(24,224,312,82,'#1d3a30',15);
          O(83,265,25,'#9bd47c');O(180,265,25,'#e4bb67');O(277,265,25,'#b8dc8e');
          T('SCION',83,269,10,'#142b25');T('GRAFT',180,269,10,'#142b25');T('ROOT',277,269,10,'#142b25');
          T('COMPATIBLE PAIRS',180,332,13,U.mint);
          T('Choose one nursery pairing below',180,354,11,U.white);
          R(24,374,312,43,'#244338',12);
          T(s.feedback,180,400,10,s.mistakes?U.yellow:U.white);
          T('FAULTS '+s.mistakes+'/3   ·   TIME '+Math.ceil(s.remaining)+'s',180,443,12,U.muted);
        }
      };
    }
  );
})();
