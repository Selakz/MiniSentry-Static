var e = getApp();
Page({
  data: {},
  onShow: function (t) {
    wx.canIUse("web-view")
      ? (e.setWebviewLink(this, ""), console.log(this.data.linksrc))
      : wx.showModal({
          title: "提示",
          content:
            "当前微信版本过低，无法使用该webview组件，请升级到最新微信版本后重试。",
        });
  },
});
