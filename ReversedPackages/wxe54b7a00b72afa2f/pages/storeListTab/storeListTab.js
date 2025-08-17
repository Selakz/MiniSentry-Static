var t = require("../../@babel/runtime/helpers/defineProperty"),
  e = getApp();
Page({
  data: {
    showLoading: !0,
    noMoretip: !1,
    page: 0,
    showLocationtip: !1,
    locationTips: "正在定位中，请耐心等待~",
  },
  onLoad: function (t) {
    var a = this;
    t &&
      (t.title
        ? (e.setNavtitle(t.title), a.setData({ title: t.title }))
        : e.setNavtitle("门店")),
      e.globalData.plumSession
        ? a.initFunction()
        : (e.plumSessionCallback = function (t) {
            a.initFunction();
          });
  },
  onShow: function () {
    e.setNavtitle("门店"),
      e.contactData(this),
      this.setData({
        customerService: e.globalData.customerService,
        sessionForm: e.globalData.sessionForm ? e.globalData.sessionForm : "",
      }),
      console.log(this.data.customerService);
  },
  initFunction: function () {
    var t = e.globalData.location;
    t && t.lat
      ? (this.setData({ curChooseLatitude: t.lat, curChooseLongitude: t.lng }),
        this.requestShoplist(),
        e.getCurAddress(t.lat, t.lng, this))
      : this.getLocation(),
      this.requestShopCategory();
  },
  getPhoneNumber: function (t) {
    e.getPhone(t, this);
  },
  getLocation: function (t) {
    var a = this;
    a.setData({ showLocationtip: !0 }),
      wx.getLocation({
        success: function (t) {
          console.log(t),
            a.setData({
              curChooseLatitude: t.latitude,
              curChooseLongitude: t.longitude,
              showLocationtip: !1,
            });
          var o = { lat: t.latitude, lng: t.longitude };
          (e.globalData.location = o),
            a.requestShoplist(),
            e.getCurAddress(t.latitude, t.longitude, a);
        },
        fail: function () {
          wx.getSetting({
            success: function (t) {
              t.authSetting["scope.userLocation"]
                ? a.setData({
                    locationTips: "无法获取您的当前定位地址，请打开定位权限",
                  })
                : wx.openSetting({
                    success: function (t) {
                      (t.authSetting = { "scope.userLocation": !0 }),
                        console.log(t.authSetting),
                        a.onPullDownRefresh();
                    },
                  });
            },
          });
        },
        complete: function () {},
      });
  },
  chooseLocation: function () {
    var t = this;
    wx.chooseLocation({
      success: function (a) {
        console.log(a);
        var o = a.name ? a.name : a.address;
        t.setData({
          curLocation: o,
          curChooseLatitude: a.latitude,
          curChooseLongitude: a.longitude,
          curShopCategory: "",
          showLocationtip: !1,
        });
        var s = { lat: a.latitude, lng: a.longitude };
        (e.globalData.location = s), t.requestShoplist();
      },
      fail: function (e) {
        wx.getSetting({
          success: function (e) {
            e.authSetting["scope.userLocation"]
              ? t.setData({
                  locationTips: "无法获取您的当前定位地址，请打开定位权限",
                })
              : wx.openSetting({
                  success: function (e) {
                    (e.authSetting = { "scope.userLocation": !0 }),
                      console.log(e.authSetting),
                      t.onPullDownRefresh();
                  },
                });
          },
        });
      },
    });
  },
  searchKeyChange: function (t) {
    this.setData({ searchTxt: t.detail.value }),
      console.log(this.data.searchTxt);
  },
  submitSearch: function () {
    var t = this.data.searchTxt;
    this.setData({ isKeyword: !0, page: 0, noMoretip: !1, showLoading: !0 }),
      wx.showLoading({ title: "搜索中", mask: !0, time: 1e4 }),
      this.requestShoplist(t);
  },
  focusChange: function () {
    this.setData({ showSearchbtn: !0 });
  },
  blurChange: function () {
    this.setData({ showSearchbtn: !1 });
  },
  requestShopCategory: function () {
    var t = this;
    wx.showLoading({ title: "加载中", mask: !0, time: 1e5 }),
      wx.request({
        url: e.globalData.requestUrl,
        data: { map: "applet_cake_store_category" },
        success: function (a) {
          if ((console.log(a.data), 200 == a.data.ec)) {
            var o = e.splitArrData(a.data.data, 8);
            t.setData({ shopCategory: o });
          } else console.log(a.data), t.setData({ shopCategory: "" });
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  requestShoplist: function (t) {
    var a = this,
      o = a.data.isKeyword,
      s = a.data.curShopCategory ? a.data.curShopCategory : "",
      i = {},
      n = a.data.page;
    (i.map = "applet_cake_store_list_new"),
      (i.cid = s),
      (i.page = n),
      (i.lng = a.data.curChooseLongitude ? a.data.curChooseLongitude : 0),
      (i.lat = a.data.curChooseLatitude ? a.data.curChooseLatitude : 0),
      o && ((i.cid = ""), t && (i.name = t)),
      console.log(i),
      wx.request({
        url: e.globalData.requestUrl,
        data: i,
        success: function (t) {
          if ((console.log(n), console.log(t.data), 200 == t.data.ec)) {
            var e = [],
              o = a.data.shopList ? a.data.shopList : [],
              s = t.data.data.list,
              i = s.length;
            (e = n > 0 ? o.concat(s) : t.data.data.list),
              console.log(e),
              a.setData({ shopList: e }),
              i < 10 && a.setData({ noMoretip: !0, showLoading: !1 }),
              console.log(a.data.shopList);
          } else
            n <= 0
              ? a.setData({ shopList: [], noMoretip: !1, showLoading: !1 })
              : a.setData({ noMoretip: !0, showLoading: !1 });
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  getDistanceArr: function (a, o, s) {
    for (var i = s.lat, n = s.lng, l = 0; l < o.length; l++) {
      var r = e.getFlatternDistance(
        parseFloat(i),
        parseFloat(n),
        parseFloat(o[l].lat),
        parseFloat(o[l].lng)
      );
      console.log("根据经纬度拿到的距离" + r),
        o[l].distancenew || (o[l].distancenew = r.toFixed(2));
    }
    (o = o.sort(e.sortArr("distancenew"))),
      console.log("计算距离"),
      console.log(o),
      this.setData(t({}, a, o));
  },
  onPullDownRefresh: function () {
    this.setData({
      page: 0,
      noMoretip: !1,
      showLoading: !0,
      searchTxt: "",
      isKeyword: !1,
      curShopCategory: "",
    }),
      this.onLoad(),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.noMoretip,
      e = this.data.page;
    e++,
      this.setData({ page: e }),
      t ? console.log("已完成或正在加载") : this.requestShoplist();
  },
  toggleShopFl: function (t) {
    var e = t.currentTarget.dataset.id;
    console.log(e),
      this.setData({
        curShopCategory: e,
        isKeyword: !1,
        shopList: null,
        page: 0,
        noMoretip: !1,
        showLoading: !0,
      }),
      this.requestShoplist();
  },
  seemap: function (t) {
    var e = t.currentTarget.dataset.latitude,
      a = t.currentTarget.dataset.longitude,
      o = t.currentTarget.dataset.address;
    t.currentTarget.dataset.name;
    wx.openLocation({
      latitude: Number(e),
      longitude: Number(a),
      name: "公司地址",
      address: o,
      scale: 18,
    });
  },
  makeCall: function () {
    e.makeCall();
  },
  shopDetail: function (t) {
    var e = t.currentTarget.dataset.id;
    console.log(e),
      wx.navigateTo({ url: "/pages/storeDetail/storeDetail?id=" });
  },
  cityLife: function (t) {
    var e = t.currentTarget.dataset.id,
      a = t.currentTarget.dataset.title;
    console.log(e),
      e &&
        wx.navigateTo({
          url: "/pages/sameCitylife/sameCitylife?id=",
        });
  },
  onShareAppMessage: function () {
    console.log(e.setNavtitle("门店列表"));
    var t = e.setNavtitle("门店列表"),
      a = e.globalData.shareInfo;
    return {
      title: (t = a.shareTitle ? a.shareTitle : t),
      imageUrl: a.shareCover ? a.shareCover : "",
      path: "/pages/storeListTab/storeListTab",
    };
  },
});
