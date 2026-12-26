import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-bell-timing.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},S(){},L(){},T(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',red:'#f00',muted:'#aaa'},controls(buttons){api.buttons=buttons;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;state.won=won;state.message=message;}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers a three-bearing harbor reflex game',()=>{const r=setup();expect(r.metadata.slice(0,2)).toEqual(['Pocket Bell Timing','reflex']);expect(r.state.t).toBe(45);expect(r.api.buttons).toEqual([['RESTART','restart',false]]);expect(()=>r.game.draw()).not.toThrow();});
test('three correctly timed rings complete the channel and score',()=>{const r=setup();for(let i=0;i<3;i++){r.state.angle=r.state.target;r.game.tap();r.state.cooldown=0;}expect(r.state.hits).toBe(3);expect(r.state.score).toBe(30);expect(r.state.ended).toBe(true);expect(r.state.won).toBe(true);});
test('three missed bearings end the run without awarding points',()=>{const r=setup();for(let i=0;i<3;i++){r.state.angle=0;r.state.target=34;r.state.cooldown=0;r.game.tap();}expect(r.state.misses).toBe(3);expect(r.state.lives).toBe(0);expect(r.state.score).toBe(0);expect(r.state.won).toBe(false);});
test('restart restores the opening tide and first target',()=>{const r=setup();r.state.angle=r.state.target;r.game.tap();r.game.action('restart');expect(r.state.hits).toBe(0);expect(r.state.misses).toBe(0);expect(r.state.target).toBe(-34);expect(r.state.t).toBe(45);});
test('compact Android touch rings the first bearing using the playfield',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Bell Timing');await page.getByRole('button',{name:'Play Pocket Bell Timing',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Bell Timing');const canvas=page.locator('#arena');await canvas.evaluate(el=>el.scrollIntoView({block:'center'}));const box=await canvas.boundingBox();await canvas.tap({position:{x:box.width/2,y:box.height*.57}});await expect(page.locator('#instruction')).toContainText(/target|swing|bell|bearing/i);});
