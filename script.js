"use strict";

class Arm {
  constructor(x, y, num, len) {
    this.length = len;
    this.num = num;
    this.x = new Float32Array(num);
    this.y = new Float32Array(num);
    this.sx = ((resolutionX / 2) - x) / 600;
    this.sy = ((resolutionY / 2) - y) / 600;

    for (let i = 0; i < num; i++) {
      this.x[i] = x;
      this.y[i] = y;
      y += len;
    }
  }

  ik(p0, p1) {
    const xDis = this.x[p0] - this.x[p1];
    const yDis = this.y[p0] - this.y[p1];
    const dist = Math.hypot(xDis, yDis);
    this.x[p0] = this.x[p1] + (xDis / dist) * this.length;
    this.y[p0] = this.y[p1] + (yDis / dist) * this.length;
  }

  anim() {
    let i = this.num - 1;
    this.x[i] += (pointer.x - this.x[i]) * 0.5;
    this.y[i] += (pointer.y - this.y[i]) * 0.5;

    while (--i) this.ik(i, i + 1);

    i = 0;
    while (++i < this.num) {
      this.ik(i, i - 1);
      this.x[i] -= this.sx;
      this.y[i] += this.sy;
    }

    ctx.beginPath();
    ctx.globalCompositeOperation = "screen";
    ctx.moveTo(this.x[0], this.y[0]);

    i = 0;
    while (++i < this.num) ctx.lineTo(this.x[i], this.y[i]);

    ctx.strokeStyle = "#654";
    ctx.stroke();
  }
}

const run = () => {
  requestAnimationFrame(run);
  ctx.clearRect(0, 0, resolutionX, resolutionY);
  for (let i = 0; i < arms.length; i++) {
    arms[i].anim();
  }
};

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
document.body.appendChild(canvas);

const resolutionX = (canvas.width = canvas.offsetWidth);
const resolutionY = (canvas.height = canvas.offsetHeight);

const pointer = {
  x: resolutionX / 2,
  y: resolutionY / 2,
  move(e) {
    const touchMode = e.targetTouches;
    let p;

    if (touchMode) {
      e.preventDefault();
      p = touchMode[0];
    } else {
      p = e;
    }

    this.x = (p.clientX * resolutionX) / canvas.offsetWidth;
    this.y = (p.clientY * resolutionY) / canvas.offsetHeight;
  }
};

window.addEventListener("mousemove", pointer.move.bind(pointer), false);
canvas.addEventListener("touchmove", pointer.move.bind(pointer), false);

const arms = [];
const r = Math.min(resolutionX, resolutionY) / 2.5;

for (let i = 0; i < 360; i++) {
  arms.push(
    new Arm(
      1 + resolutionX * 0.5 + Math.cos((i * Math.PI) / 180) * r,
      1 + resolutionY * 0.5 + Math.sin((i * Math.PI) / 180) * r,
      50,
      r / 20
    )
  );
}

run();