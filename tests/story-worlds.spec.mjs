import { expect, test } from '@playwright/test';

test('story chapters unlock on real wins, retry in context and survive reload', async ({page}) => {
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const first=page.getByRole('button',{name:'Play chapter 1: Wrong Answers Only',exact:true});
  const second=page.getByRole('button',{name:'Play chapter 2: The Game Is Lying',exact:true});
  await worlds.click();
  await expect(page.getByRole('heading',{name:'Everything Is Wrong'})).toBeVisible();
  await expect(page.locator('.world-status')).toHaveText('0 / 6 chapters cleared');
  await expect(second).toBeDisabled();
  await first.click();
  await expect(page.locator('#game-category')).toHaveText('EVERYTHING IS WRONG · CHAPTER 1');
  for(let i=0;i<3;i++)await page.locator('#game-controls').getByRole('button',{name:'Yellow',exact:true}).click();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#world-next')).toBeHidden();
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-category')).toHaveText('EVERYTHING IS WRONG · CHAPTER 1');
  for(const answer of ['Invisible','17','Wi-Fi','Banana','Music','A spoon','Loading...','A mailbox','A sandwich','A carrot']){
    await page.locator('#game-controls').getByRole('button',{name:answer,exact:true}).click();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Continue story →',exact:true}).click();
  await expect(page.locator('#game-title')).toHaveText('The Game Is Lying');
  await expect(page.locator('#game-category')).toHaveText('EVERYTHING IS WRONG · CHAPTER 2');
  await page.locator('#back-btn').click();
  await expect(page.locator('.world-status')).toHaveText('1 / 6 chapters cleared');
  await expect(second).toBeEnabled();
  await page.reload();
  await worlds.click();
  await expect(page.locator('.world-status')).toHaveText('1 / 6 chapters cleared');
  await expect(second).toBeEnabled();
  await page.getByRole('tab',{name:'Discover',exact:true}).click();
  await page.getByRole('searchbox',{name:'Search games'}).fill('Wrong Answers Only');
  await page.getByRole('button',{name:'Play Wrong Answers Only',exact:true}).click();
  await expect(page.locator('#game-category')).toContainText('MINI GAME');
  await expect(page.locator('#world-next')).toBeHidden();
  await expect(page.locator('#next-btn')).toBeVisible();
});

test('existing classic arcade wins unlock the world relic without changing saved IDs', async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('oddities-wins',JSON.stringify({'11':true,'2':true,'0':true,'3':true,'15':true,'17':true})));
  await page.goto('/');
  await page.getByRole('tab',{name:'Story Worlds',exact:true}).click();
  await expect(page.locator('.world-status')).toHaveText('6 / 6 chapters cleared');
  await expect(page.locator('.world-ending')).toContainText('The Unreliable Key');
  await expect(page.locator('.world-chapter:enabled')).toHaveCount(6);
});
