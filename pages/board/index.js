const BoardRenderer = require('../../services/boardRenderer');

const getPlayersForType = (type) => {
  if (type === 'singles') {
    return [
      { id: 'p1', team: 'A', x: 0.5, y: 0.25 },
      { id: 'p3', team: 'B', x: 0.5, y: 0.75 }
    ];
  }
  return [
    { id: 'p1', team: 'A', x: 0.35, y: 0.2, number: 1 },
    { id: 'p2', team: 'A', x: 0.65, y: 0.2, number: 2 },
    { id: 'p3', team: 'B', x: 0.35, y: 0.8, number: 1 },
    { id: 'p4', team: 'B', x: 0.65, y: 0.8, number: 2 }
  ];
};


Page({
  data: {
    canvasWidth: 0,
    canvasHeight: 0,
    mode: 'move',
    matchType: 'doubles',
    players: getPlayersForType('doubles'),
    paths: [],
    redoStack: []
  },
  onReady() {
    this.updateCanvasSize();
  },
  updateCanvasSize() {
    const { windowWidth, windowHeight } = wx.getSystemInfoSync();
    this.setData({ canvasWidth: windowWidth }, () => {
      const query = wx.createSelectorQuery().in(this);
      query.select('#toolbar').boundingClientRect();
      query.exec((res) => {
        const toolbarHeight = res[0] ? res[0].height : 0;
        const canvasHeight = Math.max(200, windowHeight - toolbarHeight);
        this.setData({ canvasHeight }, () => {
          if (!this.ctx) {
            this.ctx = wx.createCanvasContext('boardCanvas', this);
          }
          if (!this.renderer || typeof this.renderer.setSize !== 'function') {
            this.renderer = new BoardRenderer(this.ctx, windowWidth, canvasHeight);
          } else {
            this.renderer.setSize(windowWidth, canvasHeight);
          }
          this.renderAll();
        });
      });
    });
  },




  renderAll() {
    if (!this.renderer || typeof this.renderer.setSize !== 'function') return;
    this.renderer.setSize(this.data.canvasWidth, this.data.canvasHeight);
    this.renderer.render({ players: this.data.players, paths: this.data.paths });
  },

  onSwitchMode(e) {
    this.setData({ mode: e.currentTarget.dataset.mode });
  },
  onToggleMatchType() {
    const matchType = this.data.matchType === 'singles' ? 'doubles' : 'singles';
    const players = getPlayersForType(matchType);
    this.setData({ matchType, players }, () => this.updateCanvasSize());
  },



  onTouchStart(e) {
    const { x, y } = e.touches[0];
    if (this.data.mode === 'draw') {
      const id = this.data.paths.length + 1;
      this.currentPath = { id, points: [{ x, y }] };
      return;
    }
    const hit = this.findPlayer(x, y);
    if (hit) {
      this.activePlayerId = hit.id;
    }
  },
  onTouchMove(e) {
    const { x, y } = e.touches[0];
    if (this.data.mode === 'draw') {
      if (!this.currentPath) return;
      this.currentPath.points.push({ x, y });
      const tempPaths = [...this.data.paths, this.currentPath];
      if (this.renderer && typeof this.renderer.render === 'function') {
        this.renderer.render({ players: this.data.players, paths: tempPaths });
      }
      return;

    }
    if (!this.activePlayerId) return;
    const radius = 10;
    const marginX = radius / this.data.canvasWidth;
    const marginY = radius / this.data.canvasHeight;
    const players = this.data.players.map((p) => {
      if (p.id !== this.activePlayerId) return p;
      return {
        ...p,
        x: Math.min(1 - marginX, Math.max(marginX, x / this.data.canvasWidth)),
        y: Math.min(1 - marginY, Math.max(marginY, y / this.data.canvasHeight))
      };
    });

    this.setData({ players }, () => this.renderAll());
  },
  onTouchEnd() {
    if (this.data.mode === 'draw' && this.currentPath) {
      const paths = [...this.data.paths, this.currentPath];
      this.setData({ paths, redoStack: [] }, () => this.renderAll());
      this.currentPath = null;
    }
    this.activePlayerId = null;
  },
  findPlayer(x, y) {
    const hitRadius = 16;
    return this.data.players.find((p) => {
      const px = p.x * this.data.canvasWidth;
      const py = p.y * this.data.canvasHeight;
      return Math.hypot(px - x, py - y) <= hitRadius;
    });
  },
  onUndo() {
    if (!this.data.paths.length) return;
    const paths = [...this.data.paths];
    const last = paths.pop();
    const redoStack = [...this.data.redoStack, last];
    this.setData({ paths, redoStack }, () => this.renderAll());
  },
  onRedo() {
    if (!this.data.paths.length) return;
    this.setData({ paths: [], redoStack: [] }, () => this.renderAll());
  },

  onSave() {
    wx.canvasToTempFilePath({
      canvasId: 'boardCanvas',
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => wx.showToast({ title: '战术板已保存到相册' }),
          fail: () => wx.showToast({ title: '保存失败', icon: 'none' })
        });
      },
      fail: () => wx.showToast({ title: '生成图片失败', icon: 'none' })
    }, this);
  },
  onMockMove() {
    const players = this.data.players.map((p) => ({
      ...p,
      x: Math.min(0.95, Math.max(0.05, p.x + (Math.random() - 0.5) * 0.1)),
      y: Math.min(0.95, Math.max(0.05, p.y + (Math.random() - 0.5) * 0.1))
    }));
    this.setData({ players }, () => this.renderAll());
  }
});
