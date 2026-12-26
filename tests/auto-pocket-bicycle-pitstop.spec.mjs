import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bicycle-pitstop.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[];
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T','wrap'].map(k=>[k,()=>{}])),
    controls(rows){buttons=rows??[];},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,buttons};
}
const solve=g=>{for(let j=0;j<3;j++){g.game.action('tool-0');g.game.action('tool-1');g.game.action('tool-2');g.game.action('test');}};
test('registers the repair shop and five touch-friendly controls',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Bicycle Pitstop');
 expect(g.buttons.map(b=>b[1])).toEqual(['tool-0','tool-1','tool-2','test','restart']);
});
test('completes all three distinct repair sequences for a perfect score',()=>{
 const g=boot();solve(g);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);g.game.draw();
});
test('rejects road test until all service steps are complete',()=>{
 const g=boot();g.game.action('test');expect(g.state.job).toBe(0);expect(g.state.misses).toBe(0);
});
test('wrong tool costs a strike without advancing the service order',()=>{
 const g=boot();g.game.action('tool-2');expect(g.state.step).toBe(0);expect(g.state.misses).toBe(1);
});
test('three incorrect tool choices close the shop',()=>{
 const g=boot();for(let i=0;i<3;i++)g.game.action('tool-2');
 expect(g.api.result.won).toBe(false);expect(g.state.misses).toBe(3);
});
test('restart resets progress, score, strikes and timer',()=>{
 const g=boot();g.game.action('tool-0');g.game.action('test');g.game.action('restart');
 expect(g.state.job).toBe(0);expect(g.state.step).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.misses).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout fails an unfinished shift',()=>{const g=boot();g.game.update(121);expect(g.api.result.won).toBe(false);});
test('draw remains safe before and after the terminal state',()=>{const g=boot();g.game.draw();solve(g);g.game.draw();expect(g.api.result.won).toBe(true);});
test('Android-sized touchscreen can service and road-test all three bikes',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bicycle Pitstop');
 await page.getByRole('button',{name:'Play Pocket Bicycle Pitstop',exact:true}).tap();
 const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(5);
 for(let i=0;i<3;i++){await controls.filter({hasText:'TOOL 1'}).tap();await controls.filter({hasText:'TOOL 2'}).tap();await controls.filter({hasText:'TOOL 3'}).tap();await controls.filter({hasText:'ROAD TEST'}).tap();}
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});
