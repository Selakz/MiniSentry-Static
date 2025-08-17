var t = getApp();
Page({
  data: { isShowall: !0 },
  onLoad: function (e) {
    var a = this;
    t.setNavColor(a),
      e && e.title
        ? (a.setData({ title: e.title }), t.setNavtitle(e.title))
        : t.setNavtitle("商品分类"),
      t.globalData.plumSession
        ? (a.requestGoodFl(), a.setData({ isShowall: !0, curGoodFl: null }))
        : (t.plumSessionCallback = function (t) {
            a.requestGoodFl(), a.setData({ isShowall: !0, curGoodFl: null });
          });
  },
  onShow: function () {
    this.data.title && t.setNavtitle(this.data.title);
  },
  requestGoodFl: function () {
    console.log("请求接口");
    var e = this,
      a = { map: "applet_reservation_category_list_new" };
    wx.showLoading({ title: "加载中" }),
      wx.request({
        url: t.globalData.requestUrl,
        data: a,
        success: function (t) {
          console.log(t.data.data),
            200 == t.data.ec
              ? e.setData({
                  goodsFlList: t.data.data,
                  curGoodFl: t.data.data[0].id,
                })
              : console.log(t.data);
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  searchPage: function () {
    wx.navigateTo({ url: "../searchList/searchList" });
  },
  onPullDownRefresh: function () {
    this.setData({ isShowall: !0, curGoodFl: null }), this.requestGoodFl();
  },
  flGoods: function (t) {
    var e = t.currentTarget.dataset.oneid,
      a = t.currentTarget.dataset.secondid,
      o = t.currentTarget.dataset.title;
    console.log(e),
      console.log(a),
      wx.navigateTo({
        url:
          "/subpages/serveList/serveList?oneid=" +
          e +
          "&secondid=" +
          a +
          "&title=" +
          o,
      });
  },
  toggleGoodfl: function (t) {
    var e = t.target.dataset.id,
      a = t.target.dataset.onefl;
    this.setData({
      curGoodFl: e,
      curGooddata: a,
      isShowall: !1,
      flintoView: "leftfl" + e,
    });
  },
  setBootomWrapH: function () {
    var t = this,
      e = wx.createSelectorQuery();
    wx.getSystemInfo({
      success: function (a) {
        e.select("#searchWrap")
          .boundingClientRect(function (e) {
            var o = a.windowHeight - e.height;
            t.setData({ topPartH: e.height, bootomWrapH: o });
          })
          .exec();
      },
    });
  },
  makeCall: function () {
    t.makeCall();
  },
  onShareAppMessage: function (e) {
    wx.showShareMenu({ withShareTicket: !0 });
    console.log(o);
    var a = t.globalData.shareInfo,
      o = a.shareTitle ? a.shareTitle : "商品分类",
      l = a.shareCover ? a.shareCover : "";
    return (
      t.getPoint(this),
      { title: o, imageUrl: l, path: "/pages/allFlGoods/allFlGoods" }
    );
  },
  backsy: function () {
    t.backHome();
  },
});
