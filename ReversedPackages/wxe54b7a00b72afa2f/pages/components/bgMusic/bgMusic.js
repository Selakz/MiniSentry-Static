var a = getApp(),
  l = wx.getBackgroundAudioManager();
Component({
  properties: {
    musicUrl: { type: String, observer: "_initMusic" },
    musicTitle: { type: String, observer: "_initMusic" },
    isPlay: { type: Boolean },
  },
  data: {},
  ready: function () {
    this._initMusic();
  },
  methods: {
    _initMusic: function () {
      console.log(this.data),
        console.log(this.properties.musicUrl),
        "" == this.data.musicUrl
          ? (a.globalData.hasMusic = !1)
          : ((a.globalData.musicUrl = this.data.musicUrl),
            console.log(a.globalData.musicUrl),
            (a.globalData.hasMusic = !0),
            (a.globalData.musicName = this.data.musicTitle),
            console.log(a.globalData.musicName),
            this._playMusic()),
        this.setData({ hasMusic: a.globalData.hasMusic });
    },
    _playMusic: function () {
      var s = this.data.isPlay;
      console.log(l.paused),
        console.log(s),
        console.log(a.globalData.isPlaynew),
        1 == a.globalData.isPlay
          ? "new" == a.globalData.isPlaynew
            ? (console.log("播放中音乐"),
              (l.src = a.globalData.musicUrl),
              (l.title = a.globalData.musicName),
              l.play(),
              this._musicOpera(),
              this.setData({ isPlay: !0 }),
              (a.globalData.isPlay = !0),
              (a.globalData.isPlaynew = ""))
            : (console.log("重新播放音乐"),
              this.setData({ isPlay: !0 }),
              (a.globalData.isPlay = !0))
          : (console.log("播放音乐"),
            (l.src = a.globalData.musicUrl),
            (l.title = a.globalData.musicName),
            l.play(),
            this._musicOpera(),
            this.setData({ isPlay: !0 }),
            (a.globalData.isPlay = !0)),
        console.log("当前音乐按钮状态" + a.globalData.isPlay);
    },
    _musicOpera: function () {
      var s = this;
      l.onPlay(function () {
        console.log("音乐播放事件监听"),
          s.setData({ isPlay: !0 }),
          (a.globalData.isPlay = !0);
      }),
        l.onPause(function () {
          console.log("音乐暂停事件执行"),
            s.setData({ isPlay: !1 }),
            (a.globalData.isPlay = !1);
        }),
        l.onStop(function () {
          console.log("音乐停止事件执行"),
            s.setData({ isPlay: !1 }),
            (a.globalData.isPlay = !1);
        }),
        l.onEnded(function () {
          console.log("播放自然结束"),
            (l.src = a.globalData.musicUrl),
            (l.title = a.globalData.musicName),
            l.play();
        }),
        l.onError(function () {
          console.log("播放错误"),
            s.setData({ isPlay: !1 }),
            (a.globalData.isPlay = !1),
            (a.globalData.curInfoMusicid = "");
        });
    },
    _togglePlay: function () {
      var s = a.globalData.isPlay;
      console.log(l.paused),
        console.log(s),
        s
          ? (l.pause(),
            (s = !1),
            a.globalData.curInfoMusicid &&
              ((a.globalData.curInfoMusicid = ""),
              (a.globalData.musicUrl = this.data.musicUrl),
              (a.globalData.musicName = this.data.musicTitle),
              (a.globalData.isPlaynew = "new")))
          : (console.log(a.globalData.isPlaynew),
            "new" == a.globalData.isPlaynew
              ? (l.stop(),
                (l.src = a.globalData.musicUrl),
                (l.title = a.globalData.musicName),
                l.play(),
                (a.globalData.isPlaynew = ""))
              : l.play(),
            (s = !0)),
        this.setData({ isPlay: s }),
        (a.globalData.isPlay = s);
    },
  },
});
