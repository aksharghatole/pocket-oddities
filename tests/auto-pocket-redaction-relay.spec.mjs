import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-redaction-relay.js',import.meta.url),'utf8');
function create(){let metadata,factory,controls;const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};vm.runInNewContext(source,{window});const state={score:0};const api={state,art:{base(){},R(){},O(){},T(){},L(){},panel(){}},controls:value=>controls=value,addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;state.won=won;state.message=message;}};const game=factory(api);game.init();return{metadata,state,game,controls};}
const centers=[66,142,218,294];
function swipe(run,id){const row=Math.floor(id/4),col=id%4,y=174+row*92;run.game.down(centers[0],y);run.game.move(centers[col],y);run.game.up();}
test('registers three touch-first case files with undo',()=>{const r=create();expect(r.metadata[0]).toBe('Pocket Redaction Relay');expect(r.controls[0][1]).toBe('undo');expect(r.state.page).toBe(0);});
test('swiping private details seals each file and wins',()=>{const r=create();for(const id of[1,6,1,6,5,1,5,6])swipe(r,id);expect(r.state.ended).toBe(true);expect(r.state.won).toBe(true);expect(r.state.score).toBe(40);});
test('public details count as mistakes and undo reopens a seal',()=>{const r=create();swipe(r,0);expect(r.state.errors).toBe(1);swipe(r,1);expect(r.state.redacted).toEqual([1]);r.game.action('undo');expect(r.state.redacted).toEqual([]);});
test('four mistakes end the desk',()=>{const r=create();for(const id of[0,2,3,4])swipe(r,id);expect(r.state.ended).toBe(true);expect(r.state.won).toBe(false);});
test('Android touch launches a file and drag-redacts private words',async({page})=>{await page.setViewportSize({width:320,height:680});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Redaction Relay');await page.getByRole('button',{name:'Play Pocket Redaction Relay',exact:true}).tap();await expect(page.locator('#game-title')).toHaveText('Pocket Redaction Relay');const b=await page.locator('#arena').boundingBox();await page.touchscreen.tap(b.x+b.width*0.38,b.y+b.height*0.39);await expect(page.locator('#score')).toHaveText('5');await page.getByRole('button',{name:'UNDO LAST REDACTION'}).tap();await expect(page.locator('#score')).toHaveText('5');});
