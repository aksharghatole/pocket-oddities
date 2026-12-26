import{test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import vm from'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-battery-bench.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,result;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;result={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,api,metadata,result:()=>result};
}
test('registers a battery topology puzzle with touch-friendly controls',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Battery Bench');expect(g.api.buttons).toHaveLength(5);expect(g.state.series).toBe(1);
});
test('series and parallel topology meets all three pack specifications',()=>{
  const g=boot();
  g.game.action('series2');g.game.action('check');expect(g.state.score).toBe(20);expect(g.state.round).toBe(1);
  g.game.action('series4');g.game.action('check');expect(g.state.score).toBe(40);expect(g.state.round).toBe(2);
  g.game.action('series1');g.game.action('check');expect(g.result().won).toBe(true);expect(g.state.score).toBe(60);
});
test('incorrect wiring records faults without advancing the job',()=>{
  const g=boot();g.game.action('check');expect(g.state.errors).toBe(1);expect(g.state.round).toBe(0);
  g.game.action('series4');g.game.action('check');g.game.action('series1');g.game.action('check');
  expect(g.state.errors).toBe(3);expect(g.result().won).toBe(false);
});
test('topology selection is limited to supported series counts',()=>{
  const g=boot();g.game.action('series4');expect(g.state.series).toBe(4);g.game.action('series2');expect(g.state.series).toBe(2);
  g.game.action('unknown');expect(g.state.series).toBe(2);
});
test('timeout ends the shift and restart restores a fresh bench',()=>{
  const g=boot();g.game.timeout();expect(g.result().won).toBe(false);g.game.action('restart');
  expect(g.state.ended).toBe(false);expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(105);
});
test('timer expires from elapsed game time',()=>{
  const g=boot();g.game.update(106);expect(g.result().won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen completes all three battery packs',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Battery Bench');
  await page.getByRole('button',{name:'Play Pocket Battery Bench',exact:true}).tap();
  await page.getByRole('button',{name:'2S · 4 Ah'}).tap();await page.getByRole('button',{name:'CHECK PACK'}).tap();
  await page.getByRole('button',{name:'4S · 2 Ah'}).tap();await page.getByRole('button',{name:'CHECK PACK'}).tap();
  await page.getByRole('button',{name:'1S · 8 Ah'}).tap();await page.getByRole('button',{name:'CHECK PACK'}).tap();
  await expect(page.locator('#game-overlay')).toBeVisible();
  await expect(page.locator('#game-title')).toHaveText('Pocket Battery Bench');
});
