import { expect, test } from '@playwright/test';

function worldCard(page,name){
  return page.locator('.world-card').filter({has:page.getByRole('heading',{name,exact:true})});
}

test('story chapters unlock on real wins, retry in context and survive reload', async ({page}) => {
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const first=page.getByRole('button',{name:'Play chapter 1: Wrong Answers Only',exact:true});
  const second=page.getByRole('button',{name:'Play chapter 2: The Game Is Lying',exact:true});
  await worlds.click();
  await expect(page.getByRole('heading',{name:'Everything Is Wrong'})).toBeVisible();
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-status')).toHaveText('0 / 6 chapters cleared');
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
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-status')).toHaveText('1 / 6 chapters cleared');
  await expect(second).toBeEnabled();
  await page.reload();
  await worlds.click();
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-status')).toHaveText('1 / 6 chapters cleared');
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
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-status')).toHaveText('6 / 6 chapters cleared');
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-ending')).toContainText('The Unreliable Key');
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-chapter:enabled')).toHaveCount(6);
});


test('Museum After Midnight links existing games and awards the Night Seal', async ({page}) => {
  await page.addInitScript(()=>{
    Math.random=()=>0;
    window.requestAnimationFrame=()=>0;
  });
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const museum=worldCard(page,'Museum After Midnight');
  const restoration=museum.getByRole('button',{name:'Play chapter 2: Museum Restoration',exact:true});
  const finale=museum.getByRole('button',{name:'Play chapter 4: Ghost Gallery',exact:true});
  const canvas=page.locator('#arena');
  await worlds.click();
  await expect(museum.locator('.world-status')).toHaveText('0 / 4 chapters cleared');
  await expect(restoration).toBeDisabled();
  await expect(finale).toBeDisabled();
  await museum.getByRole('button',{name:'Play chapter 1: Pocket Museum of Misfits',exact:true}).tap();
  await expect(page.locator('#game-category')).toHaveText('MUSEUM AFTER MIDNIGHT · CHAPTER 1');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  for(const index of [4,1,5,2,0,3]){
    await canvas.tap({position:{x:box.width*(71+104*(index%3))/360,y:box.height*(173+92*Math.floor(index/3))/450}});
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Continue story →',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Museum Restoration');
  await page.locator('#back-btn').tap();
  await expect(museum.locator('.world-status')).toHaveText('1 / 4 chapters cleared');

  // Existing arcade clears for the middle games should unlock the finale on reload.
  await page.evaluate(()=>{
    const catalog=window.PocketOddities.catalog;
    const wins=JSON.parse(localStorage.getItem('oddities-wins'));
    for(const name of ['Museum Restoration','Gallery Night Shift']){
      wins[catalog.find(game=>game.name===name).progressKey]=true;
    }
    localStorage.setItem('oddities-wins',JSON.stringify(wins));
  });
  await page.reload();
  await worlds.click();
  await expect(museum.locator('.world-status')).toHaveText('3 / 4 chapters cleared');
  await finale.tap();
  await expect(page.locator('#game-category')).toHaveText('MUSEUM AFTER MIDNIGHT · CHAPTER 4');
  const gallery=await canvas.boundingBox();
  expect(gallery).not.toBeNull();
  for(let i=0;i<10;i++){
    await canvas.tap({position:{x:gallery.width*80/360,y:gallery.height*161/450}});
  }
  await expect(page.locator('#overlay-message')).toContainText('The Night Seal');
  await page.getByRole('button',{name:'Return to world →',exact:true}).tap();
  await expect(museum.locator('.world-status')).toHaveText('4 / 4 chapters cleared');
  await expect(museum.locator('.world-ending')).toContainText('The Night Seal');
  await expect(worldCard(page,'Everything Is Wrong').locator('.world-status')).toHaveText('0 / 6 chapters cleared');
});
