import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-table-tennis-rally.js',import.meta.url),'utf8');
const guards=[[1,0,2],[2,1,0],[0,2,1]];
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,buttons};
}
function returnShot(g,lane,guard){g.game.update(.82);g.game.action(['left','center','right'][(guard+1)%3]);}
function solve(g){for(const rally of guards){for(const guard of rally){g.game.update(.82);g.game.action(['left','center','right'][(guard+1)%3]);g.game.update(.5);}}}
test('registers the table tennis game and four touch controls',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Table Tennis Rally');
 expect(g.buttons.map(b=>b[1])).toEqual(['left','center','right','restart']);
});
test('wins three rallies with nine legal returns and a perfect score',()=>{
 const g=boot();solve(g);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);g.game.draw();
});
test('opponent-covered lane costs a miss and does not score',()=>{
 const g=boot();g.game.update(.82);g.game.action('center');
 expect(g.state.misses).toBe(1);expect(g.state.score).toBe(0);
});
test('a slightly delayed but still visible return-window tap remains valid',()=>{const g=boot();g.game.update(.66);g.game.action('left');expect(g.state.hits).toBe(1);expect(g.state.misses).toBe(0);});
test('early return is penalized',()=>{
 const g=boot();g.game.action('left');expect(g.state.misses).toBe(1);expect(g.state.hits).toBe(0);
});
test('ball passing the paddle automatically counts as a miss',()=>{
 const g=boot();g.game.update(1.5);expect(g.state.misses).toBe(1);expect(g.state.awaiting).toBe(false);
});
test('three missed returns end the match',()=>{
 const g=boot();for(let i=0;i<3;i++){g.game.update(.82);g.game.action(['left','center','right'][guards[0][i]]);g.game.update(.38);}
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('restart resets score, rallies, misses and timer',()=>{
 const g=boot();g.game.update(.82);g.game.action('center');g.game.action('restart');
 expect(g.state.rally).toBe(0);expect(g.state.ball).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished match',()=>{const g=boot();g.game.update(101);expect(g.api.result.won).toBe(false);});
test('rendering remains safe before and after victory',()=>{const g=boot();g.game.draw();solve(g);g.game.draw();expect(g.api.result.won).toBe(true);});
test('Android-sized touchscreen completes all nine returns',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Table Tennis Rally');
 await page.getByRole('button',{name:'Play Pocket Table Tennis Rally',exact:true}).tap();
 const labels=['RETURN LEFT','RETURN CENTER','RETURN RIGHT'];
 const lanes=[2,1,0,0,2,1,1,0,2];
 const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(4);
 await page.waitForTimeout(900);
 for(let i=0;i<lanes.length;i++){
   await controls.filter({hasText:labels[lanes[i]]}).tap();
   if(i<lanes.length-1)await page.waitForTimeout(1300);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
