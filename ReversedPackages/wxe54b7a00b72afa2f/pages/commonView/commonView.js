var e = getApp();
Page({
  data: {},
  onLoad: function (t) {
    var a = this;
    t &&
      t.type &&
      "share" == t.type &&
      a.setData({ linksrc: unescape(t.url), title: t.title, cover: t.cover }),
      wx.getStorage({
        key: "webviewUrl",
        success: function (t) {
          var i = t.data;
          e.setNavtitle("VR全景"),
            wx.canIUse("web-view")
              ? a.setData({
                  linksrc: i.vrurl,
                  title: i.title ? i.title : "",
                  cover: i.cover ? i.cover : "",
                })
              : wx.showModal({
                  title: "提示",
                  content:
                    "当前微信版本过低，无法使用该webview组件，请升级到最新微信版本后重试。",
                });
        },
        fail: function () {},
      });
  },
  onShareAppMessage: function () {
    var e = this.data.linksrc,
      t = this.data.title,
      a = this.data.cover;
    return {
      title: t,
      imageUrl: a,
      path:
        "/pages/commonView/commonView?type=share&&url=" +
        (e = escape(e)) +
        "&title=" +
        t +
        "&cover=" +
        a,
      success: function (e) {},
      fail: function (e) {},
    };
  },
});
