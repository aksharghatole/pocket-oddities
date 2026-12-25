import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-wind-farm-planner.js',import.meta.url),'utf8');
function boot(){
  let metadata,factory,buttons=[],outcome=null;
  const state={score:0,ended:false};
  const api={
    state,
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(value){buttons=value;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return {game,state,metadata,buttons,outcome:()=>outcome};
}
function choose(g,indices){for(const i of indices)g.game.action('site-'+i);}
function complete(g){
  choose(g,[0,5,7]);g.game.action('inspect');
  choose(g,[0,4,8]);g.game.action('inspect');
  choose(g,[1,3,8]);g.game.action('inspect');
}
test('registers one strategy pack and accessible planning controls',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Wind Farm Planner','strategy']);
  expect(g.buttons.map(b=>b[1])).toEqual(['inspect','clear','restart']);
});
test('commissions all three wind farms for a perfect 60 points',()=>{
  const g=boot();complete(g);
  expect(g.outcome()?.won).toBe(true);
  expect(g.state.score).toBe(60);
  expect(g.state.stage).toBe(3);
});
test('wake interference reduces output and can be corrected',()=>{
  const g=boot();choose(g,[0,1,5]);g.game.action('inspect');
  expect(g.state.mistakes).toBe(1);
  expect(g.state.lastOutput).toBe(21);
  g.game.action('site-1');g.game.action('site-7');g.game.action('inspect');
  expect(g.state.stage).toBe(1);
  expect(g.state.score).toBe(20);
});
test('blocked ground cannot be selected and layout can be cleared',()=>{
  const g=boot();g.game.action('site-4');expect(g.state.selected).toEqual([]);
  choose(g,[0,5]);g.game.action('clear');expect(g.state.selected).toEqual([]);
});
test('three underpowered arrays end the planning shift',()=>{
  const g=boot();choose(g,[1,2,3]);
  for(let i=0;i<3;i++)g.game.action('inspect');
  expect(g.outcome()?.won).toBe(false);
  expect(g.state.mistakes).toBe(3);
});
test('restart restores the first site, score and timer',()=>{
  const g=boot();choose(g,[0,5,7]);g.game.action('inspect');g.game.action('restart');
  expect(g.state.stage).toBe(0);expect(g.state.score).toBe(0);
  expect(g.state.mistakes).toBe(0);expect(g.state.remaining).toBe(110);
});
test('timeout ends an unfinished farm',()=>{
  const g=boot();g.game.update(111);
  expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen completes all three layouts',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Wind Farm Planner');
  await page.getByRole('button',{name:'Play Pocket Wind Farm Planner',exact:true}).tap();
  const canvas=page.locator('canvas').first();
  const tapSite=async(index)=>{
    const box=await canvas.boundingBox();
    const row=Math.floor(index/3),col=index%3;
    await page.touchscreen.tap(box.x+(71+col*104)*box.width/360,box.y+(164+row*86)*box.height/450);
  };
  for(const [sites] of [[[0,5,7]],[[0,4,8]],[[1,3,8]]]){
    for(const site of sites)await tapSite(site);
    await page.getByRole('button',{name:'INSPECT ARRAY',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
