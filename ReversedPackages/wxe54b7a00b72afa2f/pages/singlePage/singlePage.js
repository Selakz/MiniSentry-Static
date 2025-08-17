var a,
  t,
  e = require("../../@babel/runtime/helpers/typeof"),
  o = getApp();
Page({
  data: { isLoading: !0, loginFail: !1 },
  onLoad: function () {
    var a = this;
    o.globalData.plumSession
      ? a.indexInfor()
      : (o.plumSessionCallback = function (t) {
          a.indexInfor();
        });
  },
  onShow: function () {
    this.data.title && wx.setNavigationBarTitle({ title: this.data.title });
  },
  indexInfor: function () {
    var e = this;
    wx.showLoading({ title: "数据加载中" }),
      wx.request({
        url: o.globalData.requestUrl,
        data: { map: "applet_start_page" },
        success: function (l) {
          if (
            ((o.globalData.followOpen = l.data.data.followOpen),
            200 == l.data.ec)
          ) {
            e.requestIndex(), console.log(l.data.data);
            var n = o.globalData.version,
              r = o.globalData.base,
              i = l.data.data.versionBase;
            if ((console.log(n), l.data.data.isauth && r >= i))
              e.setData({
                detail: l.data.data,
                isauth: l.data.data.isauth,
                title: l.data.data.headTitle,
              }),
                wx.setNavigationBarTitle({ title: l.data.data.headTitle });
            else {
              var s = {
                indexUrl: l.data.data.indexUrl,
                applyOpen: l.data.data.applyOpen || 0,
                applyStatus: l.data.data.applyStatus,
                applyInfo: l.data.data,
              };
              e.data.jumpPagedata = s;
              var d = l.data.data.startImg;
              if (d) {
                e.setData({ showStartImg: d, showStart: !0 }),
                  wx.setNavigationBarTitle({ title: l.data.data.shopName });
                var u = d.time,
                  p = "circleProgressLoad_left " + u + "s linear forwards",
                  g = "circleProgressLoad_right " + u + "s linear forwards";
                e.setData({ remainTime: u, leftCircle: p, rightCircle: g }),
                  (a = setInterval(function () {
                    u > 0 ? u-- : ((u = 0), clearInterval(a)),
                      e.setData({ remainTime: u });
                  }, 1e3)),
                  (t = setTimeout(function () {
                    e.jumpPage();
                  }, 1e3 * d.time));
              } else e.jumpPage();
            }
          } else console.log(l.data), o.errorTip(e, l.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(),
            wx.stopPullDownRefresh(),
            e.setData({ isLoading: !1 });
        },
      });
  },
  hideStartimg: function () {
    this.jumpPage();
  },
  jumpPage: function () {
    clearInterval(a), clearTimeout(t);
    var e = this.data.jumpPagedata;
    console.log(e);
    var l = e.applyInfo,
      n = e.indexUrl;
    console.log("爷的自定义表单", l),
      console.log("爷的自定义表单", n),
      (1 == l.applyOpen && 2 != l.applyStatus) ||
      (1 == l.authMobile && !o.globalData.userMobile) ||
      (1 == l.authNickname && 1 == o.globalData.slient)
        ? (console.log("给爷跳转if"),
          1 == l.applyOpenForm
            ? wx.reLaunch({
                url: "/pages/generalForm/generalForm?id=" + l.applyFormDataId,
              })
            : wx.reLaunch({ url: "/subpages0/login/login" }))
        : (1 == l.applyOpenForm && 2 != l.applyStatus) ||
          (1 == l.authMobile && !o.globalData.userMobile) ||
          (1 == l.authNickname && 1 == o.globalData.slient)
        ? wx.reLaunch({
            url: "/pages/generalForm/generalForm?id=" + l.applyFormDataId,
          })
        : (console.log("爷的自定义表单else"), wx.reLaunch({ url: n }));
  },
  isTabbarpath: function (a) {
    var t = o.globalData.menuTitle;
    console.log(t);
    var e = !1;
    return t && t.hasOwnProperty(a) && (console.log(t[a]), (e = !0)), e;
  },
  requestIndex: function () {
    var a = this;
    wx.request({
      url: o.globalData.requestUrl,
      data: {
        map: "applet_reservation_index",
        version: o.globalData.version,
        base: o.globalData.base,
      },
      success: function (t) {
        if ((console.log(t.data.data), 200 == t.data.ec)) {
          (o.globalData.mobile = t.data.data.mobile),
            wx.setStorage({
              key: "shopInfoname",
              data: t.data.data.name,
              success: function (a) {
                console.log("存储店铺名称成功");
              },
            });
          var e = {
            shareOpen: t.data.data.shareOpen,
            shareUrl: t.data.data.shareUrl,
            shareTitle: t.data.data.template.title,
          };
          o.globalData.sharedata = e;
          var l = {
            shareCover: t.data.data.shareCover,
            shareTitle: t.data.data.shareTitle,
          };
          (o.globalData.shareInfo = l),
            (o.globalData.customerService = t.data.data.customerService),
            (o.globalData.telphone = t.data.data.template.kefu),
            (o.globalData.phoneOpen = t.data.data.phoneOpen),
            o.setPhoneopen(a),
            (o.globalData.watermark = t.data.data.watermark),
            (o.globalData.openWatermark = t.data.data.openWatermark),
            (o.globalData.supportOpen = t.data.data.supportOpen),
            (o.globalData.supportMobile = t.data.data.supportMobile),
            (o.globalData.watermarkLogo = t.data.data.watermarkImg);
          var n = { name: t.data.data.name, logo: t.data.data.logo };
          o.globalData.namelogo = n;
        } else console.log(t.data);
      },
      complete: function () {
        wx.stopPullDownRefresh();
      },
    });
  },
  openLocation: function (a) {
    var t = Number(a.currentTarget.dataset.lng);
    console.log(e(t));
    var o = Number(a.currentTarget.dataset.lat),
      l = this.data.detail.name,
      n = this.data.detail.address;
    wx.openLocation({
      latitude: o,
      longitude: t,
      name: l,
      address: n,
      scale: 18,
    });
  },
  makeCall: function (a) {
    var t = a.currentTarget.dataset.phone;
    wx.showModal({
      title: t,
      content: "",
      confirmText: "拨打",
      confirmColor: "#48C23D",
      success: function (a) {
        a.confirm &&
          wx.makePhoneCall({
            phoneNumber: t,
            success: function () {
              console.log("拨打电话成功！");
            },
            fail: function () {
              console.log("拨打电话失败！");
            },
          });
      },
    });
  },
  onPullDownRefresh: function () {
    this.onLoad(), this.onReady(), console.log("下拉刷新");
  },
  playVideo: function () {
    this.setData({ isShowVideo: !0 }), this.videoContext.play();
  },
  hideVideo: function () {
    this.setData({ isShowVideo: !1 });
  },
  yyNameChange: function (a) {
    this.setData({ yyName: a.detail.value });
  },
  yyTelChange: function (a) {
    this.setData({ yyTel: a.detail.value });
  },
  yyMarkChange: function (a) {
    this.setData({ yyMark: a.detail.value });
  },
  yuyueSubmit: function () {
    var a = this,
      t = { map: "applet_submit_appointment" };
    (t.name = a.data.yyName),
      (t.mobile = a.data.yyTel),
      (t.content = a.data.yyMark),
      (t.prompt = a.data.detail.appointButton),
      t.name.length <= 0
        ? o.errorTip(a, "您的姓名不能为空", 2e3)
        : 11 == t.mobile.length
        ? (wx.showToast({
            title: "加载中",
            icon: "loading",
            mask: !0,
            duration: 1e4,
          }),
          wx.request({
            url: o.globalData.requestUrl,
            data: t,
            success: function (t) {
              200 == t.data.ec
                ? (o.errorTip(a, t.data.data.msg, 2e3),
                  a.setData({ yyName: "", yyTel: "", yyMark: "" }))
                : (console.log(t.data), o.errorTip(a, t.data.em, 2e3));
            },
            complete: function () {
              wx.hideToast(), wx.stopPullDownRefresh();
            },
          }))
        : o.errorTip(a, "请输入正确的手机号", 2e3);
  },
  onShareAppMessage: function () {
    var a = this.data.title,
      t = o.globalData.shareInfo;
    a = t.shareTitle ? t.shareTitle : a;
    var e = t.shareCover ? t.shareCover : "";
    return (
      o.getPoint(this),
      {
        title: a,
        imageUrl: e,
        path: "/pages/singlePage/singlePage",
        success: function () {},
      }
    );
  },
});
