import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-disc-golf-flight-lab.js',import.meta.url),'utf8');
function boot(){
 let factory,metadata,won=null;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}});
 const state={score:0,ended:false};
 const labels=[];
 const game=factory({state,art:{base(){},R(){},O(){},L(){},T(){}},controls(x){labels.push(...x);},beep(){},
  addScore(n){state.score+=n;},finish(w){won=w;state.ended=true;}});
 game.init();
 return{game,state,metadata,labels,won:()=>won};
}
function clearCourse(r){
 r.game.action('throw');
 r.game.action('disc');r.game.action('more');r.game.action('more');r.game.action('right');r.game.action('right');r.game.action('throw');
 r.game.action('disc');r.game.action('left');r.game.action('left');r.game.action('throw');
}
test('registers a playable game and clears all three wind-adjusted fairways',()=>{
 const r=boot();
 expect(r.metadata[0]).toBe('Pocket Disc Golf Flight Lab');
 expect(r.labels).toHaveLength(6);
 clearCourse(r);
 expect(r.won()).toBe(true);expect(r.state.score).toBe(60);expect(r.state.hole).toBe(3);
});
test('three missed throws end the hole and freeze controls',()=>{
 const r=boot();
 r.game.action('right');r.game.action('right');r.game.action('right');
 r.game.action('throw');r.game.action('throw');r.game.action('throw');
 expect(r.won()).toBe(false);expect(r.state.ended).toBe(true);
 const score=r.state.score;r.game.action('throw');expect(r.state.score).toBe(score);
});
test('keeps angle and power within their limits and handles timeout',()=>{
 const r=boot();
 for(let i=0;i<20;i++){r.game.action('right');r.game.action('more');}
 expect(r.state.angle).toBe(25);expect(r.state.power).toBe(100);
 r.game.timeout();expect(r.won()).toBe(false);
});
test('plays three holes with real compact Android touch controls',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Disc Golf Flight Lab');
 await page.getByRole('button',{name:'Play Pocket Disc Golf Flight Lab',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Disc Golf Flight Lab');
 const press=async label=>page.getByRole('button',{name:label,exact:true}).tap();
 await press('THROW');
 await press('CHANGE DISC');await press('POWER +');await press('POWER +');await press('ANGLE RIGHT');await press('ANGLE RIGHT');await press('THROW');
 await press('CHANGE DISC');await press('ANGLE LEFT');await press('ANGLE LEFT');await press('THROW');
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
 await expect(page.locator('#score')).toHaveText('60');
});

test('restarts a failed round and returns home from the active game',async({page})=>{
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Disc Golf Flight Lab');
 await page.getByRole('button',{name:'Play Pocket Disc Golf Flight Lab',exact:true}).tap();
 const press=async label=>page.getByRole('button',{name:label,exact:true}).tap();
 for(let i=0;i<3;i++)await press('ANGLE RIGHT');
 for(let i=0;i<3;i++)await press('THROW');
 await expect(page.locator('#overlay-title')).toHaveText('Round over');
 await page.locator('#restart-btn').tap();
 await expect(page.locator('#game-overlay')).toBeHidden();
 await expect(page.locator('#score')).toHaveText('0');
 await page.locator('#back-btn').tap();
 await expect(page.getByRole('searchbox',{name:'Search games'})).toBeVisible();
});
