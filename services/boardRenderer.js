class BoardRenderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  render({ players, paths }) {
    this.clear();
    this.drawCourt();
    this.drawPaths(paths || []);
    this.drawPlayers(players || []);
    this.ctx.draw();
  }

  clear() {
    this.ctx.setFillStyle('#2E8B57');
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawCourt() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const padding = Math.min(w, h) * 0.06;

    const courtLength = 13.4;
    const doublesWidth = 6.1;
    const singlesWidth = 5.18;
    const netToShortService = 1.98;
    const doublesLongServiceOffset = 0.76;

    const scale = Math.min(
      (w - padding * 2) / doublesWidth,
      (h - padding * 2) / courtLength
    );

    const courtW = doublesWidth * scale;
    const courtH = courtLength * scale;
    const left = (w - courtW) / 2;
    const top = (h - courtH) / 2;
    const right = left + courtW;
    const bottom = top + courtH;

    const netY = top + courtH / 2;
    const shortServiceOffset = netToShortService * scale;
    const topShortY = netY - shortServiceOffset;
    const bottomShortY = netY + shortServiceOffset;
    const doublesLongOffset = doublesLongServiceOffset * scale;
    const topDoublesLongY = top + doublesLongOffset;
    const bottomDoublesLongY = bottom - doublesLongOffset;

    const singlesSideOffset = (doublesWidth - singlesWidth) / 2 * scale;
    const singlesLeft = left + singlesSideOffset;
    const singlesRight = right - singlesSideOffset;
    const centerX = left + courtW / 2;

    ctx.setStrokeStyle('rgba(255, 255, 255, 0.6)');
    ctx.setLineWidth(2);

    // 外边界（双打）
    ctx.strokeRect(left, top, courtW, courtH);

    // 球网线
    ctx.beginPath();
    ctx.moveTo(left, netY);
    ctx.lineTo(right, netY);
    ctx.stroke();

    // 单打边线
    ctx.beginPath();
    ctx.moveTo(singlesLeft, top);
    ctx.lineTo(singlesLeft, bottom);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(singlesRight, top);
    ctx.lineTo(singlesRight, bottom);
    ctx.stroke();

    // 中线（发球区分割）- 贯穿后场到底线
    ctx.beginPath();
    ctx.moveTo(centerX, top);
    ctx.lineTo(centerX, bottom);
    ctx.stroke();


    // 短发球线（上下）
    ctx.beginPath();
    ctx.moveTo(left, topShortY);
    ctx.lineTo(right, topShortY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(left, bottomShortY);
    ctx.lineTo(right, bottomShortY);
    ctx.stroke();

    // 双打长发球线（上下）
    ctx.beginPath();
    ctx.moveTo(left, topDoublesLongY);
    ctx.lineTo(right, topDoublesLongY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(left, bottomDoublesLongY);
    ctx.lineTo(right, bottomDoublesLongY);
    ctx.stroke();
  }



  drawPlayers(players) {
    const ctx = this.ctx;
    players.forEach((p) => {
      const x = p.x * this.width;
      const y = p.y * this.height;
      ctx.setFillStyle(p.team === 'A' ? '#66BB6A' : '#006400');
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      if (p.number) {
        ctx.setFillStyle('#FFFFFF');
        ctx.setFontSize(10);
        ctx.setTextAlign('center');
        ctx.setTextBaseline('middle');
        ctx.fillText(String(p.number), x, y);
      }
    });
  }


  drawPaths(paths) {
    const ctx = this.ctx;
    ctx.setStrokeStyle('#E0F7FA');
    ctx.setLineWidth(3);
    paths.forEach((path) => {
      if (!path.points || path.points.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(path.points[0].x, path.points[0].y);
      for (let i = 1; i < path.points.length; i += 1) {
        ctx.lineTo(path.points[i].x, path.points[i].y);
      }
      ctx.stroke();

      const start = path.points[0];
      ctx.setFillStyle('#FF5252');
      ctx.beginPath();
      ctx.arc(start.x, start.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.setFillStyle('#FFFFFF');
      ctx.setFontSize(10);
      ctx.setTextAlign('center');
      ctx.setTextBaseline('middle');
      ctx.fillText(String(path.id), start.x, start.y);
    });
  }
}

module.exports = BoardRenderer;
