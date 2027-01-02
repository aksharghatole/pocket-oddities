import {test,expect} from '@playwright/test';

async function openGame(page){
  await page.setViewportSize({width:320,height:720});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Timeline Detective');
  await page.getByRole('button',{name:'Play Pocket Timeline Detective',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Timeline Detective');
}
const solutions=[[2,0,1,3],[1,3,0,2],[2,3,0,1]];

test('compact Android touch reconstructs all three timelines',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await openGame(page);
  const buttons=page.locator('#game-controls .control-btn');
  await expect(buttons).toHaveCount(6);
  for(const sequence of solutions)for(const index of sequence)await buttons.nth(index).tap();
  await expect(page.getByText('All three timelines reconstructed. Case closed!')).toBeVisible();
  await expect(page.locator('#best')).toHaveText('60');
  expect(errors).toEqual([]);
});

test('compact Android touch supports wrong clues, undo and restart',async({page})=>{
  await openGame(page);
  const buttons=page.locator('#game-controls .control-btn');
  await expect(buttons).toHaveCount(6);
  await buttons.nth(0).tap();
  await buttons.nth(4).tap();
  await buttons.nth(2).tap();
  await buttons.nth(4).tap();
  await buttons.nth(5).tap();
  await expect(buttons).toHaveCount(6);
  for(let i=0;i<3;i++)await buttons.nth(0).tap();
  await expect(page.getByRole('button',{name:/Play again/i})).toBeVisible();
  await page.getByRole('button',{name:/Play again/i}).tap();
  await expect(buttons).toHaveCount(6);
});
