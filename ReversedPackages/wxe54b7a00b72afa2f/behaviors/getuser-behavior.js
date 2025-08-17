var a = getApp();
module.exports = Behavior({
  data: {
    canUseGetProfile: !!wx.getUserProfile,
    defaultImg:
      "https://thirdwx.qlogo.cn/mmopen/vi_32/POgEwh4mIHO4nibH0KlMECNjjGxQUq24ZEaGT4poC6icRiccVGKSyXwibcPq4BWmiaIGuG1icwxaQX6grC9VemZoJ8rg/132",
  },
  methods: {
    getUserInfo: function (a) {
      var e = this;
      this.data.isupdateLoading ||
        ((this.data.isupdateLoading = !0),
        this.getProfile()
          .then(function (a) {
            return e.updateUserInfo(a);
          })
          .then(function (t) {
            e.setUserInfo(t, a);
          })
          .catch(function (a) {
            console.log(a), (e.data.isupdateLoading = !1);
          }));
    },
    oldGetUserInfo: function (a) {
      var e = this;
      this.updateUserInfo(a.detail).then(function (t) {
        e.setUserInfo(t, a);
      });
    },
    setUserInfo: function (e, t) {
      var n = a.globalData.userInfo,
        o = (t && t.currentTarget && t.currentTarget.dataset.callback) || "",
        i = !1;
      0 == this.data.slient && (i = !0),
        wx.hideLoading(),
        (a.globalData.slient = "0"),
        (n.avatar = e.avatarUrl),
        (n.nickname = e.nickName),
        (n.sex = 2 == e.gender ? "女" : "男"),
        (a.globalData.userInfo = n),
        this.setData({
          userInfo: n,
          slient: a.globalData.slient,
          isupdateLoading: !1,
        }),
        console.log("成功"),
        i &&
          wx.showToast({ title: "同步成功", icon: "success", duration: 2e3 }),
        console.log(o),
        o && this[o],
        this.data.canUseGetProfile &&
          this.setData({ Custom_avatar_nickname: 1 });
    },
    getProfile: function () {
      var a = this;
      return new Promise(function (e, t) {
        if (!a.data.canUseGetProfile)
          return (
            wx.showModal({
              title: "提示",
              content:
                "您的微信版本过低，请更新微信版本,或进入个人中心进行授权",
              showCancel: !1,
            }),
            void t()
          );
        wx.getUserProfile({
          desc: "便于使用程序功能",
          success: function (a) {
            console.log(a), e(a);
          },
          fail: function (a) {
            console.log(a), t(a);
          },
        });
      });
    },
    updateUserInfo: function (e) {
      var t = e.userInfo,
        n = wx.getStorageSync("noUpdate");
      t.avatarUrl == this.data.defaultImg && (t.avatarUrl = n.avatar),
        "微信用户" == t.nickName && (t.nickName = n.nickname);
      var o = wx.getStorageSync("Custom_avatar_nickname");
      o &&
        (o.avatar ? (t.avatarUrl = o.avatar) : t.avatarUrl,
        o.nickname ? (t.nickName = o.nickname) : t.nickName);
      var i = 2 == t.gender ? "女" : "男",
        s = {
          map: "applet_update_member_info",
          avatar: t.avatarUrl,
          nickname: t.nickName,
          sex: i,
          city: t.city,
          province: t.province,
        };
      return (
        console.log(s),
        wx.showLoading({ title: "加载中" }),
        new Promise(function (e, n) {
          wx.request({
            url: a.globalData.requestUrl,
            data: s,
            success: function (a) {
              console.log(a.data),
                200 == a.data.ec
                  ? (console.log("获取成功"), e(t))
                  : (console.log("获取失败"),
                    wx.hideLoading(),
                    wx.showToast({ title: a.data.em, icon: "none" }),
                    n());
            },
            fail: function (a) {
              wx.hideLoading(), n();
            },
          });
        })
      );
    },
  },
});
