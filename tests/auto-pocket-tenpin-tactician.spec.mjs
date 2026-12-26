import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-tenpin-tactician.js',import.meta.url),'utf8');
const targets=[{aim:0,power:2},{aim:-1,power:3},{aim:1,power:1}];
function boot(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false};
  const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();return{metadata,state,api,game,outcome:()=>outcome};
}
function tick(g){for(let i=0;i<4;i++)g.game.update(.2);}
function setShot(g,target){
  while(g.state.aim<target.aim)g.game.action('right');
  while(g.state.aim>target.aim)g.game.action('left');
  while(g.state.power<target.power)g.game.action('power-up');
  while(g.state.power>target.power)g.game.action('power-down');
}
test('registers accessible bowling controls and the first lane pattern',()=>{
  const g=boot();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Tenpin Tactician','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toEqual(['left','right','power-down','power-up','roll','restart']);
  expect(g.state.pins).toBe(10);expect(g.state.remaining).toBe(120);
});
test('three perfect pocket shots earn a 60-point victory',()=>{
  const g=boot();
  for(const target of targets){setShot(g,target);g.game.action('roll');tick(g);}
  expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.frame).toBe(3);
});
test('a first-ball miss can be corrected into a spare',()=>{
  const g=boot();g.game.action('right');g.game.action('roll');tick(g);
  expect(g.state.pins).toBe(3);expect(g.state.rolls).toBe(1);
  g.game.action('left');g.game.action('roll');tick(g);
  expect(g.state.score).toBe(15);expect(g.state.frame).toBe(1);
});
test('three completely missed frames end the session',()=>{
  const g=boot();
  for(let frame=0;frame<3;frame++){
    g.game.action('left');g.game.action('left');g.game.action('left');g.game.action('power-down');
    g.game.action('roll');tick(g);g.game.action('roll');tick(g);
  }
  expect(g.outcome()?.won).toBe(false);expect(g.state.faults).toBe(3);
});
test('restart restores the first rack, aim, power and timer',()=>{
  const g=boot();g.game.action('right');g.game.action('roll');tick(g);g.game.action('restart');
  expect(g.state.frame).toBe(0);expect(g.state.pins).toBe(10);expect(g.state.aim).toBe(0);
  expect(g.state.power).toBe(2);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished bowling session',()=>{
  const g=boot();g.game.timeout();expect(g.outcome()?.won).toBe(false);
});
test('compact Android touchscreen bowls three perfect frames using actual taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Tenpin Tactician');
  await page.getByRole('button',{name:'Play Pocket Tenpin Tactician',exact:true}).tap();
  await page.getByRole('button',{name:'ROLL',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.getByRole('button',{name:'AIM LEFT',exact:true}).tap();
  await page.getByRole('button',{name:'POWER +',exact:true}).tap();
  await page.getByRole('button',{name:'ROLL',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await page.getByRole('button',{name:'AIM RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'AIM RIGHT',exact:true}).tap();
  await page.getByRole('button',{name:'POWER −',exact:true}).tap();
  await page.getByRole('button',{name:'POWER −',exact:true}).tap();
  await page.getByRole('button',{name:'ROLL',exact:true}).tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
