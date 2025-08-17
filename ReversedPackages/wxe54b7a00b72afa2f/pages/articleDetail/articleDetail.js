var t = getApp();
Page({
  data: { title: "" },
  onLoad: function (a) {
    var e = this,
      i = a.id;
    a.title.length > 0 &&
      (wx.setNavigationBarTitle({ title: a.title }),
      e.setData({ title: a.title, id: a.id })),
      setTimeout(function () {
        console.log(t.globalData.requestUrl),
          wx.showToast({
            title: "加载中",
            icon: "loading",
            mask: !0,
            duration: 1e4,
          }),
          wx.request({
            url: t.globalData.requestUrl,
            data: { map: "applet_shop_service_details", id: i },
            success: function (a) {
              200 == a.data.ec
                ? (console.log(a.data.data),
                  e.setData({ articleInfo: a.data.data }),
                  e.data.title.length <= 0 &&
                    (e.setData({ title: a.data.data.title }),
                    wx.setNavigationBarTitle({ title: a.data.data.title })))
                : (console.log(a.data), t.errorTip(e, a.data.em, 2e3));
            },
            complete: function () {
              wx.hideToast();
            },
          });
      }, 1);
  },
  onShareAppMessage: function () {
    var a = this.data.title,
      e = this.data.id,
      i = t.globalData.shareInfo;
    a = i.shareTitle ? i.shareTitle : a;
    var l = i.shareCover ? i.shareCover : "";
    return (
      t.getPoint(this),
      {
        title: a,
        imageUrl: l,
        path: "/pages/articleDetail/articleDetail?id=" + e + "&title=" + a,
        success: function () {},
      }
    );
  },
});
