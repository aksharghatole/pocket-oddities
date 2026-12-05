import { expect, test } from '@playwright/test';

function worldCard(page,name){
  return page.locator('.world-card').filter({has:page.getByRole('heading',{name,exact:true})});
}

test('story chapters unlock on real wins, retry in context and survive reload', async ({page}) => {
  test.setTimeout(40000);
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
  test.setTimeout(40000);
  await page.addInitScript(()=>{
    Math.random=()=>0;
    window.requestAnimationFrame=()=>0;
  });
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const museum=worldCard(page,'Museum After Midnight');
  const restoration=museum.getByRole('button',{name:'Play chapter 2: Museum Restoration',exact:true});
  const archive=museum.getByRole('button',{name:'Play chapter 2: Archive Alibi',exact:true});
  const finale=museum.getByRole('button',{name:'Play chapter 4: Ghost Gallery',exact:true});
  const canvas=page.locator('#arena');
  await worlds.click();
  await expect(museum.locator('.world-status')).toHaveText('0 / 4 chapters cleared');
  await expect(restoration).toBeDisabled();
  await expect(archive).toBeDisabled();
  await expect(finale).toBeDisabled();
  await museum.getByRole('button',{name:'Play chapter 1: Pocket Museum of Misfits',exact:true}).tap();
  await expect(page.locator('#game-category')).toHaveText('MUSEUM AFTER MIDNIGHT · CHAPTER 1');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  for(const index of [4,1,5,2,0,3]){
    await canvas.tap({position:{x:box.width*(71+104*(index%3))/360,y:box.height*(173+92*Math.floor(index/3))/450}});
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Choose a route →',exact:true}).tap();
  await expect(museum.getByText('Chapter 2 · Choose one route',{exact:true})).toBeFocused();
  await expect(archive).toBeEnabled();
  await restoration.tap();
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


test('the archive route unlocks the gallery and preserves its progress on reload', async ({page}) => {
  test.setTimeout(40000);
  await page.goto('/');
  await page.evaluate(()=>{
    const intro=window.PocketOddities.catalog.find(game=>game.name==='Pocket Museum of Misfits');
    localStorage.setItem('oddities-wins',JSON.stringify({[intro.progressKey]:true}));
  });
  await page.reload();
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const museum=worldCard(page,'Museum After Midnight');
  const archive=museum.getByRole('button',{name:'Play chapter 2: Archive Alibi',exact:true});
  const gallery=museum.getByRole('button',{name:'Play chapter 3: Gallery Night Shift',exact:true});
  await worlds.tap();
  await expect(gallery).toBeDisabled();
  await archive.tap();
  await expect(page.locator('#game-category')).toHaveText('MUSEUM AFTER MIDNIGHT · CHAPTER 2');
  const witnessA=page.getByRole('button',{name:'Witness A',exact:true});
  for(let mistake=0;mistake<3;mistake++)await witnessA.tap();
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-title')).toHaveText('Archive Alibi');
  for(const letter of ['B','A','C','B']){
    await page.getByRole('button',{name:'Witness '+letter,exact:true}).tap();
  }
  await expect(page.locator('#overlay-message')).toContainText('The corrected ledger places the night visitors in the west gallery.');
  await page.getByRole('button',{name:'Continue story →',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Gallery Night Shift');

  await page.reload();
  await worlds.tap();
  await expect(museum.locator('.world-status')).toHaveText('2 / 4 chapters cleared');
  await expect(archive).toContainText('Cleared · Replay');
  await expect(museum.getByRole('button',{name:'Play chapter 2: Museum Restoration',exact:true})).toContainText('Play chapter');
  await expect(gallery).toBeEnabled();
});

test('Pocket Cosmos unlocks the rescue route and awards the Homeward Chart', async ({page}) => {
  test.setTimeout(45000);
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const cosmos=worldCard(page,'Pocket Cosmos');
  const launch=cosmos.getByRole('button',{name:'Play chapter 1: Airlock Attendant',exact:true});
  const salvage=cosmos.getByRole('button',{name:'Play chapter 2: Orbit Salvage',exact:true});
  const finale=cosmos.getByRole('button',{name:'Play chapter 4: Star Cartographer',exact:true});
  await worlds.click();
  await expect(cosmos.locator('.world-status')).toHaveText('0 / 4 chapters cleared');
  await expect(salvage).toBeDisabled();
  await expect(finale).toBeDisabled();
  await launch.tap();
  await expect(page.locator('#game-category')).toHaveText('POCKET COSMOS · CHAPTER 1');
  const press=page.getByRole('button',{name:'PRESSURIZE',exact:true});
  const seal=page.getByRole('button',{name:'SEAL',exact:true});
  for(const pressure of [3,1,4,2,3]){
    for(let i=0;i<pressure;i++)await press.tap();
    await seal.tap();
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Continue story →',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Orbit Salvage');
  await page.locator('#back-btn').tap();
  await expect(cosmos.locator('.world-status')).toHaveText('1 / 4 chapters cleared');

  await page.evaluate(()=>{
    const wins=JSON.parse(localStorage.getItem('oddities-wins'));
    for(const game of window.PocketOddities.catalog){
      if(['Orbit Salvage','Orbit Locksmith'].includes(game.name))wins[game.progressKey]=true;
    }
    localStorage.setItem('oddities-wins',JSON.stringify(wins));
  });
  await page.reload();
  await worlds.click();
  await expect(cosmos.locator('.world-status')).toHaveText('3 / 4 chapters cleared');
  await finale.tap();
  await expect(page.locator('#game-category')).toHaveText('POCKET COSMOS · CHAPTER 4');
  const canvas=page.locator('#arena');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  const maps=[
    [[76,164],[176,113],[284,170],[243,289],[106,314]],
    [[83,123],[247,119],[295,216],[201,312],[75,279],[157,208]],
    [[64,157],[155,103],[273,136],[293,253],[198,329],[91,317],[180,215]]
  ];
  for(const points of maps){
    for(const [x,y] of points){
      await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
    }
  }
  await expect(page.locator('#overlay-message')).toContainText('The Homeward Chart');
  await page.getByRole('button',{name:'Return to world →',exact:true}).tap();
  await expect(cosmos.locator('.world-status')).toHaveText('4 / 4 chapters cleared');
  await expect(cosmos.locator('.world-ending')).toContainText('The Homeward Chart');
  await expect(worldCard(page,'Museum After Midnight').locator('.world-status')).toHaveText('0 / 4 chapters cleared');
});


test('Pocket Cosmos mastery uses eligible personal bests and stays optional', async ({page}) => {
  test.setTimeout(40000);
  await page.goto('/');
  const games=['Airlock Attendant','Orbit Salvage','Orbit Locksmith','Star Cartographer'];
  const wins=await page.evaluate(names=>Object.fromEntries(window.PocketOddities.catalog
    .filter(game=>names.includes(game.name)).map(game=>[game.progressKey,true])),games);
  expect(Object.keys(wins)).toHaveLength(4);
  await page.evaluate(wins=>{
    localStorage.setItem('oddities-wins',JSON.stringify(wins));
    localStorage.setItem('oddities-fastest-clears',JSON.stringify({
      'Airlock Attendant':{seconds:11.25,score:75},
      'Orbit Salvage':{seconds:34,score:240},
      'Orbit Locksmith':{seconds:0,score:0},
      'Star Cartographer':{seconds:16,score:775}
    }));
  },wins);
  await page.reload();

  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const cosmos=worldCard(page,'Pocket Cosmos');
  await worlds.click();
  await expect(cosmos.locator('.world-status')).toHaveText('4 / 4 chapters cleared');
  await expect(cosmos.locator('.world-ending')).toContainText('The Homeward Chart');
  await expect(cosmos.locator('.world-mastery-status')).toHaveText('2 / 4 mastery targets met');
  await expect(cosmos.locator('.world-mastery-target')).toHaveText([
    'Mastery: clear in 12s or less · Best: 11.25s · Met',
    'Mastery: clear in 30s or less · Best: 34s',
    'Mastery: clear in 40s or less',
    'Mastery: clear in 16s or less · Best: 16s · Met'
  ]);
  await expect(worldCard(page,'Museum After Midnight').locator('.world-mastery-status')).toHaveCount(0);

  const cabinet=page.locator('#cabinet-trigger');
  await cabinet.tap();
  const backup={format:'pocket-oddities-progress',version:1,data:{
    'oddities-fastest-clears':{'Orbit Salvage':{seconds:29,score:240}}
  }};
  const reloaded=page.waitForNavigation({waitUntil:'load'});
  await page.locator('#progress-import-file').setInputFiles({
    name:'progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))
  });
  await reloaded;
  await worlds.click();
  await expect(cosmos.locator('.world-mastery-status')).toHaveText('3 / 4 mastery targets met');
  await expect(cosmos.getByText('Mastery: clear in 30s or less · Best: 29s · Met',{exact:true})).toBeVisible();
});

test('The Impossible Garden restores the greenhouse and reveals the Everlasting Seed', async ({page}) => {
  test.setTimeout(40000);
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const garden=worldCard(page,'The Impossible Garden');
  const rainfall=garden.getByRole('button',{name:'Play chapter 2: Cloud Shepherd',exact:true});
  const finale=garden.getByRole('button',{name:'Play chapter 4: Pocket Pollen Courier',exact:true});
  await worlds.click();
  await expect(garden.locator('.world-status')).toHaveText('0 / 4 chapters cleared');
  await expect(rainfall).toBeDisabled();
  await expect(finale).toBeDisabled();
  await garden.getByRole('button',{name:'Play chapter 1: Seedling Shift',exact:true}).tap();
  await expect(page.locator('#game-category')).toHaveText('THE IMPOSSIBLE GARDEN · CHAPTER 1');
  const rest=page.getByRole('button',{name:'🌙 REST',exact:true});
  for(let day=0;day<6;day++)await rest.tap();
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Continue story →',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Cloud Shepherd');
  await page.locator('#back-btn').tap();
  await expect(garden.locator('.world-status')).toHaveText('1 / 4 chapters cleared');

  await page.evaluate(()=>{
    const wins=JSON.parse(localStorage.getItem('oddities-wins'));
    for(const game of window.PocketOddities.catalog){
      if(['Cloud Shepherd','Circuit Garden'].includes(game.name))wins[game.progressKey]=true;
    }
    localStorage.setItem('oddities-wins',JSON.stringify(wins));
  });
  await page.reload();
  await worlds.click();
  await expect(garden.locator('.world-status')).toHaveText('3 / 4 chapters cleared');
  await finale.tap();
  await expect(page.locator('#game-category')).toHaveText('THE IMPOSSIBLE GARDEN · CHAPTER 4');
  for(const bed of ['BED TWO','BED THREE','BED ONE','BED FOUR','BED TWO']){
    await page.getByRole('button',{name:bed,exact:true}).tap();
  }
  await expect(page.locator('#overlay-message')).toContainText('The Everlasting Seed');
  await page.getByRole('button',{name:'Return to world →',exact:true}).tap();
  await expect(garden.locator('.world-status')).toHaveText('4 / 4 chapters cleared');
  await expect(garden.locator('.world-ending')).toContainText('The Everlasting Seed');
  await expect(worldCard(page,'Pocket Cosmos').locator('.world-status')).toHaveText('0 / 4 chapters cleared');
});


test('The Dark Below leads from the blackout to daylight and unlocks the First Light', async ({page}) => {
  test.setTimeout(40000);
  await page.goto('/');
  const worlds=page.getByRole('tab',{name:'Story Worlds',exact:true});
  const dark=worldCard(page,'The Dark Below');
  const lamps=dark.getByRole('button',{name:'Play chapter 2: Lantern Logic',exact:true});
  const finale=dark.getByRole('button',{name:'Play chapter 4: Cave Listener',exact:true});
  const canvas=page.locator('#arena');
  await worlds.click();
  await expect(dark.locator('.world-status')).toHaveText('0 / 4 chapters cleared');
  await expect(lamps).toBeDisabled();
  await expect(finale).toBeDisabled();
  await dark.getByRole('button',{name:'Play chapter 1: Pocket Blackout',exact:true}).tap();
  await expect(page.locator('#game-category')).toHaveText('THE DARK BELOW · CHAPTER 1');
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  for(const [x,y] of [[76,145],[275,224],[138,352]]){
    await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await page.getByRole('button',{name:'Continue story →',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Lantern Logic');
  await page.locator('#back-btn').tap();
  await expect(dark.locator('.world-status')).toHaveText('1 / 4 chapters cleared');

  await page.evaluate(()=>{
    const wins=JSON.parse(localStorage.getItem('oddities-wins'));
    for(const game of window.PocketOddities.catalog){
      if(['Lantern Logic','Invisible Maze'].includes(game.name))wins[game.progressKey]=true;
    }
    localStorage.setItem('oddities-wins',JSON.stringify(wins));
  });
  await page.reload();
  await worlds.click();
  await expect(dark.locator('.world-status')).toHaveText('3 / 4 chapters cleared');
  await finale.tap();
  await expect(page.locator('#game-category')).toHaveText('THE DARK BELOW · CHAPTER 4');
  const cave=await canvas.boundingBox();
  expect(cave).not.toBeNull();
  for(const [row,column] of [[4,1],[4,2],[4,3],[4,4],[3,4],[2,4],[2,3],[2,2],[1,2],[0,2],[0,3],[0,4]]){
    await canvas.tap({position:{x:cave.width*(84+48*column)/360,y:cave.height*(159+48*row)/450}});
  }
  await expect(page.locator('#overlay-message')).toContainText('The First Light');
  await page.getByRole('button',{name:'Return to world →',exact:true}).tap();
  await expect(dark.locator('.world-status')).toHaveText('4 / 4 chapters cleared');
  await expect(dark.locator('.world-ending')).toContainText('The First Light');
  await page.getByRole('button',{name:'◈ Cabinet',exact:true}).tap();
  const relics=page.getByRole('region',{name:'World relics',exact:true});
  await expect(relics.getByText('1 / 5 collected',{exact:true})).toBeVisible();
  await expect(relics.getByText('The First Light',{exact:true})).toBeVisible();
  await expect(worldCard(page,'The Impossible Garden').locator('.world-status')).toHaveText('0 / 4 chapters cleared');
});


test('the Cabinet restores World relics from legacy saves and merged backups', async ({page}) => {
  test.setTimeout(40000);
  await page.addInitScript(()=>{
    if(localStorage.getItem('oddities-wins'))return;
    localStorage.setItem('oddities-wins',JSON.stringify({'11':true,'2':true,'0':true,'3':true,'15':true,'17':true}));
  });
  await page.goto('/');
  const cabinet=page.getByRole('button',{name:'◈ Cabinet',exact:true});
  const relics=page.getByRole('region',{name:'World relics',exact:true});
  await cabinet.tap();
  await expect(relics.getByText('1 / 5 collected',{exact:true})).toBeVisible();
  await expect(relics.getByText('The Unreliable Key',{exact:true})).toBeVisible();
  await expect(relics.getByText('The Night Seal',{exact:true})).toHaveCount(0);

  const museumWins=await page.evaluate(()=>{
    const museum=['Pocket Museum of Misfits','Museum Restoration','Gallery Night Shift','Ghost Gallery'];
    return Object.fromEntries(window.PocketOddities.catalog
      .filter(game=>museum.includes(game.name)).map(game=>[game.progressKey,true]));
  });
  expect(Object.keys(museumWins)).toHaveLength(4);
  expect(Object.keys(museumWins).some(key=>key.startsWith('pack:'))).toBe(true);
  const backup={format:'pocket-oddities-progress',version:1,data:{'oddities-wins':museumWins}};
  const reloaded=page.waitForNavigation({waitUntil:'load'});
  await page.locator('#progress-import-file').setInputFiles({
    name:'progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))
  });
  await reloaded;

  await cabinet.tap();
  await expect(relics.getByText('2 / 5 collected',{exact:true})).toBeVisible();
  await expect(relics.getByText('The Night Seal',{exact:true})).toBeVisible();
  await expect(relics.getByText('The Unreliable Key',{exact:true})).toBeVisible();
  await expect(relics.getByText('Clear all chapters to unlock',{exact:true})).toHaveCount(3);
});
