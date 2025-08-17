var t = getApp();
Page({
  data: { showLoading: !0, noMoretip: !1, page: 0 },
  onShow: function () {
    this.requestCardList();
  },
  requestCardList: function (a) {
    var o = this,
      e = {},
      s = o.data.page;
    (e.map = "applet_card_coupons_list"),
      (e.page = s),
      t.setVersion(o),
      wx.request({
        url: t.globalData.requestUrl,
        data: e,
        success: function (t) {
          if ((console.log(s), console.log(t.data), 200 == t.data.ec)) {
            var a = [],
              e = o.data.cardList ? o.data.cardList : "",
              n = t.data.data.list,
              r = n.length;
            (a = s > 0 ? e.concat(n) : t.data.data.list),
              o.setData({ cardList: a, cardCover: t.data.data.background }),
              r < 10 && o.setData({ noMoretip: !0, showLoading: !1 }),
              console.log(o.data.cardList);
          } else
            s <= 0
              ? o.setData({ cardList: [], noMoretip: !1, showLoading: !1 })
              : o.setData({ noMoretip: !0, showLoading: !1 });
        },
        complete: function () {
          wx.hideToast(), wx.stopPullDownRefresh();
        },
      });
  },
  onPullDownRefresh: function () {
    this.setData({ page: 0, noMoretip: !1, showLoading: !0 }),
      this.requestCardList(),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.noMoretip,
      a = this.data.page;
    a++,
      this.setData({ page: a }),
      t ? console.log("已完成或正在加载") : this.requestCardList();
  },
  getCard: function (t) {
    var a = t.currentTarget.dataset.cardid,
      o = t.currentTarget.dataset.timestamp,
      e = t.currentTarget.dataset.signature,
      s = t.currentTarget.dataset.nonce_str,
      n = JSON.stringify({ timestamp: o, nonce_str: s, signature: e });
    console.log(a),
      console.log(n),
      console.log(s),
      wx.addCard({
        cardList: [{ cardId: a, cardExt: n }],
        success: function (t) {
          console.log(t.cardList);
        },
        fail: function (t) {
          console.log(t);
        },
      });
  },
});
