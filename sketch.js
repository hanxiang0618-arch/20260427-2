// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];
let bubbles = []; // 儲存所有水泡的陣列
let modelLoaded = false;

function preload() {
  // Initialize HandPose model with flipped video input
  handPose = ml5.handPose({ flipped: true }, () => {
    modelLoaded = true;
    console.log("HandPose Model Loaded!");
  });
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  // 設定全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO, { flipped: true });
  video.hide();

  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

// 當視窗大小改變時，自動調整畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  // 更新水泡位置與透明度
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].y -= bubbles[i].speed; // 向上飄
    bubbles[i].alpha -= 5; // 逐漸變透明
    if (bubbles[i].alpha <= 0) {
      bubbles.splice(i, 1); // 水泡破掉（移除）
    }
  }

  // 設定背景顏色
  background('#e7c6ff');

  // 計算顯示影像的寬高 (螢幕的 50%) 與置中位置
  let vW = width * 0.5;
  let vH = height * 0.5;
  let vX = (width - vW) / 2;
  let vY = (height - vH) / 2;

  // 繪製影像到視窗中間
  if (video.width > 0) {
    image(video, vX, vY, vW, vH);
  }

  // Ensure at least one hand is detected
  if (modelLoaded && video.width > 0 && hands.length > 0) {
    for (let hand of hands) {
      if (hand.confidence > 0.1) {
        // 定義手部連線的索引範圍
        let connections = [
          [0, 1, 2, 3, 4],    // 大拇指
          [5, 6, 7, 8],       // 食指
          [9, 10, 11, 12],    // 中指
          [13, 14, 15, 16],   // 無名指
          [17, 18, 19, 20]    // 小指
        ];

        // 繪製骨架連線
        strokeWeight(4);
        if (hand.handedness == "Left") {
          stroke(255, 0, 255);
        } else {
          stroke(255, 255, 0);
        }

        for (let range of connections) {
          for (let j = 0; j < range.length - 1; j++) {
            let pt1 = hand.keypoints[range[j]];
            let pt2 = hand.keypoints[range[j + 1]];
            let x1 = map(pt1.x, 0, video.width, vX, vX + vW);
            let y1 = map(pt1.y, 0, video.height, vY, vY + vH);
            let x2 = map(pt2.x, 0, video.width, vX, vX + vW);
            let y2 = map(pt2.y, 0, video.height, vY, vY + vH);
            line(x1, y1, x2, y2);
          }
        }

        // Loop through keypoints and draw circles
        for (let i = 0; i < hand.keypoints.length; i++) {
          let keypoint = hand.keypoints[i];

          // 將手部關鍵點座標轉換到縮放並置中後的影像位置
          let posX = map(keypoint.x, 0, video.width, vX, vX + vW);
          let posY = map(keypoint.y, 0, video.height, vY, vY + vH);

          // 在指尖位置產生水泡 (4, 8, 12, 16, 20)
          if ([4, 8, 12, 16, 20].includes(i) && frameCount % 2 === 0) {
            bubbles.push({
              x: posX,
              y: posY,
              size: random(5, 15),
              speed: random(1, 3),
              alpha: 255
            });
          }

          // Color-code based on left or right hand
          if (hand.handedness == "Left") {
            fill(255, 0, 255); // 左手紫色
          } else {
            fill(255, 255, 0); // 右手黃色
          }

          noStroke();
          circle(posX, posY, 16);
        }
      }
    }
  } else {
    // 顯示提示文字協助偵錯
    fill(255, 0, 0);
    noStroke();
    textSize(20);
    textAlign(LEFT, TOP);
    if (!modelLoaded) text("模型載入中...", 10, 10);
    else if (video.width === 0) text("等待攝影機...", 10, 10);
    else text("未偵測到手部", 10, 10);
  }

  // 繪製水泡
  for (let b of bubbles) {
    noFill();
    stroke(255, b.alpha);
    strokeWeight(1);
    circle(b.x, b.y, b.size);
    // 加上一個小反光點，讓它更像水泡
    fill(255, b.alpha * 0.5);
    noStroke();
    circle(b.x - b.size * 0.2, b.y - b.size * 0.2, b.size * 0.2);
  }

  // 在整個畫布中間顯示文字
  fill(0);
  noStroke();
  textSize(64);
  textAlign(CENTER, CENTER);
  text("414730662", width / 2, height / 2);
}
