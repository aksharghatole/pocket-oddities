/* Pocket Butterfly Nursery — build the right host-and-nectar habitat for three butterflies. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Butterfly Nursery','puzzle','🦋','Create the right habitat for three visiting butterflies by choosing their host plant and nectar source.','Each butterfly needs a host plant for its caterpillar and a nectar plant for the adult. Choose both from the field guide, then check your habitat. Three mistakes end the nursery shift.'],
    api => {
      const {base,R,O,L,T,panel}=api.art;
      const hostPlants=['Milkweed','Parsley','Oak','Nettle'];
      const nectarPlants=['Goldenrod','Zinnia','Willow','Lavender'];
      const visitors=[
        {name:'MONARCH',emoji:'🦋',host:0,nectar:0,fact:'Monarch caterpillars depend on milkweed.'},
        {name:'SWALLOWTAIL',emoji:'🦋',host:1,nectar:1,fact:'Swallowtail caterpillars feed on parsley.'},
        {name:'MOURNING CLOAK',emoji:'🦋',host:2,nectar:2,fact:'Mourning cloak caterpillars use willow and other trees.'}
      ];
      function controls(s){
        if(s.phase==='host')api.controls(hostPlants.map((name,i)=>[name,'host-'+i,true]).concat([['RESTART','restart']]));
        else if(s.phase==='nectar')api.controls(nectarPlants.map((name,i)=>[name,'nectar-'+i,true]).concat([['BACK','back-host'],['RESTART','restart']]));
        else api.controls([['CHANGE HOST','back-host'],['CHANGE NECTAR','back-nectar'],['CHECK HABITAT','check',true],['RESTART','restart']]);
      }
      function reset(s){
        s.round=0;s.phase='host';s.host=-1;s.nectar=-1;s.misses=0;s.remaining=100;s.t=100;
        s.note='Choose a host plant for the caterpillar.';s.elapsed=0;s.score=0;s.ended=false;
        controls(s);
      }
      function next(s){
        s.round++;s.host=-1;s.nectar=-1;s.phase='host';
        if(s.round>=visitors.length){api.finish(true,'Three butterflies have a safe place to grow and feed. Nursery complete!');return;}
        s.note='New visitor! Choose its caterpillar host plant.';controls(s);
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended||s.round>=visitors.length)return;
        if(name==='back-host'){s.phase='host';s.nectar=-1;s.note='Choose a host plant for the caterpillar.';controls(s);return;}
        if(name==='back-nectar'){if(s.host<0)return;s.phase='nectar';s.note='Now choose an adult nectar source.';controls(s);return;}
        if(s.phase==='host'&&name.startsWith('host-')){
          const i=Number(name.slice(5));if(Number.isInteger(i)&&i>=0&&i<hostPlants.length){s.host=i;s.phase='nectar';s.note='Good. Now choose an adult nectar source.';controls(s);}return;
        }
        if(s.phase==='nectar'&&name.startsWith('nectar-')){
          const i=Number(name.slice(7));if(Number.isInteger(i)&&i>=0&&i<nectarPlants.length){s.nectar=i;s.phase='ready';s.note='Habitat selected. Check both plants.';controls(s);}return;
        }
        if(name!=='check'||s.phase!=='ready')return;
        const v=visitors[s.round];
        if(s.host===v.host&&s.nectar===v.nectar){
          api.addScore(20);api.beep(650+s.round*70);
          s.note='Habitat accepted! '+v.fact;
          next(s);
        }else{
          s.misses++;api.beep(170);
          if(s.misses>=3){api.finish(false,'Three habitats were mismatched. Review the field guide and try again.');return;}
          s.phase='host';s.host=-1;s.nectar=-1;s.note='Not quite. '+(s.misses===1?'Check the caterpillar host and adult food.':'One more careful attempt.');controls(s);
        }
      }
      function update(dt){
        const s=api.state;if(s.ended)return;
        s.remaining=Math.max(0,s.remaining-Math.max(0,Math.min(.25,dt||0)));s.t=s.remaining;
        if(s.remaining<=0)api.finish(false,'The nursery shift ended before all three habitats were ready.');
      }
      function draw(){
        const s=api.state,v=visitors[Math.min(s.round,visitors.length-1)];
        base('#172c35');R(10,10,340,430,'#21434a',18);
        T('BUTTERFLY NURSERY',180,38,21,'#ffe5a4');
        T('VISITOR '+Math.min(s.round+1,3)+' / 3',180,66,12,'#c8f2d8');
        panel(25,82,310,65,'#315b57');
        T(v.name,180,108,17,'#fff1c7');
        T('Build a home for caterpillar + adult',180,130,11,'#e0f4e6');
        R(30,164,145,124,'#315b57',12);R(185,164,145,124,'#315b57',12);
        T('CATERPILLAR HOST',102,187,10,'#c8f2d8');
        T(s.host<0?'NOT CHOSEN':hostPlants[s.host].toUpperCase(),102,224,12,s.host<0?'#f7c9a8':'#fff1c7');
        T('🌿',102,260,26,'#ffffff');
        T('ADULT NECTAR',258,187,10,'#c8f2d8');
        T(s.nectar<0?'NOT CHOSEN':nectarPlants[s.nectar].toUpperCase(),258,224,12,s.nectar<0?'#f7c9a8':'#fff1c7');
        T('✿',258,260,27,'#fff1c7');
        R(30,306,300,42,'#17363e',9);
        T(s.phase==='host'?'STEP 1 · CHOOSE A HOST PLANT':s.phase==='nectar'?'STEP 2 · CHOOSE NECTAR': 'STEP 3 · CHECK YOUR HABITAT',180,332,11,'#ffffff');
        T('MISTAKES '+s.misses+'/3   ·   '+Math.ceil(s.remaining)+'s LEFT',180,378,12,'#ffe5a4');
        T(s.note,180,412,10,'#e0f4e6');
      }
      return {
        init(){reset(api.state);},
        action,
        update,
        draw,
        timeout(){if(!api.state.ended)api.finish(false,'The nursery shift timed out.');}
      };
    }
  );
})();