/* Pocket Saffron Sorter — separate crocus stigmas from styles and petals. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Saffron Sorter','puzzle','🌺','Sort a fresh crocus harvest into saffron threads, yellow styles and compost without wasting the delicate flowers.','Read each crocus part, then tap the matching tray: crimson stigma for saffron, golden style for by-product, or violet petal for compost. Sort all 12 parts before the 90-second harvest window closes. Three mistakes spoil the batch.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const items=[
        {kind:'stigma',name:'CRIMSON STIGMA',hint:'Three deep-red thread tips',color:'#d94b45',shape:'thread'},
        {kind:'style',name:'GOLDEN STYLE',hint:'One short yellow connector',color:'#f3c75c',shape:'stem'},
        {kind:'petal',name:'VIOLET PETAL',hint:'Soft purple flower tissue',color:'#a88ad9',shape:'petal'},
        {kind:'stigma',name:'CRIMSON STIGMA',hint:'Long red-orange strands',color:'#e45c3f',shape:'thread'},
        {kind:'petal',name:'VIOLET PETAL',hint:'Broad purple petal piece',color:'#9878c8',shape:'petal'},
        {kind:'style',name:'GOLDEN STYLE',hint:'Pale yellow flower thread',color:'#e9bd50',shape:'stem'},
        {kind:'stigma',name:'CRIMSON STIGMA',hint:'Fine scarlet saffron threads',color:'#c83d38',shape:'thread'},
        {kind:'style',name:'GOLDEN STYLE',hint:'Short golden style section',color:'#f0ca69',shape:'stem'},
        {kind:'petal',name:'VIOLET PETAL',hint:'Purple petal fragment',color:'#b294df',shape:'petal'},
        {kind:'petal',name:'VIOLET PETAL',hint:'Discardable flower tissue',color:'#9270bd',shape:'petal'},
        {kind:'stigma',name:'CRIMSON STIGMA',hint:'Three crimson stigma branches',color:'#df5142',shape:'thread'},
        {kind:'style',name:'GOLDEN STYLE',hint:'Yellow style, not saffron',color:'#e8b94c',shape:'stem'}
      ];
      const bins={stigma:'saffron',style:'byproduct',petal:'compost'};
      const controls=[
        ['SAFFRON THREADS','saffron',true],
        ['YELLOW STYLES','byproduct',true],
        ['COMPOST PETALS','compost',true]
      ];
      function reset(s){
        s.index=0;s.mistakes=0;s.score=0;s.elapsed=0;s.t=90;s.ended=false;
        s.sorted={saffron:0,byproduct:0,compost:0};
        s.note='Choose the correct tray for each crocus part.';
      }
      function sort(name){
        const s=api.state;
        if(s.ended||s.index>=items.length||!Object.hasOwn(bins,items[s.index].kind))return;
        const item=items[s.index];
        if(name===bins[item.kind]){
          s.sorted[name]++;s.score+=5;api.addScore(5);
          s.note='Correct. Keep the harvest moving.';
          api.beep(560);
        }else{
          s.mistakes++;s.note='Mis-sorted part · '+s.mistakes+'/3 batch mistakes';
          api.beep(160);
        }
        s.index++;
        if(s.mistakes>=3){api.finish(false,'Three crocus parts were spoiled. The saffron batch is lost.');return;}
        if(s.index===items.length)api.finish(true,'Twelve crocus parts sorted. A clean saffron harvest, ready for drying!');
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action:sort,
        update(dt){
          const s=api.state;if(s.ended)return;
          s.t=Math.max(0,s.t-dt);
          if(s.t===0)api.finish(false,'The harvest window closed before sorting was complete.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The harvest window closed before sorting was complete.');},
        draw(){
          const s=api.state,item=items[Math.min(s.index,items.length-1)];
          base('#30253b');
          R(0,0,360,450,'#30253b');
          T('SAFFRON SORTER',180,34,22,'#f5d78c');
          T('CROCUS PART '+Math.min(s.index+1,items.length)+' / '+items.length,180,60,11,'#e8d8c2');
          T('BATCH MISTAKES '+s.mistakes+'/3',180,80,10,'#ffaaa0');
          R(28,100,304,188,'#49364d',15);
          R(54,120,252,145,'#f1e5cf',12);
          R(69,135,222,115,'#e2d4b9',8);
          if(item.shape==='thread'){
            L(150,218,128,159,item.color,7);L(180,218,180,151,item.color,7);L(210,218,232,159,item.color,7);
            O(128,157,4,'#f28c64');O(180,149,4,'#f28c64');O(232,157,4,'#f28c64');
          }else if(item.shape==='stem'){
            L(180,220,180,157,item.color,9);O(180,155,8,'#f8dc82');
          }else{
            O(180,190,39,item.color);O(149,168,19,item.color);O(211,168,19,item.color);
            O(180,190,12,'#e6c46c');
          }
          T(item.name,180,244,12,'#49364d');
          T(item.hint,180,275,10,'#f5e8d1');
          R(28,304,304,68,'#49364d',11);
          T('SORTED  '+s.sorted.saffron+' THREADS · '+s.sorted.byproduct+' STYLES · '+s.sorted.compost+' PETALS',180,329,9,'#f5d78c');
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s LEFT',180,354,11,'#ffffff');
          R(28,389,304,34,'#5a4560',9);
          T(s.note,180,411,10,'#fff0dc');
          T('ONE WRONG TRAY WASTES A FLOWER',180,441,9,'#d7bfdc');
        }
      };
    }
  );
})();