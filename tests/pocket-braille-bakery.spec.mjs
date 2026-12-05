import { test, expect } from '@playwright/test';

const recipes=[
  [1],
  [1,2],
  [1,4],
  [1,4,5],
  [1,5]
];
const dotCenters={
  1:[139,190],2:[139,251],3:[139,312],
  4:[221,190],5:[221,251],6:[221,312]
};

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Braille Bakery');
  await page.getByRole('button',{name:'Play Pocket Braille Bakery'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Braille Bakery');
  await expect(page.locator('#clock')).toHaveText('90s');
}

async function tapDot(page,box,dot){
  const [x,y]=dotCenters[dot];
  await page.touchscreen.tap(box.x+box.width*x/360,box.y+box.height*y/450);
}

test('bake every Braille ticket with touch input',async({page})=>{
  await start(page);
  const canvas=page.locator('#arena');
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();

  // Clearing a wrong draft keeps the current ticket and costs no attempt.
  await tapDot(page,box,6);
  await page.getByRole('button',{name:'CLEAR DOUGH',exact:true}).tap();
  await tapDot(page,box,1);
  await page.getByRole('button',{name:'CHECK RECIPE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#game-overlay')).toBeHidden();

  for(const recipe of recipes.slice(1)){
    for(const dot of recipe) await tapDot(page,box,dot);
    await page.getByRole('button',{name:'CHECK RECIPE',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#overlay-message')).toContainText('Five perfect batches');
  await expect(page.locator('#score')).toHaveText('100');
});

test('three wrong cells close the shift; restart clears the tray',async({page})=>{
  await start(page);
  const canvas=page.locator('#arena');
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();

  for(let attempt=0;attempt<3;attempt++){
    await tapDot(page,box,6);
    await page.getByRole('button',{name:'CHECK RECIPE',exact:true}).tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await expect(page.locator('#overlay-message')).toContainText('order went cold');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#clock')).toHaveText('90s');
  await expect(page.locator('#score')).toHaveText('0');
  await tapDot(page,box,1);
  await page.getByRole('button',{name:'CHECK RECIPE',exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#game-overlay')).toBeHidden();
});
