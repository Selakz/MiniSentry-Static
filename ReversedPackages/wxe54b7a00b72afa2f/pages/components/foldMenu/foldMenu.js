var t = getApp();
Component({
  properties: {},
  data: { isShowmenu: !1 },
  attached: function () {
    var e = this;
    t.setNavColor(e),
      e._moremenu_show(),
      wx.getSystemInfo({
        success: function (t) {
          console.log("可视页面信息"),
            console.log(t),
            e.setData({
              winW: t.windowWidth,
              winH: t.windowHeight,
              x: t.windowWidth - 10 - (80 / 750) * t.windowWidth,
              y: t.windowHeight - 100,
            });
        },
      }),
      t.contactData(e);
  },
  methods: {
    _moremenu_show: function () {
      var e = this,
        a = t.globalData.isHasdata;
      console.log("是否请求过菜单" + !a),
        a
          ? (e._moremenu_isIndex(), e._moremenu_setMenudata())
          : wx.request({
              url: t.globalData.requestUrl,
              data: { map: "applet_applet_suspension_menu" },
              success: function (a) {
                if (200 == a.data.ec) {
                  console.log("请求折叠菜单数据成功"),
                    console.log(a.data.data),
                    e.setData({
                      btnImg: a.data.data.btnImg ? a.data.data.btnImg : "",
                    }),
                    (t.globalData.suspensionMenu = a.data.data.suspensionMenu),
                    (t.globalData.menuAllShow = a.data.data.suspensionMenuShow);
                  var n = {};
                  a.data.data.sessionForm &&
                    (n = {
                      nickName: t.globalData.userInfo.nickname,
                      city: t.globalData.userInfo.city,
                    }),
                    (t.globalData.sessionForm = JSON.stringify(n)),
                    (t.globalData.isHasdata = !0),
                    (t.globalData.indexUrl = a.data.data.indexUrl),
                    (t.globalData.telphone = t.globalData.telphone
                      ? t.globalData.telphone
                      : a.data.data.mobile),
                    e._moremenu_setMenudata(),
                    e._moremenu_isIndex();
                } else
                  setTimeout(function () {
                    e._moremenu_isIndex();
                  }, 2e3);
              },
              complete: function () {},
            });
    },
    _moremenu_setMenudata: function () {
      this.setData({
        suspensionMenu: t.globalData.suspensionMenu,
        menuAllShow: t.globalData.menuAllShow,
        mobile: t.globalData.telphone ? t.globalData.telphone : "",
        sessionForm: t.globalData.sessionForm,
        indexUrl: t.globalData.indexUrl,
      }),
        console.log("当前菜单数据"),
        console.log(this.data.suspensionMenu);
    },
    _moremenu_isIndex: function () {
      var t = "/" + getCurrentPages()[getCurrentPages().length - 1].__route__,
        e = this.data.indexUrl ? this.data.indexUrl : "/pages/index/index",
        a = 1;
      (a = t == e ? 1 : 0),
        this.setData({ isIndex: a }),
        console.log(t + "--" + e + "是否首页" + a);
    },
    _moremenu_toggleMenu: function () {
      console.log(this.data);
      var t = this.data.isShowmenu;
      (t = !t), this.setData({ isShowmenu: t });
    },
    _catchtouchstart: function () {
      console.log("触摸屏幕阻止冒泡");
    },
    _moremenu_menuOpera: function (e) {
      this.data.indexUrl && this.data.indexUrl;
      console.log(this.data);
      var a = e.currentTarget.dataset.type;
      if ((console.log(a), "index" == a && t.backHome(), "102" == a)) {
        var n = e.currentTarget.dataset.mobile;
        n ? t.makeCallphone(n) : t.errorTip(this, "暂未获取到电话", 2e3);
      } else if ("103" == a)
        wx.navigateTo({ url: "/pages/sharepage/sharepage" });
      else if ("3" == a) {
        var o = { vrurl: (s = e.currentTarget.dataset.url) };
        wx.setStorage({
          key: "webviewUrl",
          data: o,
          success: function () {
            wx.navigateTo({ url: "/pages/commonView/commonView" });
          },
        });
      } else if ("105" == a) this._requestSign();
      else if ("106" != a && "101" != a) {
        var s = e.currentTarget.dataset.url;
        console.log(s), wx.navigateTo({ url: s });
      }
    },
    _requestSign: function () {
      var e = this;
      wx.request({
        url: t.globalData.requestUrl,
        data: { map: "applet_sign_get_point" },
        success: function (a) {
          console.log(a.data),
            200 == a.data.ec
              ? t.errorTip(e, a.data.data.msg, 2e3)
              : t.errorTip(e, a.data.em, 2e3);
        },
        complete: function () {},
      });
    },
    _touchstart: function (t) {
      var e = t.touches[0].clientX,
        a = t.touches[0].clientY;
      this.setData({ startclientX: e, startclientY: a });
    },
    _touchmove: function (t) {
      var e = t.touches[0].clientX,
        a = t.touches[0].clientY,
        n =
          ((e = t.touches[0].clientX),
          (a = t.touches[0].clientY),
          this.data.startclientX - e),
        o = this.data.startclientY - a;
      (0 == n && 0 == o) || (wx.stopPullDownRefresh(), this.moveFunc(e, a));
    },
    _touchend: function (t) {
      var e = t.changedTouches[0].clientX,
        a = t.changedTouches[0].clientY,
        n = this.data.startclientX - e,
        o = this.data.startclientY - a;
      (0 == n && 0 == o) || this.moveFunc(e, a, "end");
    },
    moveFunc: function (t, e, a) {
      var n = this.data.winH,
        o = this.data.winW,
        s = parseInt((80 / 750) * o),
        i = o - s - s / 4,
        l = n - s;
      console.log(i + "---" + l);
      var r = t - s / 2;
      r = (r = r < 0 ? 0 : r) > i ? i : r;
      var u = e - s / 2;
      if (
        ((u = (u = u < 0 ? 0 : u) > l ? l : u),
        console.log(r + "---" + u),
        "end" == a)
      ) {
        r = o - s - s / 4;
      }
      this.setData({ left: r, top: u });
    },
    getreplyData: function (t) {
      console.log(t.detail), this.setData(t.detail);
    },
  },
});
