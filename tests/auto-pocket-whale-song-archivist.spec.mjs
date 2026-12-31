import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-whale-song-archivist.js',import.meta.url),'utf8');
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,elapsed:0,ended:false};
  const outcome={};
  const api={
    state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
    art:{base(){},R(){},O(){},L(){},T(){},panel(){}},
    controls(v){buttons=v;},addScore(n=1){state.score+=n;},
    finish(won,message){state.ended=true;outcome.won=won;outcome.message=message;}
  };
  return {metadata,game:factory(api),state,outcome,buttons:()=>buttons};
}
test('Whale Song Archivist registers three classifications and completes a perfect archive',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Whale Song Archivist');
  expect(g.buttons().map(b=>b[1])).toEqual(['clicks','moan','song','restart']);
  g.game.action('clicks');g.game.action('moan');g.game.action('song');
  expect(g.state.score).toBe(60);expect(g.outcome.won).toBe(true);
});
test('Whale Song Archivist wrong classifications can be retried, three errors end the session, and restart clears state',()=>{
  const g=createGame();g.game.init();
  g.game.action('moan');expect(g.state.mistakes).toBe(1);
  g.game.action('unknown');expect(g.state.mistakes).toBe(1);
  g.game.action('clicks');g.game.action('clicks');g.game.action('clicks');
  expect(g.outcome.won).toBe(false);
  g.game.action('restart');expect(g.state.round).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.score).toBe(0);
});
test('Whale Song Archivist compact Android browser playthrough uses real touch-friendly accessible controls',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Whale Song Archivist',exact:true}).click();
  const buttons=page.locator('#game-controls .control-btn');
  await expect(buttons).toHaveCount(4);
  await buttons.nth(0).tap();await buttons.nth(1).tap();await buttons.nth(2).tap();
  await expect(page.getByText(/archive is complete/i)).toBeVisible();
});
