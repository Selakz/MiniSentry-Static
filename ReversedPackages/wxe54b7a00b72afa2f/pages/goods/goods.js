var t = getApp();
Page({
  data: {
    showLoading: !0,
    noMoretip: !1,
    page: 0,
    isShowModal: !1,
    newsort: "",
    hotsort: "",
    pricesort: "",
    defaultSort: 1,
    keyWord: "",
  },
  onLoad: function (t) {
    console.log(t.title),
      t && t.title && this.setData({ title: t.title }),
      t && t.id && this.setData({ flid: t.id }),
      this.requestGoodlist();
  },
  onShow: function () {
    var o = "产品列表";
    this.data.title && (o = this.data.title), t.setNavtitle(o);
  },
  inputChange: function (t) {
    this.setData({ keyWord: t.detail.value });
  },
  requestflItem: function () {
    var o = this;
    wx.request({
      url: t.globalData.requestUrl,
      data: { map: "applet_reservation_category_list" },
      success: function (t) {
        console.log(t.data),
          200 == t.data.ec && o.setData({ fllist: t.data.data });
      },
      complete: function () {
        wx.stopPullDownRefresh();
      },
    });
  },
  allflgoodPage: function () {
    wx.navigateTo({ url: "/subpages/allFlGoodsPage/allFlGoodsPage" });
  },
  requestGoodlist: function () {
    var o = this,
      a = o.data.page,
      e = o.data.flid ? o.data.flid : "",
      s = o.data.hotsort,
      i = o.data.newsort,
      l = o.data.pricesort,
      d = {
        map: "applet_reservation_goods_list_new",
        page: a,
        id: e,
        new: i,
        hot: s,
        price: l,
        keyword: this.data.keyWord,
      };
    console.log(d),
      setTimeout(function () {
        wx.request({
          url: t.globalData.requestUrl,
          data: d,
          success: function (t) {
            if (200 == t.data.ec) {
              var e = [],
                s = o.data.goodlist ? o.data.goodlist : "[]",
                i = t.data.data,
                l = i.length;
              (e = a > 0 ? s.concat(i) : t.data.data),
                a++,
                o.setData({ goodlist: e, page: a }),
                l < 10 && o.setData({ noMoretip: !0, showLoading: !1 }),
                console.log(o.data.goodlist);
            } else
              console.log(t.data),
                a <= 0
                  ? o.setData({ goodlist: [], noMoretip: !1, showLoading: !1 })
                  : o.setData({ noMoretip: !0, showLoading: !1 });
          },
          complete: function () {
            wx.hideToast(), wx.stopPullDownRefresh();
          },
        });
      }, 1);
  },
  toggleFl: function (t) {
    var o = t.currentTarget.dataset.id;
    this.setData({
      page: 0,
      noMoretip: !1,
      showLoading: !0,
      flid: o,
      goodlist: null,
      isShowModal: !this.data.isShowModal,
    }),
      this.requestGoodlist();
  },
  sortGood: function (t) {
    var o = t.target.dataset.sort || t.currentTarget.dataset.sort;
    console.log(o);
    var a = this.data.pricesort,
      e = "",
      s = "",
      i = "",
      l = "";
    "new" == o
      ? ((e = 1), (s = ""), (i = ""), (l = ""))
      : "hot" == o
      ? ((e = ""), (s = 1), (i = ""), (l = ""))
      : "price" == o
      ? ((e = ""),
        (s = ""),
        (l = ""),
        "" == a ? (i = 1) : 1 == a ? (i = 2) : 2 == a && (i = 1))
      : "default" == o && ((e = ""), (s = ""), (i = ""), (l = "1")),
      this.setData({
        page: 0,
        noMoretip: !1,
        showLoading: !0,
        goodlist: null,
        newsort: e,
        hotsort: s,
        pricesort: i,
        defaultSort: l,
      }),
      this.requestGoodlist();
  },
  onPullDownRefresh: function () {
    this.setData({ page: 0, noMoretip: !1, showLoading: !0 }),
      this.requestGoodlist(),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部"),
      this.data.noMoretip
        ? console.log("已完成或正在加载")
        : this.requestGoodlist();
  },
  toggleProject: function () {
    this.setData({ isShowModal: !this.data.isShowModal });
  },
  toGoodsDetail: function (t) {
    var o = t.currentTarget.dataset.id;
    "" != o && wx.navigateTo({ url: "/pages/goodDetail/goodDetail?id=" + o });
  },
});
