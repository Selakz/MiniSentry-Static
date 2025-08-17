var e = getApp();
Component({
  properties: { showHome: { type: Boolean, value: !1 } },
  data: {},
  attached: function () {
    var t = e.globalData.menuTitle,
      a = [];
    for (var o in t) a.push(o);
    console.log(a);
    var n = getCurrentPages()[getCurrentPages().length - 1].__route__,
      r = !1;
    for (o = 0; o < a.length; o++) a[o] == n && (r = !0);
    this.setData({ isTabPage: r }), console.log(r);
    e.globalData.enterFrom;
    r || this.setData({ showSy: !0 });
  },
  methods: {
    navBack: function () {
      wx.navigateBack({ delta: 1 });
    },
    toIndex: function () {
      (e.globalData.enterFrom = ""), e.backHome();
    },
  },
});
