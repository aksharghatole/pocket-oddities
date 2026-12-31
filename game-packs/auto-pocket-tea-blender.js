/* Pocket Tea Blender — tune three botanical ingredients into balanced tea recipes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Tea Blender','puzzle','🍵','Blend Assam, Darjeeling and mint into three signature cups.','Adjust the tea blend in 5% steps. Mint fills the remaining percentage. Brew when the recipe matches exactly.'],
    api => {
      const {base,R,T}=api.art, U=api.colors;
      const recipes=[
        {name:'SUNRISE BREAKFAST',assam:50,darjeeling:35,mint:15,profile:'Bold body · bright finish'},
        {name:'HIGHLAND GARDEN',assam:30,darjeeling:50,mint:20,profile:'Floral lift · cool finish'},
        {name:'MINT EVENING',assam:65,darjeeling:20,mint:15,profile:'Deep malt · gentle mint'}
      ];
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      function controls(){
        api.controls([
          ['ASSAM −','assam-down'],['ASSAM +','assam-up'],
          ['DARJEELING −','darjeeling-down'],['DARJEELING +','darjeeling-up'],
          ['MINT −','mint-down'],['MINT +','mint-up'],
          ['BREW THIS BLEND','brew',true]
        ]);
      }
      function adjust(m,key,delta){
        const next=clamp(m[key]+delta,0,100);
        const other=key==='assam'?'darjeeling':'assam';
        if(next+m[other]>100)m[other]=100-next;
        m[key]=next;m.mint=100-m.assam-m.darjeeling;
      }
      function nextBatch(m){
        m.batch++;m.assam=40;m.darjeeling=40;m.mint=20;
        m.note=m.batch<3?'New leaves weighed. Tune the next recipe.':'All three blends are ready.';
      }
      return {
        init(){
          const m=api.state;
          m.t=110;m.batch=0;m.assam=40;m.darjeeling=40;m.mint=20;
          m.misses=0;m.note='Tune the first recipe, then brew.';m.lastResult='';
          controls();
        },
        action(name){
          const m=api.state;if(m.ended||m.batch>=3)return;
          if(name==='assam-up')adjust(m,'assam',5);
          else if(name==='assam-down')adjust(m,'assam',-5);
          else if(name==='darjeeling-up')adjust(m,'darjeeling',5);
          else if(name==='darjeeling-down')adjust(m,'darjeeling',-5);
          else if(name==='mint-up')adjust(m,'darjeeling',-5);
          else if(name==='mint-down')adjust(m,'darjeeling',5);
          else if(name==='brew'){
            const target=recipes[m.batch];
            if(m.assam===target.assam&&m.darjeeling===target.darjeeling&&m.mint===target.mint){
              api.addScore(20);m.lastResult='A perfectly balanced cup!';
              if(m.batch===2){api.finish(true,'Three signature blends perfected. The tea room is open!');return;}
              nextBatch(m);
            }else{
              m.misses++;m.lastResult='Not quite — adjust the blend and try again.';
              m.note='Recipe '+(m.batch+1)+' needs another adjustment.';
              if(m.misses>=3)api.finish(false,'Three cups missed their recipe. Recalibrate your blend and try again.');
            }
          }
        },
        tap(x,y){
          if(y>365&&y<445){if(x<180)this.action('assam-up');else this.action('brew');}
        },
        timeout(){const m=api.state;if(!m.ended)api.finish(false,'The tea service ran out of time.');},
        draw(){
          const m=api.state,recipe=recipes[Math.min(m.batch,2)];
          base('#172a2a');
          T('POCKET TEA BLENDER',180,38,20,U.yellow);
          T('BATCH '+Math.min(m.batch+1,3)+' / 3 · '+recipe.name,180,70,13,U.white);
          T(recipe.profile,180,94,11,U.muted);
          R(38,122,284,168,'#25413b',18);
          T('YOUR BLEND',180,148,12,U.mint);
          const rows=[['ASSAM',m.assam,'#c98a52'],['DARJEELING',m.darjeeling,'#e8c76a'],['MINT',m.mint,'#72c99a']];
          rows.forEach(([label,value,color],i)=>{
            const y=183+i*38;
            T(label,85,y,11,U.white);
            R(125,y-8,150,14,'#142521',7);
            R(125,y-8,150*value/100,14,color,7);
            T(value+'%',294,y,12,U.white);
          });
          R(38,310,284,42,'#25413b',12);
          T(m.lastResult||m.note,180,336,11,m.misses>=2?U.orange:U.white);
          T('MINT IS THE REMAINING SHARE · 5% STEPS',180,386,10,U.muted);
          T('CUPS PERFECTED: '+m.score+'   ·   MISSES: '+m.misses+'/3',180,425,12,U.yellow);
        }
      };
    }
  );
})();
