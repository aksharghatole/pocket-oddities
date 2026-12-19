(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Domino Dock','puzzle','🁫',
    'Cover dock floors with two-cell cargo pallets.',
    'Tap two neighboring empty squares to place a pallet. Tap a placed pallet to lift it. Cover every square of each dock before three invalid placements. Blocked squares cannot be covered.'
  ], api => {
    const docks=[{w:4,h:3,blocked:[]},{w:4,h:4,blocked:[0,3,12,15]},{w:4,h:4,blocked:[5,6,9,10]}];
    const {base,R,T}=api.art;
    function reset(s){s.pallets=[];s.pick=-1;}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Choose two adjacent squares.'});reset(api.state);api.controls([]);},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const d=docks[s.round],size=64,left=(360-d.w*size)/2,top=105;
        const col=Math.floor((x-left)/size),row=Math.floor((y-top)/size);
        if(col<0||col>=d.w||row<0||row>=d.h)return;
        const i=row*d.w+col;
        if(d.blocked.includes(i))return;
        const occupied=s.pallets.findIndex(p=>p.includes(i));
        if(occupied>=0){s.pallets.splice(occupied,1);s.pick=-1;s.note='Pallet lifted.';return;}
        if(s.pick===i){s.pick=-1;return;}
        if(s.pick<0){s.pick=i;return;}
        const a=s.pick;s.pick=-1;
        if(Math.abs(a%d.w-col)+Math.abs(Math.floor(a/d.w)-row)!==1){
          s.errors++;s.note='Squares must share an edge.';api.beep(170);
          if(s.errors>=3)api.finish(false,'Three pallets were rejected.');
          return;
        }
        s.pallets.push([a,i]);api.addScore(10);api.beep(520);s.note='Pallet placed.';
        if(s.pallets.length*2===d.w*d.h-d.blocked.length){
          s.round++;
          if(s.round===docks.length){api.finish(true,'All three docks are covered.');return;}
          reset(s);s.note='Next dock.';
        }
      },
      timeout(){if(!api.state.ended)api.finish(false,'The dock shift ended.');},
      draw(){
        const s=api.state,d=docks[Math.min(s.round,2)],size=64,left=(360-d.w*size)/2,top=105;
        base('#173442');T('DOMINO DOCK',180,30,22,'#f4e7cb');
        T('DOCK '+Math.min(s.round+1,3)+'/3   ERRORS '+s.errors+'/3',180,58,12,'#c4d9df');
        for(let i=0;i<d.w*d.h;i++){
          const x=left+(i%d.w)*size,y=top+Math.floor(i/d.w)*size;
          const p=s.pallets.findIndex(pair=>pair.includes(i));
          R(x+2,y+2,size-4,size-4,d.blocked.includes(i)?'#14242c':s.pick===i?'#e9b961':p>=0?['#63b7aa','#88a9d1','#c99169'][p%3]:'#365969',8);
          if(d.blocked.includes(i))T('×',x+32,y+32,20,'#82949b');
          else if(p>=0)T(String(p+1),x+32,y+32,17,'#173442');
        }
        T(s.note,180,395,13,'#f4d18a');T('Tap a pallet to lift it.',180,430,11,'#c4d9df');
      }
    };
  });
})();
