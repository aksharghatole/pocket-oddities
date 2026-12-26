import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-glass-etcher.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function complete(g,order,pressure,rinse){
  for(const p of order)g.game.action('point-'+p);
  g.game.action('pressure-'+pressure);g.game.action('rinse-'+rinse);g.game.action('etch');
}
const plans=[
  [['A','C','B','D'],'MEDIUM','SHORT'],
  [['B','D','A','C'],'HIGH','LONG'],
  [['C','A','D','B'],'LOW','MEDIUM']
];
test('registers glass etcher with touch-sized stencil, pressure and rinse controls',()=>{
  const g=boot();expect(g.metadata[0]).toBe('Pocket Glass Etcher');
  expect(g.buttons).toHaveLength(12);expect(g.state.remaining).toBe(120);
});
test('three distinct panes can be etched perfectly',()=>{
  const g=boot();for(const p of plans)complete(g,...p);
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);g.game.draw();
});
test('wrong stencil point resets the trace and costs a strike',()=>{
  const g=boot();g.game.action('point-A');g.game.action('point-B');
  expect(g.state.trace).toEqual([]);expect(g.state.strikes).toBe(1);
});
test('cannot etch before tracing all four points or choosing settings',()=>{
  const g=boot();g.game.action('etch');expect(g.state.strikes).toBe(0);
  for(const p of plans[0][0])g.game.action('point-'+p);
  g.game.action('etch');expect(g.state.pane).toBe(0);
});
test('incorrect pressure or rinse spoils a pane',()=>{
  const g=boot();for(const p of plans[0][0])g.game.action('point-'+p);
  g.game.action('pressure-LOW');g.game.action('rinse-SHORT');g.game.action('etch');
  expect(g.state.strikes).toBe(1);expect(g.state.pane).toBe(0);
});
test('three flawed panes end the workshop',()=>{
  const g=boot();for(let i=0;i<3;i++){for(const p of plans[0][0])g.game.action('point-'+p);g.game.action('pressure-LOW');g.game.action('rinse-LONG');g.game.action('etch');}
  expect(g.outcome()?.won).toBe(false);expect(g.state.strikes).toBe(3);
});
test('restart clears progress, strikes, score and timer',()=>{
  const g=boot();complete(g,...plans[0]);g.game.action('restart');
  expect(g.state.pane).toBe(0);expect(g.state.score).toBe(0);expect(g.state.strikes).toBe(0);
  expect(g.state.trace).toEqual([]);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished workshop',()=>{
  const g=boot();for(let i=0;i<120;i++)g.game.update(1);
  expect(g.outcome()?.won).toBe(false);
});
test('Android compact touchscreen can etch all three panes',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Glass Etcher');
  await page.getByRole('button',{name:'Play Pocket Glass Etcher',exact:true}).tap();
  for(const [path,pressure,rinse] of plans){
    for(const p of path)await page.getByRole('button',{name:'POINT '+p,exact:true}).tap();
    await page.getByRole('button',{name:pressure+' PRESSURE',exact:true}).tap();
    await page.getByRole('button',{name:rinse+' RINSE',exact:true}).tap();
    await page.getByRole('button',{name:'ETCH PANE',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
