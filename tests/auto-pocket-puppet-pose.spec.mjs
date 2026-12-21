import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-puppet-pose.js',import.meta.url),'utf8');
function setup(){
  let metadata,factory;
  const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const api={state,art:{base(){},R(){},O(){},L(){},T(){}},colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#aaa'},controls(buttons){api.buttons=buttons;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;state.won=won;state.message=message;}};
  const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers a three-scene shadow-puppet puzzle with accessible joint controls',()=>{const r=setup();expect(r.metadata.slice(0,2)).toEqual(['Pocket Puppet Pose','puzzle']);expect(r.api.buttons).toHaveLength(7);expect(r.state.round).toBe(1);expect(()=>r.game.draw()).not.toThrow();});
test('matches all three target poses and awards move-efficient scores',()=>{const r=setup();const scenes=[['left-','left-','right+','head+'],['left+','right-','right-','head-'],['left+','left+','right+','right+']];for(const scene of scenes){for(const action of scene)r.game.action(action);}expect(r.state.ended).toBe(true);expect(r.state.won).toBe(true);expect(r.state.round).toBe(3);expect(r.state.score).toBeGreaterThan(0);});
test('twelve ineffective adjustments end the performance',()=>{const r=setup();for(let i=0;i<12&&!r.state.ended;i++)r.game.action(i%2?'left+':'left-');expect(r.state.ended).toBe(true);expect(r.state.won).toBe(false);});
test('restart restores the first neutral pose even after a failed performance',()=>{const r=setup();for(let i=0;i<12&&!r.state.ended;i++)r.game.action(i%2?'left+':'left-');expect(r.state.ended).toBe(true);r.game.action('restart');expect(r.state.ended).toBe(false);expect(r.state.round).toBe(1);expect(r.state.pose).toEqual([2,2,2]);expect(r.state.moves).toBe(0);});
test('compact Android touch can adjust a joint with the visible game control',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Puppet Pose');await page.getByRole('button',{name:'Play Pocket Puppet Pose',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Puppet Pose');await page.getByRole('button',{name:'LEFT ARM −'}).tap();await expect(page.locator('#instruction')).toContainText(/match|adjust|moves|pose/i);});

test('restart is available after a successful performance too',()=>{const r=setup();const scenes=[['left-','left-','right+','head+'],['left+','right-','right-','head-'],['left+','left+','right+','right+']];for(const scene of scenes)for(const action of scene)r.game.action(action);expect(r.state.won).toBe(true);r.game.action('restart');expect(r.state.ended).toBe(false);expect(r.state.round).toBe(1);expect(r.state.pose).toEqual([2,2,2]);});
