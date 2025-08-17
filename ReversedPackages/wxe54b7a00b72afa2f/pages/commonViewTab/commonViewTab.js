var t = getApp();
Page({
  data: {},
  onLoad: function (t) {
    this.requestUrl();
  },
  requestUrl: function () {
    var e = this;
    wx.showLoading({ title: "加载中" }),
      wx.request({
        url: t.globalData.requestUrl,
        data: { map: "applet_promotional_video" },
        success: function (t) {
          if ((console.log(t.data), 200 == t.data.ec)) {
            var a = t.data.data;
            e.setData({
              linksrc: a.vrurl,
              title: a.vrShareTitle ? a.vrShareTitle : "",
              cover: a.vrShareCover ? a.vrShareCover : "",
            });
          } else e.setData({ linksrc: "" });
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  onPullDownRefresh: function () {
    this.requestUrl();
  },
  onShareAppMessage: function () {
    this.data.linksrc;
    return {
      title: this.data.title ? this.data.title : "",
      imageUrl: this.data.cover ? this.data.cover : "",
      path: "/pages/commonViewTab/commonViewTab",
      success: function (t) {},
      fail: function (t) {},
    };
  },
});
