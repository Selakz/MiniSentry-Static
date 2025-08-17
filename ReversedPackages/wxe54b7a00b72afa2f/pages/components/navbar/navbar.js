var t = getApp();
Component({
  options: { addGlobalClass: !0 },
  properties: {
    pageName: String,
    showNav: { type: Boolean, value: !0 },
    showHome: { type: Boolean, value: !0 },
    navBgcolor: { type: String, value: "" },
  },
  data: { navTextStyle: "black" },
  attached: function () {
    t.globalData.navHeight
      ? this.setData({
          navHeight: t.globalData.navHeight,
          navTitHeight: t.globalData.navTitHeight,
        })
      : this.getNavheight(),
      this.setData({
        navBgcolor: this.data.navBgcolor
          ? this.data.navBgcolor
          : t.globalData.navBgcolor,
        navTextStyle: this.data.navBgcolor
          ? "light"
          : t.globalData.navTextStyle,
      });
  },
  methods: {
    navBack: function () {
      getCurrentPages().length <= 1
        ? t.backHome()
        : wx.navigateBack({ delta: 1 });
    },
    toIndex: function () {
      t.backHome();
    },
    getNavheight: function () {
      var a = wx.getMenuButtonBoundingClientRect(),
        e = 66,
        o = 46;
      if ((console.log("胶囊信息", a), a))
        (e = a.bottom + 7), (o = a.height + 14);
      return (
        this.setData({ navHeight: e, navTitHeight: o }),
        (t.globalData.navHeight = e),
        (t.globalData.navTitHeight = o),
        e
      );
    },
  },
});
