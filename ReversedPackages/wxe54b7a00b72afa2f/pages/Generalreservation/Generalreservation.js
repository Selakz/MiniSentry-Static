var a = getApp();
Page({
  onShow: function () {
    var t = this;
    t.data.title && a.setNavtitle(t.data.title),
      a.globalData.plumSession
        ? (t.loadData(), a.contactData(t))
        : (a.plumSessionCallback = function (e) {
            t.loadData(), a.contactData(t);
          });
  },
  onLoad: function () {},
  getreplyData: function (a) {
    console.log(a.detail), this.setData(a.detail);
  },
  onPullDownRefresh: function () {
    this.loadData();
  },
  loadData: function () {
    var t = this;
    t.data.info || wx.showLoading({ title: "加载中..." }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_appointment_index" },
        success: function (e) {
          console.log(e),
            200 == e.data.ec &&
              (t.setData({
                info: e.data.data,
                title: e.data.data.template.title,
              }),
              a.setNavtitle(e.data.data.template.title),
              (a.globalData.mustAddress = e.data.data.mustAddress),
              (a.globalData.mustTime = e.data.data.mustTime));
        },
        fail: function () {
          console.log("fail");
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  noteableClick: function (t) {
    if (a.globalData.plumSession) {
      var e = t.currentTarget.dataset.id;
      0 != e &&
        wx.navigateTo({
          url:
            "/pages/informationDetail/informationDetail?id=" +
            e +
            "&title=" +
            t.currentTarget.dataset.title,
        });
    } else a.wechatSq();
  },
  cellClick: function (t) {
    if (a.globalData.plumSession) {
      var e = t.currentTarget.dataset.id;
      e &&
        0 != e.length &&
        wx.navigateTo({
          url:
            "/subpages/Generalreservationdetail/Generalreservationdetail?id=" +
            e,
        });
    } else a.wechatSq();
  },
  myorderClick: function (t) {
    if (a.globalData.plumSession) {
      var e = t.currentTarget.dataset.title;
      wx.navigateTo({
        url:
          "/subpages/Generalreservationlist/Generalreservationlist?title=" + e,
      });
    } else a.wechatSq();
  },
  makeCall: function (t) {
    var e = t.currentTarget.dataset.mobile;
    a.makeCallphone(e);
  },
  seemap: function (a) {
    var t = a.currentTarget.dataset.lat,
      e = a.currentTarget.dataset.lng,
      n = a.currentTarget.dataset.address,
      l = a.currentTarget.dataset.name;
    wx.openLocation({
      latitude: Number(t),
      longitude: Number(e),
      name: l,
      address: n,
      scale: 18,
    });
  },
  openMoreProject: function () {
    wx.navigateTo({
      url: "/subpages/GeneralreservationProject/GeneralreservationProject",
    });
  },
  seeDetail: function (a) {
    var t = a.currentTarget.dataset.id;
    wx.navigateTo({
      url: "/pages/informationDetail/informationDetail?id=" + t,
    });
  },
  onShareAppMessage: function () {
    var t = a.name,
      e = a.globalData.shareInfo;
    return {
      title: (t = e.shareTitle ? e.shareTitle : t),
      imageUrl: e.shareCover ? e.shareCover : "",
      path: "/pages/Generalreservation/Generalreservation",
    };
  },
});
