import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-lift-operator.js',import.meta.url),'utf8');
function create(){
 let metadata,factory,buttons;
 const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0},result={outcome:null};
 const api={state,colors:{yellow:'#ffe18d',mint:'#79efc4',white:'#f7f7ff',muted:'#9faecc',blue:'#91baff',pink:'#f3a5d0'},art:{base(){},R(){},T(){},panel(){}},controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},finish(won,message){state.ended=true;result.outcome={won,message};}};
 const game=factory(api);game.init();return{game,state,result,metadata,buttons};
}
function travel(g,from,to){for(let f=from;f<to;f++)g.action('up');for(let f=from;f>to;f--)g.action('down');}
test('Lift Operator registers touch-sized lift controls and a three-rider shift',()=>{
 const run=create();expect(run.metadata[0]).toBe('Pocket Lift Operator');expect(run.metadata[1]).toBe('strategy');
 expect(run.buttons.map(b=>b[0])).toEqual(['▲ UP','▼ DOWN','OPEN / CLOSE']);
});
test('riders can be picked up and delivered within the move budget',()=>{
 const run=create(),g=run.game,s=run.state;
 g.action('door');expect(s.boarded).toBe(true);
 travel(g,0,3);g.action('door');
 travel(g,3,5);g.action('door');expect(s.boarded).toBe(true);
 travel(g,5,1);g.action('door');
 travel(g,1,2);g.action('door');travel(g,2,5);g.action('door');
 expect(s.moves).toBe(13);expect(s.score).toBe(3);expect(run.result.outcome?.won).toBe(true);
});
test('three wrong door openings end the shift without a score',()=>{
 const run=create();run.game.action('up');run.game.action('door');run.game.action('door');run.game.action('door');
 expect(run.state.mistakes).toBe(3);expect(run.state.score).toBe(0);expect(run.result.outcome?.won).toBe(false);
});
test('lift cannot travel beyond the lobby and top floor',()=>{
 const run=create();run.game.action('down');expect(run.state.floor).toBe(0);expect(run.state.moves).toBe(0);
 for(let i=0;i<5;i++)run.game.action('up');
 run.game.action('up');expect(run.state.floor).toBe(5);expect(run.state.moves).toBe(5);
});
test('compact Android players can complete the first delivery with touch controls',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Lift Operator');
 await page.getByRole('button',{name:'Play Pocket Lift Operator',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Lift Operator');
 await page.getByRole('button',{name:'OPEN / CLOSE',exact:true}).tap();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'▲ UP',exact:true}).tap();
 await page.getByRole('button',{name:'OPEN / CLOSE',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('1');
});
