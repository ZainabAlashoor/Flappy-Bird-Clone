let config = {
  renderer: Phaser.AUTO,
  width: 800,
  height: 600,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 300 },
      debug: false
    }
  },
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

let game = new Phaser.Game(config);

// load assets 
function preload() {
  this.load.image('background', 'assets/background.png');
  this.load.image('road', 'assets/road.png');
  this.load.image('column', 'assets/top.png');
  this.load.image('bottom', 'assets/bottom.png');
  this.load.spritesheet('bird', 'assets/bird.png', { frameWidth: 64, frameHeight: 96 });
  this.load.image('mango', 'assets/mango.png', { frameWidth: 64, frameHeight: 64 });
}

// declare global variables
let bird, cursors, messageToPlayer1, messageToPlayer2;
let hasLanded, hasBumped, isGameStarted = false;
let mangosCollected = 0;
let countdownActive = false, countdownText;


// create the game scene 
function create() {
  const background = this.add.image(0, 0, 'background').setOrigin(0, 0);
  const roads = this.physics.add.staticGroup();
  const topColumns = this.physics.add.staticGroup({
  key: 'column',
  repeat: 1,
  setXY: { x: 200, y: 0, stepX: 300 }
});
const bottomColumns = this.physics.add.staticGroup({
  key: 'bottom',
  repeat: 1,
  setXY: { x: 350, y: 500, stepX: 300 },
});

// Scale and position each pipe individually
// Top pipes
topColumns.children.entries[0].setScale(0.5).setPosition(200, 50).refreshBody(); // First top pipe
topColumns.children.entries[1].setScale(0.5).setPosition(510, -10).refreshBody(); // Second top pipe

// Bottom pipes  
bottomColumns.children.entries[0].setScale(0.5).setPosition(360, 370).refreshBody(); // First bottom pipe
bottomColumns.children.entries[1].setScale(0.5).setPosition(650, 400).refreshBody(); // Second bottom pipe


const mango = this.physics.add.staticGroup({
  key: 'mango',
  repeat: 2,
  setXY: { x: 350, y: 200, stepX: 150 }
});

// Position each of the mangoes 
// Mango 1
mango.children.entries[0].setPosition(350, 90);
// Mango 2
mango.children.entries[1].setPosition(500, 350);
// Mango 3
mango.children.entries[2].setPosition(690, 120);

// set the same scale for all mangoes
mango.children.entries.forEach(mangoObj => {
  mangoObj.setScale(0.7).refreshBody();
  
  // floating animation to each mango
  this.tweens.add({
    targets: mangoObj,
    y: mangoObj.y - 10, // Move up 10 pixels
    duration: 1000, // 1 second
    ease: 'Sine.easeInOut', // smooth movement
    yoyo: true, // reverse direction
    repeat: -1 // forever
  });
}); 

  const road = roads.create(400, 568, 'road').setScale(2).refreshBody();

  bird = this.physics.add.sprite(0, 50, 'bird').setScale(0.6);
  bird.setBounce(0.2);
  bird.setCollideWorldBounds(true);

  this.physics.add.overlap(bird, road, () => hasLanded = true, null, this);
  this.physics.add.collider(bird, road);
  
  // Add mango overlap detection AFTER bird is created
  this.physics.add.overlap(bird, mango, (bird, collectedMango) => {
    collectedMango.destroy(); // the mango disappear
    mangosCollected++; 
  }, null, this);
  
  cursors = this.input.keyboard.createCursorKeys();

  this.physics.add.overlap(bird, topColumns, ()=>hasBumped=true,null, this);
  this.physics.add.overlap(bird, bottomColumns, ()=>hasBumped=true,null, this);
  this.physics.add.collider(bird, topColumns);
  this.physics.add.collider(bird, bottomColumns);

  this.physics.add.collider(bird, topColumns);
  this.physics.add.collider(bird, bottomColumns);


  // Place text at the bottom 
  messageToPlayer1 = this.add.text(400, 560, `Press the space bar to start the game`, {
    fontFamily: 'Courier New, Courier, monospace',
    fontSize: "18px",
    color: "white",
    backgroundColor: "black",
    padding: { left: 5, right: 5, top: 5 , bottom: 5 }
  }).setOrigin(0.5, 1); 

  messageToPlayer2 = this.add.text(400, 590, `Use the up & down arrows to control the bird`, {
    fontFamily: 'Courier New, Courier, monospace',
    fontSize: "18px",
    color: "white",
    backgroundColor: "black",
    padding: { left: 5, right: 5, top: 5, bottom: 5 }
  }).setOrigin(0.5, 1); 

  countdownText = this.add.text(400, 300, '', {
    fontFamily: 'Courier New, Courier, monospace',
    fontSize: "80px",
    color: "black",
    padding: { left: 30, right: 30, top: 20, bottom: 20 }
  }).setOrigin(0.5, 0.5).setVisible(false);

}

function update() {
   if (Phaser.Input.Keyboard.JustDown(cursors.space) && !isGameStarted && !countdownActive) {
    startCountdown.call(this);
   }
   
  // Keep bird floating during countdown and before game starts
  if (!isGameStarted) {
    bird.setVelocityY(-160);
  }
  
  // Only allow up arrow control when game has started
  if (cursors.up.isDown && !hasLanded && !hasBumped && isGameStarted) {
    bird.setVelocityY(-160);
  }
  
// Bird movement logic
if ((!hasLanded || !hasBumped) && isGameStarted) {
  bird.body.velocity.x = 50;
}

if (hasLanded || hasBumped || !isGameStarted) {
  bird.body.velocity.x = 0;
}

if (hasLanded || hasBumped) {
    messageToPlayer1.text = `Oh no! You crashed!`;
    messageToPlayer1.setVisible(true);
    messageToPlayer2.setVisible(false);
  }

  if (bird.x > 750) {
    bird.setVelocityY(40); // move the bird down to simulate landing
    if (mangosCollected === 3) {
      messageToPlayer1.text = `Congrats! You won!`;
      messageToPlayer2.text = `All mangos collected!`;
    } else {
      messageToPlayer1.text = `You reached the end!`;
      messageToPlayer2.text = `Only ${mangosCollected}/3 mangos collected.`;
    }
    messageToPlayer1.setVisible(true);
    messageToPlayer2.setVisible(true);
  } 

}

function startCountdown() {
  countdownActive = true;
  messageToPlayer1.setVisible(false);
  messageToPlayer2.setVisible(false);
  
  let count = 3;
  countdownText.setVisible(true);
  countdownText.setText(count);
  
  // create countdown timer
  const countdownTimer = this.time.addEvent({
    delay: 1000, // 1 second intervals
    callback: function() {
      count--;
      if (count > 0) {
        countdownText.setText(count);
      } else {
        countdownText.setText('GO!');
        // Start the game after a brief pause
        this.time.delayedCall(500, function() {
          countdownText.setVisible(false);
          isGameStarted = true;
          countdownActive = false;
        });
      }
    },
    callbackScope: this,
    repeat: 2 // Repeat 2 times (3, 2, 1)
  });
}


