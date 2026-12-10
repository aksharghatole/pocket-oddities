/* Pocket Pixel Conservator — restore tiny pixel mosaics from their row and column clues. */
(()=>{'use strict';window.PocketOddities.register(['Pocket Pixel Conservator','puzzle','🖼️','Restore three tiny mosaics using only their row and column run clues.','Tap squares to fill or clear them. Read the numbers at each edge, then press CHECK. Restore three mosaics; three wrong checks end the shift.'],api=>{
const{base,R,T}=api.art,U=api.colors;
const patterns=[
['00100','01110','11111','01110','00100'],
['11011','11111','01110','01110','00100'],
['00100','01110','11111','10101','10101']
];
function clues(line){const out=[];let n=0;for(const c of line){if(c==='1')n++;else if(n){out.push(n);n=0}}if(n)out.push(n);return out.length?out.join(' '):'—'}
function current(){const m=api.state;m.solution=patterns[m.level].map(r=>r.split(''));m.filled=new Set();m.note='Read the edge clues, then restore the picture.'}
return{init(){const m=api.state;m.t=null;m.level=0;m.misses=0;m.note='Restore the tiny pictures.';current();api.controls([['CHECK PICTURE','check',true],['CLEAR','clear']])},
action(name){const m=api.state;if(name==='clear'){m.filled.clear();return}if(name!=='check')return;const ok=patterns[m.level].every((row,y)=>row.split('').every((v,x)=>m.filled.has(y*5+x)===(v==='1')));if(ok){api.addScore(1);m.level++;if(m.level>=patterns.length){api.finish(true,'Three mosaics restored. The museum lights are back!');return}current()}else{m.misses++;m.note='The edge clues do not match yet. Try another arrangement.';api.beep(170);if(m.misses>=3)api.finish(false,'Three checks missed the pattern. The archive will wait for another visit.')}},
tap(x,y){const m=api.state;if(x<99||x>301||y<150||y>352)return;const col=Math.floor((x-100)/40),row=Math.floor((y-152)/40);if(col<0||col>4||row<0||row>4)return;const i=row*5+col;if(m.filled.has(i))m.filled.delete(i);else m.filled.add(i)},
draw(){const m=api.state;base('#181d37');if(m.level>=patterns.length){T('ARCHIVE RESTORED',180,225,20,U.mint);return}T('PIXEL CONSERVATOR',180,36,19,U.yellow);T('MOSAIC '+(m.level+1)+' / 03 · MISSES '+m.misses+'/03',180,66,12,U.mint);const grid=patterns[m.level];for(let c=0;c<5;c++)T(clues(grid.map(r=>r[c]).join('')),120+c*40,125,10,U.white);for(let r=0;r<5;r++){T(clues(grid[r]),57,172+r*40,11,U.yellow);for(let c=0;c<5;c++){const x=100+c*40,y=152+r*40;R(x,y,38,38,m.filled.has(r*5+c)?U.mint:'#303a57',3);R(x+2,y+2,34,34,m.filled.has(r*5+c)?U.mint:'#202944',2)}}T('ROW CLUES ←     COLUMN CLUES ↑',180,375,10,U.muted);T(m.note,180,420,11,U.white)}}})})();