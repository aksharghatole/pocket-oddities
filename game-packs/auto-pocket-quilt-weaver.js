/* Pocket Quilt Weaver — match woven patchwork patterns with selectable yarn and direct canvas taps. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Quilt Weaver','puzzle','🧵','Recreate three patchwork patterns by choosing yarn colours and stitching each square into place.','Study the sample quilt, choose GOLD, TEAL or INDIGO yarn, then tap squares on your quilt to fill them. CHECK WEAVE submits the pattern. You can change any square before checking. Three incorrect quilts end the session.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const palette=['#f2c66d','#62d4b5','#788ee8'];
      const names=['GOLD','TEAL','INDIGO'];
      const quilts=[
        {name:'SUNRISE PATCH',cells:[0,1,2,1,2,0,2,0,1]},
        {name:'TIDAL GARDEN',cells:[2,2,1,0,1,0,1,0,2]},
        {name:'NIGHT BLOOM',cells:[1,0,1,2,0,2,0,2,1]}
      ];
      const centers=[];
      for(let row=0;row<3;row++)for(let col=0;col<3;col++)centers.push([85+col*95,260+row*62]);
      function reset(s){
        s.score=0;s.round=0;s.cells=Array(9).fill(-1);s.yarn=0;s.misses=0;
        s.timer=105;s.note='Choose a yarn, then stitch the nine squares.';s.ended=false;s.t=105;
      }
      function select(name){
        const n=names.findIndex(v=>v.toLowerCase()===name);
        if(n>=0){api.state.yarn=n;api.beep(360+n*90);}
      }
      function check(s){
        if(s.cells.some(v=>v<0)){s.note='Every patch needs a yarn colour before checking.';api.beep(180);return;}
        const target=quilts[s.round].cells;
        if(s.cells.every((v,i)=>v===target[i])){
          api.addScore(20);api.beep(650+s.round*70);s.round++;
          if(s.round===quilts.length){api.finish(true,'All three quilts match their patterns. The patchwork collection is complete!');return;}
          s.cells=Array(9).fill(-1);s.note=quilts[s.round].name+' — a new pattern is ready.';
        }else{
          s.misses++;s.note='Not quite. Compare each patch with the sample and try again.';api.beep(155);
          if(s.misses>=3)api.finish(false,'Three quilts were woven incorrectly. Take another look at the sample patterns.');
        }
      }
      return {
        init(){
          reset(api.state);
          api.controls([['GOLD YARN','yarn-gold',true],['TEAL YARN','yarn-teal',true],['INDIGO YARN','yarn-indigo',true],['CHECK WEAVE','check',true],['RESTART','restart']]);
        },
        action(name){
          const s=api.state;
          if(name==='restart'){reset(s);return;}
          if(s.ended)return;
          if(name==='check'){check(s);return;}
          if(name.startsWith('yarn-')){select(name.slice(5));return;}
        },
        tap(x,y){
          const s=api.state;if(s.ended||y<226||y>430)return;
          const index=centers.findIndex(([cx,cy])=>Math.abs(cx-x)<=36&&Math.abs(cy-y)<=27);
          if(index<0)return;
          s.cells[index]=s.yarn;s.note='Patch '+(index+1)+' stitched with '+names[s.yarn]+'.';api.beep(420);
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.timer=Math.max(0,s.timer-Math.max(0,Number(dt)||0));
          if(s.timer<=0)api.finish(false,'The quilting session ran out of time.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The quilting session ran out of time.');},
        draw(){
          const s=api.state,q=quilts[Math.min(s.round,2)];
          base('#25233a');R(0,0,360,450,'#25233a');
          T('POCKET QUILT WEAVER',180,27,18,U.yellow);
          T('QUILT '+Math.min(s.round+1,3)+' / 3  ·  MISSES '+s.misses+'/3',180,52,11,U.mint);
          T(q.name,180,78,13,U.white);
          T('SAMPLE',180,101,10,U.muted);
          q.cells.forEach((v,i)=>{
            const x=116+(i%3)*64,y=119+Math.floor(i/3)*34;
            R(x-14,y-13,28,26,palette[v],5);S(x,y,14,'#ffffff88',1);
          });
          T('YOUR QUILT',180,222,10,U.muted);
          centers.forEach(([x,y],i)=>{
            const v=s.cells[i];
            R(x-35,y-25,70,50,v<0?'#45445e':palette[v],7);
            S(x,y,36,'#ffffffa0',2);
            if(v<0)T('＋',x,y,23,'#d8d7e8');
            else T(names[v].slice(0,1),x,y,18,'#24243a');
          });
          R(38,439,284,2,'#77738f');
          T('ACTIVE YARN: '+names[s.yarn]+'   ·   '+Math.ceil(s.timer)+'s',180,426,11,U.white);
          T(s.note,180,448,9,U.muted);
        }
      };
    }
  );
})();
