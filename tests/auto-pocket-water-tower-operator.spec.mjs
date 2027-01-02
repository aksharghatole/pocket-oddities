import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-water-tower-operator.js',import.meta.url),'utf8');
const demand=[[2,4,3],[4,3,2],[1,2,4]];
const pressure=[[3,2,4],[4,3,2],[2,4,3]];
function start(){
 let metadata,factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false},api={state,art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function set(g,field,target){while(g.state[field]<target)g.game.action(field==='pump'?'pump-up':'valve-up');while(g.state[field]>target)g.game.action(field==='pump'?'pump-down':'valve-down');}
test('registers a touch-first reservoir management game with six controls',()=>{const g=start();expect(g.metadata.slice(0,2)).toEqual(['Pocket Water Tower Operator','strategy']);expect(g.api.buttons.map(b=>b[1])).toEqual(['pump-down','pump-up','valve-down','valve-up','advance','restart']);expect(g.state.t).toBe(110);});
test('balances all nine demand minutes and earns exactly 60 points',()=>{const g=start();for(let r=0;r<3;r++)for(let m=0;m<3;m++){set(g,'pump',demand[r][m]);set(g,'valve',pressure[r][m]);g.game.action('advance');}expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);expect(g.state.round).toBe(3);expect(g.state.errors).toBe(0);});
test('records an outlet-pressure miss and continues the cycle',()=>{const g=start();g.state.valve=0;g.game.action('advance');expect(g.state.errors).toBe(1);expect(g.state.minute).toBe(1);expect(g.state.round).toBe(0);});
test('three missed pressure targets end the shift',()=>{const g=start();for(let i=0;i<3;i++){g.state.pump=6;g.state.valve=0;g.game.action('advance');}expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);expect(g.state.errors).toBe(3);});
test('a falling tank level outside the safe band records a service error',()=>{const g=start();g.state.pump=0;g.game.action('advance');g.state.pump=0;g.game.action('advance');expect(g.state.tank).toBe(44);expect(g.state.errors).toBe(1);});
test('pump and valve controls respect their operating bounds',()=>{const g=start();for(let i=0;i<9;i++)g.game.action('pump-down');for(let i=0;i<9;i++)g.game.action('valve-up');expect(g.state.pump).toBe(0);expect(g.state.valve).toBe(6);});
test('restart resets the tank, controls, score, timer and error count',()=>{const g=start();g.state.errors=2;g.state.tank=70;g.state.score=20;g.game.action('restart');expect(g.state.tank).toBe(50);expect(g.state.pump).toBe(3);expect(g.state.valve).toBe(3);expect(g.state.errors).toBe(0);expect(g.state.score).toBe(0);});
test('timeout ends an unfinished shift',()=>{const g=start();g.game.timeout();expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);});
test('compact Android touchscreen completes all three reservoir cycles with real taps',async({page})=>{
 await page.setViewportSize({width:320,height:700});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Water Tower Operator');
 await page.getByRole('button',{name:'Play Pocket Water Tower Operator',exact:true}).tap();
 let pump=3,valve=3;
 async function adjust(field,target){const down=page.getByRole('button',{name:field==='pump'?'PUMP DOWN':'VALVE DOWN'});const up=page.getByRole('button',{name:field==='pump'?'PUMP UP':'VALVE UP'});let current=field==='pump'?pump:valve;while(current<target){await up.tap();current++;}while(current>target){await down.tap();current--;}if(field==='pump')pump=current;else valve=current;}
 for(let r=0;r<3;r++){for(let m=0;m<3;m++){await adjust('pump',demand[r][m]);await adjust('valve',pressure[r][m]);await page.getByRole('button',{name:'ADVANCE MINUTE'}).tap();}pump=3;valve=3;}
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#game-title')).toHaveText('Pocket Water Tower Operator');
});