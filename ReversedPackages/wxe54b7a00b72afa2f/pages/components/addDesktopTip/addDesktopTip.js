getApp();
Component({
  properties: {},
  data: { isAddtipshow: !1 },
  ready: function () {
    var e = wx.getSystemInfoSync();
    console.log(e);
    var t = "点此“添加到我的小程序”";
    ("android" == e.platform && (t = "点此“添加到桌面”或“添加到我的小程序”"),
    "empty" ==
      (function (e, t) {
        var a = parseInt(wx.getStorageSync(e + "_deadtime"));
        if (a && parseInt(a) < Date.parse(new Date()) / 1e3) return t || void 0;
        var i = wx.getStorageSync(e);
        return i || t;
      })("firstAddTip", "empty")) &&
      (this.setData({ isAddtipshow: !0 }),
      this._hideTip(),
      (function (e, t, a) {
        console.log(e + "---" + t + "----" + a), wx.setStorageSync(e, t);
        var i = parseInt(a);
        if (i > 0) {
          var s = Date.parse(new Date());
          (s = s / 1e3 + i), wx.setStorageSync(e + "_deadtime", s + "");
        } else wx.removeStorageSync(e + "_deadtime");
      })("firstAddTip", "no", parseInt(604800)));
    this.setData({ addTip: t });
  },
  methods: {
    _hideTip: function () {
      var e = this;
      setTimeout(function () {
        e.setData({ isAddtipshow: !1 });
      }, 8e3);
    },
  },
});
