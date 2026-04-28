// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];
let bubbles = []; // 儲存所有水泡的陣列

function preload() {
  // Initialize HandPose model with flipped video input
  handPose = ml5.handPose({ flipped: true });
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  // 第一步驟：產生一個全螢幕的畫布
  createCanvas(windowWidth, windowHeight);
  
  // 初始化攝影機擷取並設定比例
  video = createCapture(VIDEO, { flipped: true });
  video.size(windowWidth, windowHeight);
  video.hide();

  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

function draw() {
  // 設定背景顏色為 e7c6ff
  background('#e7c6ff');

  // 在左上方加上文字：414730191何鈺淇
  fill(0);
  noStroke();
  textSize(24);
  textAlign(LEFT, TOP);
  text("414730191何鈺淇", 20, 20);

  // 計算顯示影像的寬度與高度 (整個畫布的 50%)
  // Calculate the width and height for displaying the video (50% of the canvas)
  let imgW = width * 0.5;
  let imgH = height * 0.5;
  
  // 計算影像放置的起始座標，使其位於正中間
  let offsetX = (width - imgW) / 2;
  let offsetY = (height - imgH) / 2;

  // 繪製攝影機影像
  // Draw the camera feed, centered and scaled
  image(video, offsetX, offsetY, imgW, imgH);

  // Ensure at least one hand is detected
  if (hands.length > 0) {
    for (let hand of hands) {
      if (hand.confidence > 0.1) {
        // --- 手勢判定：改變顏色 ---
        // 簡單判定：如果食指尖(8)的 Y 座標大於第二關節(6)，代表手指彎曲（握拳）
        let isClosed = hand.keypoints[8].y > hand.keypoints[6].y;

        if (isClosed) {
          fill(255, 0, 0);   // 握拳變紅色
          stroke(255, 0, 0);
        } else {
          if (hand.handedness == "Left") {
            fill(255, 0, 255); // 左手紫色
            stroke(255, 0, 255);
          } else {
            fill(255, 255, 0); // 右手黃色
            stroke(255, 255, 0);
          }
        }

        // --- 繪製手指連線 ---
        let fingerParts = [
          [0, 1, 2, 3, 4],    // 大拇指範圍
          [5, 6, 7, 8],       // 食指範圍
          [9, 10, 11, 12],    // 中指範圍
          [13, 14, 15, 16],   // 無名指範圍
          [17, 18, 19, 20]    // 小指範圍
        ];

        strokeWeight(2);
        for (let part of fingerParts) {
          for (let i = 0; i < part.length - 1; i++) {
            let p1 = hand.keypoints[part[i]];
            let p2 = hand.keypoints[part[i + 1]];
            line(offsetX + p1.x * 0.5, offsetY + p1.y * 0.5, offsetX + p2.x * 0.5, offsetY + p2.y * 0.5);
          }
        }

        // --- 繪製關鍵點圓圈 ---
        noStroke();
        for (let kp of hand.keypoints) {
          let x = offsetX + (kp.x * 0.5);
          let y = offsetY + (kp.y * 0.5);
          circle(x, y, 8);
        }

        // --- 在指尖產生水泡 (編號: 4, 8, 12, 16, 20) ---
        let tipIndices = [4, 8, 12, 16, 20];
        for (let idx of tipIndices) {
          let kp = hand.keypoints[idx];
          let x = offsetX + (kp.x * 0.5);
          let y = offsetY + (kp.y * 0.5);
          // 每一幀都為每個指尖產生一個水泡物件
          bubbles.push(new Bubble(x, y));
        }
      }
    }
  }

  // 更新與顯示水泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    // 如果水泡該破了，就從陣列中刪除
    if (bubbles[i].isFinished()) {
      bubbles.splice(i, 1);
    }
  }
}

// 定義水泡物件類別
class Bubble {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = random(5, 12); // 隨機水泡大小
    this.speed = random(2, 5); // 隨機上升速度
    this.alpha = 200; // 初始透明度
    this.initialY = y; 
    this.maxRise = random(60, 180); // 隨機上升多少距離後破掉
  }

  update() {
    this.y -= this.speed; // 向上移動
    this.alpha -= 2; // 隨著上升慢慢變透明
  }

  display() {
    stroke(255, this.alpha); // 白色水泡邊框
    strokeWeight(1);
    noFill();
    circle(this.x, this.y, this.r);
  }

  isFinished() {
    // 如果上升超過指定距離或完全透明，就代表破掉了
    return (this.initialY - this.y > this.maxRise) || this.alpha <= 0;
  }
}

// 確保視窗縮放時，畫布與影像位置能自動修正
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  video.size(windowWidth, windowHeight);
}
