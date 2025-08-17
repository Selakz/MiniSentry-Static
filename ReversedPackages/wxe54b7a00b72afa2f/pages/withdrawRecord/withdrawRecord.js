var t = getApp();
Page({
  data: { isShowtip: !0, showLoading: !0, noMoretip: !1, page: 0 },
  onLoad: function (t) {
    this.requestWithdrawlist();
  },
  onShow: function () {},
  closeShowtip: function () {
    this.setData({ isShowtip: !1 });
  },
  requestWithdrawlist: function () {
    var a = this,
      o = {},
      e = a.data.page;
    a.data.level;
    (o.map = "applet_city_tx_record"),
      (o.page = e),
      wx.request({
        url: t.globalData.requestUrl,
        data: o,
        success: function (t) {
          if ((console.log(e), console.log(t.data), 200 == t.data.ec)) {
            var o = [],
              i = a.data.withdrawList ? a.data.withdrawList : [],
              s = t.data.data,
              n = s.length;
            (o = e > 0 ? i.concat(s) : t.data.data),
              a.setData({ withdrawList: o }),
              n < 10 && a.setData({ noMoretip: !0, showLoading: !1 }),
              console.log(a.data.withdrawList);
          } else
            e <= 0
              ? a.setData({ withdrawList: [], noMoretip: !1, showLoading: !1 })
              : a.setData({ noMoretip: !0, showLoading: !1 });
        },
        complete: function () {
          wx.hideToast(), wx.stopPullDownRefresh();
        },
      });
  },
  onPullDownRefresh: function () {
    this.setData({ page: 0, noMoretip: !1, showLoading: !0 }),
      this.requestWithdrawlist(),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.noMoretip,
      a = this.data.page;
    a++,
      this.setData({ page: a }),
      t ? console.log("已完成或正在加载") : this.requestWithdrawlist();
  },
});
