import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-luggage-carousel.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata;
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
  const game=factory(api);game.init();return{game,state,api,metadata};
}
const targets=[0,2,1,3,0,3,2,1];
function alignAndRelease(g,target){
  const gate=(2-g.state.rotation+4)%4;
  const clockwise=(2-target+4)%4;
  const turns=(clockwise-g.state.rotation+4)%4;
  if(turns<=2)for(let i=0;i<turns;i++)g.game.action('right');
  else for(let i=0;i<4-turns;i++)g.game.action('left');
  g.game.action('release');
}
test('registers the carousel with large touch controls',()=>{
  const g=boot();
  expect(g.metadata[0]).toBe('Pocket Luggage Carousel');
  expect(g.api.buttons.map(x=>x[1])).toEqual(['left','right','release','restart']);
});
test('all eight tagged suitcases can reach their correct collection bay',()=>{
  const g=boot();
  for(const target of targets)alignAndRelease(g,target);
  expect(g.api.result.won).toBe(true);
  expect(g.state.bag).toBe(8);
  expect(g.state.score).toBe(480);
  expect(g.state.misroutes).toBe(0);
});
test('wrong releases count as misroutes and the third ends the shift',()=>{
  const g=boot();
  g.game.action('release');g.game.action('release');g.game.action('release');g.game.action('release');
  expect(g.state.misroutes).toBe(3);
  expect(g.api.result.won).toBe(false);
});
test('carousel rotation wraps in both directions',()=>{
  const g=boot();
  g.game.action('left');expect(g.state.rotation).toBe(3);
  g.game.action('right');expect(g.state.rotation).toBe(0);
  g.game.action('right');g.game.action('right');g.game.action('right');g.game.action('right');
  expect(g.state.rotation).toBe(0);
});
test('restart resets bag count, rotation, score, errors and clock',()=>{
  const g=boot();alignAndRelease(g,0);g.game.action('restart');
  expect(g.state.bag).toBe(0);expect(g.state.rotation).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.misroutes).toBe(0);expect(g.state.timer).toBe(100);expect(g.state.ended).toBe(false);
});
test('timer expiry ends the shift',()=>{
  const g=boot();g.game.update(101);
  expect(g.api.result.won).toBe(false);expect(g.state.timer).toBe(0);
});
test('compact Android touchscreen can rotate and release cases',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Luggage Carousel');
  await page.getByRole('button',{name:'Play Pocket Luggage Carousel',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Luggage Carousel');
  await page.getByRole('button',{name:'TURN LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'RELEASE CASE',exact:true}).tap();
  await expect(page.locator('#game-controls')).toContainText('RELEASE CASE');
});