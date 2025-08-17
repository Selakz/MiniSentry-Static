var t = getApp();
Page({
  data: { page: 0, showLoading: !0, noMoretip: !1 },
  onLoad: function (t) {
    if (t && t.enterfrom) {
      var a = "share" == t.enterfrom;
      this.setData({ enterfrom: a });
    }
    t && t.mid && this.setData({ mid: t.mid });
  },
  onShow: function () {
    var a = this;
    t.globalData.plumSession
      ? (a.requestIndex(),
        a.requestGrouplist(),
        a.data.mid && a.requestdistributionInfo(a.data.mid),
        t.requestAd(a))
      : (t.plumSessionCallback = function (e) {
          a.requestIndex(),
            a.requestGrouplist(),
            t.requestAd(a),
            a.data.mid && a.requestdistributionInfo(a.data.mid);
        });
  },
  requestdistributionInfo: function (a) {
    var e = { map: "applet_three_set_level_new", mid: a || "" };
    console.log("成为分销商", e),
      wx.request({
        url: t.globalData.requestUrl,
        data: e,
        success: function (t) {
          console.log(t.data),
            200 == t.data.ec
              ? (console.log("分销关系建立成功", t), console.log(t.data.tplIds))
              : console.log("分销关系建立失败", t);
        },
        complete: function () {},
      });
  },
  requestIndex: function () {
    var a = this;
    wx.request({
      url: t.globalData.requestUrl,
      data: { map: "applet_mall_group_index" },
      success: function (e) {
        if ((console.log(e.data), 200 == e.data.ec)) {
          e.data.data.template.title &&
            wx.setNavigationBarTitle({ title: e.data.data.template.title });
          var o = t.splitArrData(e.data.data.shortcut, 8);
          a.setData({
            indexInfo: e.data.data,
            slideImgUrls: e.data.data.slide,
            shortMenu: e.data.data.shortcut,
            categoryList: o,
            title: e.data.data.template.title,
            coupon: e.data.data.coupon,
          });
        }
      },
      complete: function () {
        wx.hideToast(), wx.stopPullDownRefresh();
      },
    });
  },
  requestGrouplist: function () {
    var a = this,
      e = a.data.page;
    wx.showToast({ title: "加载中", icon: "loading", mask: !0, duration: 1e4 }),
      wx.request({
        url: t.globalData.requestUrl,
        data: {
          map: "applet_mall_group_list",
          suid: t.globalData.suid,
          type: 0,
          page: e,
          version: 1,
        },
        success: function (t) {
          if ((console.log(t.data), 200 == t.data.ec)) {
            var o = [],
              s = a.data.shopGoods,
              n = t.data.data.goods,
              i = n.length;
            (o = e > 0 ? s.concat(n) : t.data.data.goods),
              a.setData({ shopGoods: o }),
              i < 10 && a.setData({ noMoretip: !0, showLoading: !1 });
          } else
            console.log(t.data),
              e <= 0
                ? a.setData({ shopGoods: [], showLoading: !1 })
                : a.setData({ noMoretip: !0, showLoading: !1 });
        },
        complete: function () {
          wx.hideToast(), wx.stopPullDownRefresh();
        },
      });
  },
  onPullDownRefresh: function () {
    this.setData({ page: 0, noMoretip: !1, showLoading: !0 }),
      this.requestIndex(),
      this.requestGrouplist(),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.noMoretip,
      a = this.data.page;
    a++,
      this.setData({ page: a }),
      t ? console.log("已完成或正在加载") : this.requestGrouplist();
  },
  goodDetail: function (t) {
    var a = t.currentTarget.dataset.goodid;
    t.currentTarget.dataset.status;
    wx.navigateTo({
      url: "/subpages/groupGoodDetail/groupGoodDetail?goodid=",
    });
  },
  searchPage: function () {
    wx.navigateTo({ url: "/subpages/searchList/searchList" });
  },
  groupGoods: function (t) {
    var a = t.currentTarget.dataset.id,
      e = t.currentTarget.dataset.name;
    wx.navigateTo({
      url: "/subpages/groupGoodsList/groupGoodsList?menuid=",
    });
  },
  onShareAppMessage: function () {
    var a = this.data.title,
      e = t.globalData.userInfo.mid,
      o = t.globalData.shareInfo;
    a = o ? o.shareTitle : a;
    var s = o ? o.shareCover : "";
    return (
      t.getPoint(this),
      {
        title: a,
        imageUrl: s,
        path: "/pages/groupIndex/groupIndex?enterfrom=share&mid=" + e,
      }
    );
  },
  toCuslink: function (t) {
    var a = t.currentTarget.dataset.link;
    console.log(a), wx.navigateTo({ url: a });
  },
  getCoupon: function (a) {
    t.getSubId(this, "applet_coupon_receive", "toGetCoupon", a);
  },
  toGetCoupon: function (a) {
    var e = this,
      o = a.currentTarget.dataset.id;
    console.log(o),
      wx.showLoading({ title: "领取中", mask: !0 }),
      wx.request({
        url: t.globalData.requestUrl,
        data: { map: "applet_coupon_receive", cid: o },
        success: function (a) {
          console.log(a.data),
            200 == a.data.ec
              ? t.errorTip(e, a.data.data.msg, 2e3)
              : t.errorTip(e, a.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading();
        },
      });
  },
});
