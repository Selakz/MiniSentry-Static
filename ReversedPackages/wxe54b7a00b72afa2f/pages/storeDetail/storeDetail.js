var a = getApp();
Page({
  data: {},
  onLoad: function (e) {
    var t = this;
    if (e && e.id) {
      var i = e.id;
      t.setData({ id: i });
    }
    a.globalData.plumSession
      ? t.requestDetail()
      : (a.plumSessionCallback = function (a) {
          t.requestDetail();
        });
  },
  onPullDownRefresh: function () {
    this.requestDetail();
  },
  requestDetail: function () {
    var e = this;
    wx.showLoading({ title: "加载中", mask: !0, time: 1e5 }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_cake_store_detail_new", id: e.data.id },
        success: function (t) {
          console.log(t.data),
            200 == t.data.ec
              ? (e.setData({ detailInfo: t.data.data }),
                console.log(e.data.detailInfo),
                wx.setNavigationBarTitle({ title: t.data.data.name }))
              : (console.log(t.data), a.errorTip(e, t.data.em, 2e3));
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  seemap: function (a) {
    var e = a.currentTarget.dataset.latitude,
      t = a.currentTarget.dataset.longitude,
      i = a.currentTarget.dataset.address,
      s = a.currentTarget.dataset.name;
    wx.openLocation({
      latitude: Number(e),
      longitude: Number(t),
      name: s,
      address: i,
      scale: 18,
    });
  },
  contactTa: function (e) {
    var t = e.currentTarget.dataset.tel;
    a.makeCallphone(t);
  },
  onShareAppMessage: function () {
    var e = this.data.id,
      t = this.data.detailInfo.name,
      i = a.globalData.shareInfo;
    t = i.shareTitle ? i.shareTitle : t;
    var s = i.shareCover ? i.shareCover : "";
    return (
      a.getPoint(this),
      {
        title: t,
        imageUrl: s,
        path: "/pages/storeDetail/storeDetail?id=" + e,
        success: function () {},
      }
    );
  },
});
