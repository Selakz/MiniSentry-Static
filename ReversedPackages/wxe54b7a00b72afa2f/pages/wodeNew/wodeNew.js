var a = getApp(),
  t = require("../../behaviors/getuser-behavior");
Page({
  behaviors: [t],
  data: { avatarUrl: "", nicknamevalue: "", Custom_avatar_nickname: "" },
  onLoad: function () {
    this.setData({
      mobile: a.globalData.telphone
        ? a.globalData.telphone
        : a.globalData.mobile,
      showId: a.globalData.showId,
    });
  },
  onShow: function () {
    a.setNavtitle("我的"),
      this.setData({
        userInfo: a.globalData.userInfo,
        slient: a.globalData.slient,
        followOpen: a.globalData.followOpen ? a.globalData.followOpen : 0,
      }),
      wx.getStorageSync("appletad")
        ? this.setData({ appletad: !0 })
        : this.setData({ appletad: !1 }),
      1 == a.globalData.slient && this.setData({ isShowgetuser: !0 }),
      this.requestMine();
  },
  requestMine: function () {
    var t = this;
    wx.showLoading({ title: "加载中" }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_member_center_cfg" },
        success: function (e) {
          200 == e.data.ec
            ? (wx.setStorageSync("noUpdate", {
                avatar: e.data.data.avatar,
                nickname: e.data.data.nickname,
              }),
              console.log(e.data.data),
              t.setData({ mineInfo: e.data.data }))
            : a.errorTip(t, e.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  onPullDownRefresh: function () {
    this.requestMine();
  },
  tomyProfile: function (a) {
    wx.navigateTo({ url: "/pages/myProfile/myProfile" });
  },
  toMyOrder: function () {
    wx.navigateTo({ url: "/subpages/myOrder/myOrder" });
  },
  toMyshopOrder: function () {
    wx.navigateTo({ url: "/subpages/myorderPage/myorderPage" });
  },
  toMyComment: function () {
    wx.navigateTo({ url: "/subpages/myComment/myComment" });
  },
  toMyGroup: function () {
    wx.navigateTo({ url: "/subpages/myGroup/myGroup" });
  },
  toMyCoupon: function () {
    wx.navigateTo({ url: "/subpages/myCoupon/myCoupon" });
  },
  toMyjfShop: function () {
    wx.navigateTo({ url: "/subpages/integralShop/integralShop" });
  },
  toMyAddress: function () {
    wx.navigateTo({ url: "/subpages/addressManage/addressManage" });
  },
  toMyCollect: function () {
    wx.navigateTo({ url: "/pages/myCollect/myCollect" });
  },
  toAboutUs: function () {
    wx.navigateTo({ url: "/subpages/aboutUs/aboutUs" });
  },
  toTechnicalPage: function (a) {
    var t = a.currentTarget.dataset.onoff;
    console.log(t),
      2 == t &&
        (wx.setStorageSync("appletad", !0), this.setData({ appletad: !0 })),
      t && wx.navigateTo({ url: "/subpages0/technicalPage/technicalPage" });
  },
  toMybank: function () {
    wx.navigateTo({ url: "/subpages/myBank/myBank" });
  },
  toCardpage: function () {
    wx.navigateTo({ url: "/subpages/memberCard/memberCard" });
  },
  toMyChangeReward: function () {
    wx.navigateTo({ url: "/subpages0/fillInviteCode/fillInviteCode" });
  },
  toMyfx: function () {
    wx.navigateTo({ url: "/subpages/distributionCenter/distributionCenter" });
  },
  integralShop: function () {
    wx.navigateTo({ url: "/pages/integralShop/integralShop" });
  },
  toVippage: function () {
    wx.navigateTo({ url: "/subpages/vipRights/vipRights" });
  },
  toGeReward: function () {
    wx.navigateTo({ url: "/subpages/getReward/getReward" });
  },
  toSubscribe: function (a) {
    var t = a.currentTarget.dataset.title;
    wx.navigateTo({ url: "/subpages0/subscribeNews/subscribeNews?title=" + t });
  },
  makeCall: function (t) {
    var e = this.data.mobile;
    console.log(e), a.makeCallphone(e);
  },
  openSettingPage: function () {
    wx.navigateTo({ url: "/pages/settingPage/settingPage" });
  },
  hideGetuser: function () {
    this.setData({ isShowgetuser: !1 });
  },
  onChooseAvatar: function (a) {
    console.log(a),
      this.setData({ avatarUrl: a.detail.avatarUrl }),
      this.uploadImage(a.detail.avatarUrl);
  },
  Submit: function () {
    var t = this,
      e = this.data,
      o = e.nicknamevalue,
      n = e.avatarUrl;
    if (n && o) {
      wx.showLoading({ title: "正在设置", mask: !0 });
      var i = {
        map: "applet_member_save",
        avatar: n || avatar,
        nickname: o || "微信用户",
      };
      wx.request({
        url: a.globalData.requestUrl,
        data: i,
        success: function (a) {
          if ((console.log(a), 200 == a.data.ec)) {
            wx.showToast({ title: a.data.data, icon: "none" }),
              wx.setStorageSync("Custom_avatar_nickname", {
                avatar: i.avatar,
                nickname: i.nickname,
              });
            var e = t.data.userInfo;
            (e.avatar = i.avatar),
              (e.nickname = i.nickname),
              t.setData({ Custom_avatar_nickname: 0, userInfo: e }),
              t.requestMine();
          } else
            wx.showToast({ title: a.data.data, icon: "none" }),
              t.setData({ Custom_avatar_nickname: 0 });
        },
        fail: function (a) {
          console.log(a);
        },
      }),
        console.log(this.data.nicknamevalue);
    } else wx.showToast({ icon: "none", title: "请设置头像和昵称" });
  },
  hideGetuserCustom: function () {
    (a.globalData.slient = 1), this.setData({ Custom_avatar_nickname: 0 });
  },
  uploadImage: function (t) {
    var e = this;
    wx.showLoading({ title: "正在上传", mask: !0 }),
      wx.uploadFile({
        url: a.globalData.requestUrl + "&map=applet_img_upload",
        filePath: t,
        name: "image",
        success: function (t) {
          var o = JSON.parse(t.data);
          e.setData({ avatarUrl: a.globalData.domin + o.data.path }),
            wx.hideLoading();
        },
        fail: function (a) {
          console.log(a);
        },
        complete: function (a) {
          console.log(a);
        },
      });
  },
});
