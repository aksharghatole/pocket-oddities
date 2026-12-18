(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket City Blocks','puzzle','🏙',
    'Find intersections at a given street distance.',
    'Tap an intersection exactly the requested number of blocks from the gold station. Travel horizontally or vertically. Solve four maps before three mistakes.'
  ],api=>{
    const maps=[{x:1,y:1,d:2},{x:3,y:0,d:3},{x:0,y:3,d:4},{x:2,y:2,d:1}];
    const {base,R,O,T,L}=api.art;
    function distance(x,y,m){return Math.abs(x-m.x)+Math.abs(y-m.y);}
    return {
      init(){Object.assign(api.state,{round:0,errors:0,note:'Count horizontal and vertical blocks.'});},
      tap(x,y){
        const s=api.state;if(s.ended||x<39||x>=319||y<99||y>=379)return;
        const col=Math.floor((x-39)/70),row=Math.floor((y-99)/70),m=maps[s.round];
        if(distance(col,row,m)!==m.d){
          s.errors++;s.note='Count street blocks from the station.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three intersections missed.');
          return;
        }
        api.addScore(15);api.beep(620);
        if(s.round===3){api.finish(true,'All four maps solved!');return;}
        s.round++;s.note='Next map ready.';
      },
      draw(){
        const s=api.state,m=maps[s.round];
        base('#263146');T('POCKET CITY BLOCKS',180,25,17,'#ffe0a1');
        T('MAP '+(s.round+1)+'/4 · ERRORS '+s.errors+'/3',180,50,12,'#d5e2eb');
        T('Find distance '+m.d,180,78,17,'#71d8c4');
        R(39,99,280,280,'#344e65',10);
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
          const x=74+i*70,y=134+j*70;
          if(i<3)L(x,y,x+70,y,'#70839a',5);
          if(j<3)L(x,y,x,y+70,'#70839a',5);
        }
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
          const station=i===m.x&&j===m.y;
          O(74+i*70,134+j*70,20,station?'#a16d39':'#32796e');
          T(station?'S':String.fromCharCode(65+i)+(j+1),74+i*70,134+j*70,14,'#ffffff');
        }
        T(s.note,180,420,12,'#d5e2eb');
      }
    };
  });
})();
