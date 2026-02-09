const app = getApp();

Page({
  data: {
    leftScore: 0,
    rightScore: 0,
    leftPlayers: [],
    rightPlayers: [],
    allPlayers: [],
    showScoreModal: false,
    showPlayerModal: false,
    tempScore: '',
    currentSide: '',
    tempSelectedPlayers: [],
    matchTypeLabel: '未选择'
  },

  onLoad() {
    this.loadPlayers();
    this.updateMatchTypeLabel();
  },

  onShow() {
    this.loadPlayers();
  },

  loadPlayers() {
    const players = wx.getStorageSync('players') || [];
    app.globalData.players = players;
    this.setData({
      allPlayers: players
    });
  },

  showScoreInput(e) {
    const side = e.currentTarget.dataset.side;
    this.setData({
      showScoreModal: true,
      currentSide: side,
      tempScore: side === 'left' ? this.data.leftScore : this.data.rightScore
    });
  },

  hideScoreModal() {
    this.setData({
      showScoreModal: false
    });
  },

  onScoreInput(e) {
    this.setData({
      tempScore: e.detail.value
    });
  },

  quickSelectScore(e) {
    const score = e.currentTarget.dataset.score;
    this.setData({
      tempScore: score
    });
  },

  inputScoreDigit(e) {
    const digit = e.currentTarget.dataset.digit;
    let score = this.data.tempScore.toString();

    if (score.length < 2) {
      score += digit;
      this.setData({
        tempScore: parseInt(score)
      });
    }
  },

  clearScoreInput() {
    this.setData({
      tempScore: 0
    });
  },

  confirmScore() {
    if (this.data.currentSide === 'left') {
      this.setData({
        leftScore: parseInt(this.data.tempScore) || 0,
        showScoreModal: false
      });
    } else {
      this.setData({
        rightScore: parseInt(this.data.tempScore) || 0,
        showScoreModal: false
      });
    }
  },

  selectPlayer(e) {
    const side = e.currentTarget.dataset.side;
    let initialSelection = [];
    if (side === 'left' && this.data.leftPlayers.length > 0) {
      initialSelection = [...this.data.leftPlayers];
    } else if (side === 'right' && this.data.rightPlayers.length > 0) {
      initialSelection = [...this.data.rightPlayers];
    }

    this.setData({
      showPlayerModal: true,
      currentSide: side,
      tempSelectedPlayers: initialSelection
    });
  },

  hidePlayerModal() {
    this.setData({
      showPlayerModal: false
    });
  },

  selectPlayerItem(e) {
    const player = e.currentTarget.dataset.player;
    let tempSelected = [...this.data.tempSelectedPlayers];
    const currentSide = this.data.currentSide;

    const playerIndex = tempSelected.findIndex(p => p.id === player.id);
    if (playerIndex !== -1) {
      wx.showToast({
        title: '该选手已选择',
        icon: 'none'
      });
      return;
    }

    const opposingSide = currentSide === 'left' ? 'right' : 'left';
    const opposingPlayers = opposingSide === 'left' ? this.data.leftPlayers : this.data.rightPlayers;

    if (opposingPlayers.some(p => p.id === player.id)) {
      wx.showToast({
        title: '该选手已在对方队伍',
        icon: 'none'
      });
      return;
    }

    if (tempSelected.length >= 2) {
      wx.showToast({
        title: '最多选择2名选手',
        icon: 'none'
      });
      return;
    }

    tempSelected.push(player);
    this.setData({
      tempSelectedPlayers: tempSelected
    });
  },

  removeSelectedPlayer(e) {
    const index = e.currentTarget.dataset.index;
    let tempSelected = [...this.data.tempSelectedPlayers];
    tempSelected.splice(index, 1);
    this.setData({
      tempSelectedPlayers: tempSelected
    });
  },

  clearSelectedPlayers() {
    this.setData({
      tempSelectedPlayers: []
    });
  },

  confirmSelectedPlayers() {
    const { currentSide, tempSelectedPlayers } = this.data;

    if (currentSide === 'left') {
      this.setData({
        leftPlayers: tempSelectedPlayers,
        showPlayerModal: false
      }, () => this.updateMatchTypeLabel());
    } else {
      this.setData({
        rightPlayers: tempSelectedPlayers,
        showPlayerModal: false
      }, () => this.updateMatchTypeLabel());
    }
  },

  updateMatchTypeLabel() {
    const { leftPlayers, rightPlayers } = this.data;
    let label = '未选择';

    if (leftPlayers.length === 0 && rightPlayers.length === 0) {
      label = '未选择';
    } else if (leftPlayers.length === rightPlayers.length) {
      if (leftPlayers.length === 1) {
        label = '单打';
      } else if (leftPlayers.length === 2) {
        label = '双打';
      } else {
        label = '人数异常';
      }
    } else {
      label = '人数未对齐';
    }

    this.setData({
      matchTypeLabel: label
    });
  },

  submitMatch() {
    if (!this.data.leftPlayers.length || !this.data.rightPlayers.length) {
      wx.showToast({
        title: '请选择选手',
        icon: 'none'
      });
      return;
    }

    if (this.data.leftPlayers.length !== this.data.rightPlayers.length) {
      wx.showToast({
        title: '双方选手数量必须相同',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    if (this.data.leftScore === 0 && this.data.rightScore === 0) {
      wx.showToast({
        title: '请填写比分',
        icon: 'none'
      });
      return;
    }

    if (this.data.leftScore === this.data.rightScore) {
      wx.showToast({
        title: '比分不能相同',
        icon: 'none'
      });
      return;
    }

    const matchType = this.data.leftPlayers.length === 1 ? 'singles' : 'doubles';
    const matchRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      leftTeam: this.data.leftPlayers,
      rightTeam: this.data.rightPlayers,
      leftScore: this.data.leftScore,
      rightScore: this.data.rightScore,
      winner: this.data.leftScore > this.data.rightScore ? 'left' : 'right',
      matchType,
      teamSize: this.data.leftPlayers.length
    };

    const scoreChanges = app.submitMatch(matchRecord);
    matchRecord.winnerChange = scoreChanges.winnerChange;
    matchRecord.loserChange = scoreChanges.loserChange;

    const matchHistory = [...app.globalData.matchHistory, matchRecord];
    app.globalData.matchHistory = matchHistory;
    wx.setStorageSync('matchHistory', matchHistory);

    this.resetMatchData();

    wx.showToast({
      title: '提交比赛成功',
      icon: 'success'
    });
  },

  resetMatchData() {
    this.setData({
      leftScore: 0,
      rightScore: 0,
      leftPlayers: [],
      rightPlayers: [],
      matchTypeLabel: '未选择'
    });
  },

  clearAll() {
    wx.showModal({
      title: '提示',
      content: '确定要清空当前比赛数据吗？',
      success: (res) => {
        if (res.confirm) {
          this.resetMatchData();
        }
      }
    });
  },

  goManagePlayers() {
    wx.navigateTo({
      url: '/pages/profile/profile'
    });
  }
});
