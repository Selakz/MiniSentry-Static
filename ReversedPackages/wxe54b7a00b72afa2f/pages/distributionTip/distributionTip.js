var e = getApp();
Page({
  data: {},
  onLoad: function (e) {
    if (e) {
      var t = decodeURIComponent(e.scene);
      this.setData({ mid: t }), console.log(this.data.mid);
    }
  },
  onShow: function () {
    var t = this.data.mid;
    e.globalData.plumSession
      ? t && this.requestdistributionInfo(t)
      : (console.log("暂未获取到session"),
        e.globalData.requestQueue.push({
          page: e,
          fname: "requestdistributionInfo",
          extra: t,
        }));
  },
  requestdistributionInfo: function (t) {
    var o = { map: "applet_three_set_level_new" };
    (o.mid = t),
      console.log(o),
      wx.showLoading({ title: "加载中" }),
      wx.request({
        url: e.globalData.requestUrl,
        data: o,
        success: function (t) {
          console.log(t.data), 200 == t.data.ec && e.backHome();
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  backSy: function () {
    e.backHome();
  },
});
