import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-calligraphy-scribe.js',import.meta.url),'utf8');
const strokes=[[[78,226],[126,180],[184,220],[246,172],[282,214]],[[85,256],[132,162],[180,256],[226,162],[275,256]],[[78,222],[120,177],[165,205],[213,172],[278,220]],[[80,184],[130,238],[180,184],[230,238],[280,184]],[[180,155],[255,196],[222,254],[138,254],[105,196],[180,155]]];
function create(){let metadata,factory;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(source,{window},{timeout:1000});const state={score:0,ended:false},result={outcome:null},api={state,colors:{},art:{base(){},R(){},O(){},S(){},L(){},T(){},panel(){}},controls(){},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.outcome={won,message};}};const game=factory(api);game.init();return{metadata,game,state,result};}
function trace(game,points){game.down(...points[0]);for(const p of points.slice(1))game.move(...p);game.up();}

test('registers five guided single-stroke harbor marks',()=>{const r=create();expect(r.metadata[0]).toBe('Pocket Calligraphy Scribe');expect(r.metadata[1]).toBe('weird');expect(r.state.t).toBe(100);expect(()=>r.game.draw()).not.toThrow();});
test('traces every mark in order and completes the scroll',()=>{const r=create();for(const path of strokes)trace(r.game,path);expect(r.state.stroke).toBe(5);expect(r.state.score).toBeGreaterThan(75);expect(r.result.outcome?.won).toBe(true);});
test('lifting early smudges, resets the stroke, and three smudges end the sitting',()=>{const r=create();for(let i=0;i<3;i++){r.game.down(...strokes[0][0]);r.game.move(...strokes[0][1]);r.game.up();}expect(r.state.smudges).toBe(3);expect(r.result.outcome?.won).toBe(false);});
test('compact Android pointer drag traces a full mark',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Calligraphy Scribe');await page.getByRole('button',{name:'Play Pocket Calligraphy Scribe',exact:true}).tap();const canvas=page.locator('#arena'),box=await canvas.boundingBox();const xy=([x,y])=>[box.x+box.width*x/360,box.y+box.height*y/450];const path=strokes[0],first=xy(path[0]);await page.mouse.move(...first);await page.mouse.down();for(const point of path.slice(1))await page.mouse.move(...xy(point),{steps:4});await page.mouse.up();await expect(page.locator('#score')).toHaveText('23');});
