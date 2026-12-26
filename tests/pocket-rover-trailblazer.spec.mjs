import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-rover-trailblazer.js',import.meta.url),'utf8');
function boot(deferred=false){
 let factory,won=null,current=deferred?null:{score:0,ended:false};
 const api={get state(){return current;},set state(v){current=v;},art:{base(){},R(){},O(){},L(){},T(){}},controls(){},beep(){},addScore(n){current.score+=n;},finish(w){if(current.ended)return;won=w;current.ended=true;}};
 vm.runInNewContext(source,{window:{PocketOddities:{register(meta,fn){factory=fn;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,get state(){return current;},won:()=>won};
}
function runTo(r,distance){r.game.action('drive');const round=r.state.round;let guard=0;while(r.state.distance<distance&&r.state.round===round&&!r.state.ended&&guard++<1000)r.game.update(.1);if(guard>=1000)throw new Error('Rover did not advance');}
function moveToLane(r,lane){while(r.state.lane<lane)r.game.action('right');while(r.state.lane>lane)r.game.action('left');}
function completeSurvey(r,plan,target){for(const[at,hazardLane]of plan){runTo(r,at-18);moveToLane(r,hazardLane===0?1:0);runTo(r,at+2);}moveToLane(r,target);runTo(r,621);}
test('registers safely when the engine state is assigned during initialization',()=>{const r=boot(true);expect(r.state.round).toBe(0);expect(r.state.integrity).toBe(3);});
test('completes all three rover surveys while avoiding hazards',()=>{const r=boot();const plans=[{h:[[120,1],[250,0],[380,2],[470,1]],target:0},{h:[[110,1],[235,2],[365,0],[480,1]],target:2},{h:[[105,1],[220,0],[335,2],[450,1],[510,0]],target:0}];for(const p of plans)completeSurvey(r,p.h,p.target);expect(r.won()).toBe(true);expect(r.state.score).toBe(90);});
test('hazard impact consumes integrity and stops the rover',()=>{const r=boot();r.game.action('drive');while(r.state.hazardIndex===0&&!r.state.ended)r.game.update(.1);expect(r.state.integrity).toBe(2);expect(r.state.speed).toBe(0);});
test('steering clamps to three lanes and brake reduces speed',()=>{const r=boot();r.game.action('left');expect(r.state.lane).toBe(0);r.game.action('left');expect(r.state.lane).toBe(0);r.game.action('drive');const fast=r.state.speed;r.game.action('brake');expect(r.state.speed).toBeLessThan(fast);r.game.action('right');expect(r.state.lane).toBe(1);});
test('timeout ends the survey',()=>{const r=boot();r.game.timeout();expect(r.won()).toBe(false);expect(r.state.ended).toBe(true);});
test('reset restores the first survey and full integrity',()=>{const r=boot();r.game.action('drive');r.game.update(1);r.game.action('reset');expect(r.state.distance).toBe(0);expect(r.state.speed).toBe(0);expect(r.state.integrity).toBe(3);expect(r.state.round).toBe(0);});
test('Android touch steering and drive work on a compact canvas',async({page})=>{await page.setViewportSize({width:360,height:740});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Rover Trailblazer');await page.getByRole('button',{name:'Play Pocket Rover Trailblazer',exact:true}).tap();const canvas=page.locator('#arena'),b=await canvas.boundingBox();await canvas.tap({position:{x:b.width*.1,y:b.height*.82}});await canvas.tap({position:{x:b.width*.4,y:b.height*.82}});await expect(page.locator('#score')).toHaveText('0');await page.locator('#back-btn').tap();});
