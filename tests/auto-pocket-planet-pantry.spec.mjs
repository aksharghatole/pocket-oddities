import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-planet-pantry.js',import.meta.url),'utf8');
function createGame(randomValues=[]){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={outcome:null,draws:[]},sequence=[...randomValues];
  const api={
    state,
    colors:{yellow:'#ffe18d',mint:'#79efc4',white:'#f7f7ff',muted:'#9faecc',blue:'#91baff'},
    helpers:{irnd(min,max){const value=sequence.length?sequence.shift():min;if(value<min||value>max)throw Error('Random value outside range');return value;}},
    art:{base(){},R(){},O(){},S(){},T(){},panel(){}},
    controls(value){buttons=value??[];},
    addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},
    beep(){}
  };
  const game=factory(api);game.init();return{game,state,api,result,metadata,buttons:()=>buttons};
}
function drop(game,col){game.tap(48+col*44+22,116+22);game.action('drop');}
test('Planet Pantry registers its own game and keeps drops behind an explicit tap control',()=>{
  const run=createGame();
  expect(run.metadata[0]).toBe('Pocket Planet Pantry');
  expect(run.metadata[1]).toBe('strategy');
  expect(run.buttons().map(x=>x[0])).toEqual(['DROP MOON','CLEAR AIM']);
  run.game.action('drop');
  expect(run.state.moves).toBe(0);
  expect(run.state.selected).toBeNull();
});
test('two equal neighbouring moons fuse after touch-sized drops',()=>{
  const run=createGame();
  drop(run.game,0);drop(run.game,1);
  expect(run.state.moves).toBe(2);
  expect(run.state.merges).toBe(1);
  expect(run.state.score).toBe(1);
  expect(run.state.highest).toBe(1);
  expect(run.state.board.flat().filter(tile=>tile!==null)).toHaveLength(1);
});
test('fusions cascade into a larger world without losing the drop order',()=>{
  const run=createGame();
  drop(run.game,0);drop(run.game,1); // dust + dust -> pebble
  drop(run.game,2);drop(run.game,1); // separated pebbles meet through the middle chute
  expect(run.state.merges).toBe(2);
  expect(run.state.highest).toBe(2);
  expect(run.state.score).toBe(2);
  expect(run.state.board.flat().filter(tile=>tile!==null)).toHaveLength(1);
});
test('a full chute rejects the release without consuming a moon',()=>{
  const run=createGame();
  run.state.board[0][0]=4;run.state.board[1][0]=3;run.state.board[2][0]=2;run.state.board[3][0]=1;run.state.board[4][0]=0;
  drop(run.game,0);
  expect(run.state.moves).toBe(0);
  expect(run.state.next).toBe(0);
  expect(run.state.board.flat().filter(tile=>tile!==null)).toHaveLength(5);
  expect(run.state.note).toContain('full');
});
test('compact Android players can aim and release a moon by touch',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Planet Pantry');
  await page.getByRole('button',{name:'Play Pocket Planet Pantry',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Planet Pantry');
  const box=await page.locator('#arena').boundingBox();
  const touch=async col=>page.locator('#arena').tap({position:{x:box.width*((70+44*col)/360),y:box.height*(138/450)}});
  const release=page.getByRole('button',{name:'DROP MOON',exact:true});
  await touch(0);await release.tap();
  await touch(1);await release.tap();
  await expect(page.locator('#score')).toHaveText('1');
});
