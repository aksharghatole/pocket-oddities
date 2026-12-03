/* Pocket Fossil Finder — uncover matching fossil marks in each stone tablet. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Fossil Finder','puzzle','🦴','Read each tablet’s fossil symbol and uncover its three matching marks.','Each stone tablet hides three matching fossil marks. Tap matching tiles to uncover them. Wrong digs add strain; three strains end the expedition. Find all three marks on four tablets.'],
 api=>{
  const {base,R,O,T,L}=api.art;
  const boards=[
   {target:'○',tiles:['△','○','□','✕','○','△','□','○','✕']},
   {target:'△',tiles:['△','□','○','△','✕','□','○','△','✕']},
   {target:'□',tiles:['✕','□','△','○','□','✕','△','○','□']},
   {target:'◇',tiles:['○','◇','✕','△','◇','□','◇','✕','○']}
  ];
  const centers=i=>[55+(i%3)*125,138+Math.floor(i/3)*84];
  function init(){const m=api.state;m.board=0;m.found=0;m.strain=0;m.open=[];m.phase='search';m.note='Tap the three matching fossil marks.';}
  function tap(x,y){const m=api.state;if(m.phase!=='search'||y<105||y>390)return;const c=Math.floor((x-24)/104),r=Math.floor((y-112)/80);if(c<0||c>2||r<0||r>2)return;const i=r*3+c;if(m.open.includes(i))return;m.open.push(i);const board=boards[m.board];if(board.tiles[i]===board.target){m.found++;api.addScore();api.beep(500+m.found*100);m.note='A true fossil mark!';if(m.found===3){m.board++;m.found=0;m.open=[];if(m.board===boards.length){m.phase='done';api.finish(true,'Four tablets restored. The fossil trail is complete.');}else m.note='Tablet cleared. Read the next target.';}}else{m.strain++;m.note='Only stone. Look for the target shape.';if(m.strain>=3){m.phase='done';api.finish(false,'Too many cracked tiles. Restart the dig.');}}}
  return{init,tap,draw(){const m=api.state,b=boards[Math.min(m.board,boards.length-1)];base('#302c27');T('POCKET FOSSIL FINDER',180,33,20,'#f1dfb6');T('TABLET '+Math.min(m.board+1,4)+' / 4     FOUND '+m.found+'/3',180,61,10,'#d2c8b3');R(47,80,266,48,'#574b3d',9);T('FIND THIS MARK',125,105,9,'#d9c6a0');T(b.target,238,113,27,'#f4dfad');for(let i=0;i<9;i++){const [x,y]=centers(i);const open=m.open.includes(i);R(x-43,y-29,86,66,open?'#b19a72':'#74624a',8);if(open){T(b.tiles[i],x,y+9,26,b.tiles[i]===b.target?'#263d31':'#563b35');}else{O(x,y,3,'#927e61');L(x-25,y-12,x+25,y-12,'#8e7b5f',1);}}T('STRAIN '+m.strain+'/3',180,374,10,'#e6c9a3');T(m.note,180,412,9,'#f2e5c8');}};});})();