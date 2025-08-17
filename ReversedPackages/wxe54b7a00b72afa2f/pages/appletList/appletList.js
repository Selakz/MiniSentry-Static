var t = getApp();
Page({
  data: {},
  onLoad: function () {
    this.requestApplet();
  },
  onShow: function () {
    t.setNavtitle("导航");
  },
  requestApplet: function () {
    var e = this;
    wx.showToast({ title: "加载中", icon: "loading", mask: !0, duration: 1e4 }),
      wx.request({
        url: t.globalData.requestUrl,
        data: { map: "applet_applet_jump_list" },
        success: function (t) {
          console.log(t.data),
            200 == t.data.ec
              ? (console.log(t.data.data),
                e.setData({ appletInfo: t.data.data }))
              : (console.log(t.data), e.setData({ appletInfo: "" }));
        },
        complete: function () {
          wx.hideToast(), wx.stopPullDownRefresh();
        },
      });
  },
  onPullDownRefresh: function () {
    this.requestApplet();
  },
  openApplet: function (t) {
    var e = t.currentTarget.dataset.path,
      a = t.currentTarget.dataset.appid;
    console.log(e),
      console.log(a),
      wx.navigateToMiniProgram({
        appId: a,
        path: e,
        envVersion: "release",
        success: function (t) {},
      });
  },
  onShareAppMessage: function () {
    var e = t.globalData.shareInfo,
      a = e.shareTitle ? e.shareTitle : "",
      o = e.shareCover ? e.shareCover : "";
    return (
      t.getPoint(this),
      {
        title: a,
        imageUrl: o,
        path: "/pages/appletList/appletList",
        success: function () {},
      }
    );
  },
});
