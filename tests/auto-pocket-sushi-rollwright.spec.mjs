import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-sushi-rollwright.js',import.meta.url),'utf8');
const plans=[{index:2,time:6.5},{index:3,time:9.15},{index:1,time:3.9}];
function setup(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false};
  const api={
    state,colors:{},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,outcome:()=>outcome};
}
function serveAtTarget(g,index){
  const time=1.29+index*(315/120);
  g.game.update(time);
  g.game.action('serve');
}
test('registers a moving conveyor reflex game with serve and restart controls',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Sushi Belt Chef','reflex']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['serve','restart']);
});
test('serves the requested plate in each of the three windows for 60 points',()=>{
  const g=setup();
  for(const p of plans)serveAtTarget(g,p.index);
  expect(g.outcome()?.won).toBe(true);expect(g.state.order).toBe(3);expect(g.state.score).toBe(60);
});
test('serving outside the window does not consume a mistake',()=>{
  const g=setup();g.game.action('serve');
  expect(g.state.errors).toBe(0);expect(g.state.order).toBe(0);
});
test('a wrong plate in the serving window costs one error',()=>{
  const g=setup();g.game.update(1.29);g.game.action('serve');
  expect(g.state.errors).toBe(1);expect(g.state.order).toBe(0);
});
test('three wrong plates end the shift',()=>{
  const g=setup();g.game.update(1.29);
  for(let i=0;i<3;i++)g.game.action('serve');
  expect(g.outcome()?.won).toBe(false);expect(g.state.errors).toBe(3);
});
test('missing a full belt lap costs an error and cycles the ticket queue',()=>{
  const g=setup();g.game.update(20);
  expect(g.state.errors).toBeGreaterThan(0);expect(g.state.plateIndex).toBeLessThan(5);
});
test('restart resets ticket, belt position, score, errors and timer',()=>{
  const g=setup();serveAtTarget(g,2);g.game.action('restart');
  expect(g.state.order).toBe(0);expect(g.state.plateIndex).toBe(0);expect(g.state.x).toBe(25);
  expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.remaining).toBe(100);
});
test('timeout ends an unfinished dinner rush',()=>{
  const g=setup();g.game.update(101);
  expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen serves three moving plates with the accessible serve control',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sushi Belt Chef');
  await page.getByRole('button',{name:'Play Pocket Sushi Belt Chef',exact:true}).tap();
  const arena=page.locator('#arena');
  const tapWindow=async(waitMs)=>{
    await page.waitForTimeout(waitMs);
    const canvas=page.locator('canvas').last();
    const box=await canvas.boundingBox();
    await page.touchscreen.tap(box.x+box.width*180/360,box.y+box.height*255/450);
  };
  await tapWindow(6500);
  await tapWindow(9150);
  await tapWindow(3900);
  await expect(page.locator('#score')).toHaveText('60');
});
