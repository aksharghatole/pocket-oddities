import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-ice-sculptor.js',import.meta.url),'utf8');
const designs=[
 ['00100','01110','11111','10101','10101'],
 ['00100','01110','11111','01110','00100'],
 ['10101','01110','11111','01110','01010']
];
function setup(){
 let metadata,factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false},api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function carveRound(g,round){
 for(let row=0;row<5;row++)for(let col=0;col<5;col++)if(designs[round][row][col]==='0')g.game.tap(84+col*48,161+row*48);
 g.game.action('check');
}
test('registers one 5x5 touch-first ice carving game',()=>{const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Ice Sculptor','puzzle']);expect(g.api.buttons.map(x=>x[1])).toEqual(['undo','check','restart']);expect(g.state.t).toBe(120);});
test('carves all three silhouettes for exactly 60 points',()=>{const g=setup();for(let i=0;i<3;i++)carveRound(g,i);expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);});
test('rejects an incomplete sculpture without advancing',()=>{const g=setup();g.game.action('check');expect(g.state.round).toBe(0);expect(g.state.errors).toBe(1);});
test('three incorrect checks end the session',()=>{const g=setup();for(let i=0;i<3;i++)g.game.action('check');expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);});
test('gold guide blocks cannot be chipped and undo restores the last chip',()=>{const g=setup();g.game.tap(84+2*48,161);expect(g.state.carved.size).toBe(0);g.game.tap(84,161);expect(g.state.carved.size).toBe(1);g.game.action('undo');expect(g.state.carved.size).toBe(0);});
test('restart clears progress and timeout ends the game',()=>{const g=setup();g.game.tap(84,161);g.game.action('restart');expect(g.state.round).toBe(0);expect(g.state.carved.size).toBe(0);expect(g.state.errors).toBe(0);g.game.timeout();expect(g.api.result.won).toBe(false);});
test('compact Android touchscreen carves a complete first sculpture using canvas-relative coordinates',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Ice Sculptor');
 await page.getByRole('button',{name:'Play Pocket Ice Sculptor',exact:true}).tap();
 const canvas=page.locator('#arena');
 const box=await canvas.boundingBox();
 if(!box)throw new Error('Game canvas is not visible');
 const sx=box.width/360,sy=box.height/450;
 for(let row=0;row<5;row++)for(let col=0;col<5;col++)if(designs[0][row][col]==='0')await canvas.tap({position:{x:(84+col*48)*sx,y:(161+row*48)*sy}});
 await page.getByRole('button',{name:/check sculpture/i}).tap();
 await expect(page.locator('#score')).toHaveText('20');
 await expect(page.locator('#game-title')).toHaveText('Pocket Ice Sculptor');
});
