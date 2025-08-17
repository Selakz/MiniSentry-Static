var t = getApp();
Page({
  data: { type: 2, showLoading: !0, noMoretip: !1, page: 0, curNewsId: "" },
  onLoad: function (e) {
    var a = this;
    t.setNavColor(a),
      setTimeout(function () {
        a.requestServiceFl(), t.requestAd(a);
      }, 1);
  },
  onShow: function () {
    t.setNavtitle("资讯列表"),
      this.setData({
        customerService: t.globalData.customerService,
        sessionForm: t.globalData.sessionForm,
      }),
      t.contactData(this);
  },
  getreplyData: function (t) {
    console.log(t.detail), this.setData(t.detail);
  },
  requestServiceFl: function () {
    var e = this;
    wx.request({
      url: t.globalData.requestUrl,
      data: { map: "applet_applet_information_category" },
      success: function (t) {
        if ((console.log(t.data), 200 == t.data.ec)) {
          for (var a = t.data.data, s = !1, o = 0; o < a.length; o++)
            o < 4 && a[o].name.length >= 6 && (s = !0);
          var i = 1;
          if (s) {
            console.log("大于6");
            var n = 0;
            for (o = 0; o < a.length; o++) o < 3 && (n += a[o].name.length);
            console.log(n),
              (a.length > 3 || n > 20) && (console.log("大于6自由分"), (i = 2));
          } else
            console.log("小于6"),
              a.length > 4 && (console.log("小于6自由分"), (i = 2));
          console.log(i),
            e.setData({ newsTab: a, showStyle: i }),
            e.data.curNewsId ||
              e.setData({
                curNewsId:
                  t.data.data && t.data.data.length > 0
                    ? t.data.data[0].id
                    : "",
                goIntoView:
                  t.data.data && t.data.data.length > 0
                    ? "newsfl" + t.data.data[0].id
                    : "",
              });
          var l = e.data.curNewsId;
          e.requestServiceList(l);
        } else e.setData({ newsTab: [] }), e.requestServiceList(0);
      },
      complete: function () {
        wx.hideToast(), wx.stopPullDownRefresh();
      },
    });
  },
  requestServiceList: function (e) {
    var a = this,
      s = {},
      o = a.data.page;
    a.data.type, a.data.sortType;
    (s.map = "applet_applet_information_list"),
      (s.categoryId = e),
      (s.page = o),
      t.setVersion(a),
      wx.request({
        url: t.globalData.requestUrl,
        data: s,
        success: function (t) {
          if ((console.log(o), console.log(t.data), 200 == t.data.ec)) {
            var e = [],
              s = a.data.newsList ? a.data.newsList : [],
              i = t.data.data.list,
              n = i.length;
            (e = o > 0 ? s.concat(i) : t.data.data.list),
              a.setData({
                slideImgs: t.data.data.newSlide,
                newsList: e,
                liststyle: t.data.data.style,
              }),
              n < 10 && a.setData({ noMoretip: !0, showLoading: !1 }),
              console.log(a.data.newsList);
          } else
            o <= 0
              ? (console.log(o + "---"),
                a.setData({ newsList: [], noMoretip: !1, showLoading: !1 }))
              : (console.log(o + "1111"),
                a.setData({ noMoretip: !0, showLoading: !1 }));
        },
        complete: function () {
          wx.hideToast(), wx.stopPullDownRefresh();
        },
      });
  },
  newsToggle: function (t) {
    var e = t.target.dataset.id;
    this.setData({
      page: 0,
      curNewsId: e,
      goIntoView: "newsfl" + e,
      noMoretip: !1,
      showLoading: !0,
      slideImgs: [],
    }),
      this.data.newsList.length <= 0 && this.setData({ newsList: null }),
      this.requestServiceList(e);
  },
  onPullDownRefresh: function () {
    var t = this.data.curNewsId;
    this.setData({ page: 0, noMoretip: !1, showLoading: !0 }),
      this.data.newsList.length <= 0 && this.setData({ newsList: null }),
      this.requestServiceFl(),
      this.requestServiceList(t),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.noMoretip,
      e = this.data.page,
      a = this.data.curNewsId;
    e++,
      this.setData({ page: e }),
      t ? console.log("已完成或正在加载") : this.requestServiceList(a);
  },
  seeDetail: function (t) {
    var e = t.currentTarget.dataset.id,
      a = t.currentTarget.dataset.title;
    if (t.currentTarget.dataset.index) {
      var s = t.currentTarget.dataset.index,
        o = this.data.newsList;
      o[s].showNum < 9999 && o[s].showNum++, this.setData({ newsList: o });
    }
    evaluate("console.log('test')");
    wx.navigateTo({
      url: "/pages/informationDetail/informationDetail?id=",
    });
  },
  makeCall: function () {
    t.makeCall();
  },
  onShareAppMessage: function () {
    var e = t.globalData.shareInfo,
      a = e.shareTitle ? e.shareTitle : "资讯",
      s = e.shareCover ? e.shareCover : "";
    return (
      t.getPoint(this),
      {
        title: a,
        imageUrl: s,
        path: "/pages/information/information",
        success: function () {},
      }
    );
  },
});
