import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../game-packs/auto-pocket-window-washer.js',import.meta.url),'utf8');
let metadata,factory;vm.runInNewContext(source,{window:{PocketOddities:{register(meta,create){metadata=meta;factory=create;}}}});
expect(metadata[0]).toBe('Pocket Window Washer');
function makeGame(){const state={};let score=0,finished=null;const api={state,colors:{},helpers:{},art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),addScore:n=>score+=n,finish:(won,msg)=>{finished={won,msg};},beep:()=>{}};const game=factory(api);game.init();return{game,state,get score(){return score;},get finished(){return finished;}};}
test('individual wipes clean the first window and advance',()=>{const g=makeGame();for(const [x,y] of [[76,164],[143,205],[255,152],[292,245],[112,307],[218,330]])g.game.tap(x,y);expect(g.state.scene).toBe(1);expect(g.state.cleaned).toBe(0);expect(g.score).toBe(72);});
test('drag strokes clear grime and all three windows can be completed',()=>{const g=makeGame();for(let scene=0;scene<3;scene++){for(const p of g.state.spots.filter(p=>!p.clean)){g.game.down(p.x,p.y);g.game.move(p.x,p.y);g.game.up();}}expect(g.finished?.won).toBe(true);});
test('restart restores the first dirty window after a partial clean',()=>{const g=makeGame();g.game.tap(76,164);g.game.action('restart');expect(g.state.scene).toBe(0);expect(g.state.cleaned).toBe(0);expect(g.state.spots.every(p=>!p.clean)).toBe(true);});
test('stroke limit and timeout end the shift',()=>{const g=makeGame();for(let i=0;i<13;i++)g.game.tap(20,20);expect(g.finished?.won).toBeFalsy();const h=makeGame();h.game.timeout();expect(h.finished?.won).toBe(false);});
test('compact Android touchscreen can wipe a visible mark',async({page})=>{await page.setViewportSize({width:360,height:740});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Window Washer');await page.getByRole('button',{name:'Play Pocket Window Washer',exact:true}).tap();await page.locator('#arena').tap({position:{x:76,y:164}});await expect(page.locator('#score')).toHaveText('12');});
