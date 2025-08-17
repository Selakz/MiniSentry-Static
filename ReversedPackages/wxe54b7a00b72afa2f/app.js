var a = require("@babel/runtime/helpers/objectSpread2"),
  e = require("@babel/runtime/helpers/createForOfIteratorHelper"),
  t = require("utils/request_c"),
  o = require("utils/wx"),
  l = require("./utils/constant.js"),
  s = (require("./utils/san.js"), wx.getBackgroundAudioManager()),
  n = wx.navigateTo;
Object.defineProperty(wx, "navigateTo", {
  configurable: !0,
  enumerable: !0,
  writable: !0,
}),
  (wx.navigateTo = function (a) {
    console.log(a),
      setTimeout(function () {
        n(a);
      }, 100);
  }),
  App({
    data: {},
    onLaunch: function (a) {
      var e = this;
      if (
        (this.mountApi(),
        this.wxjs(),
        wx.getSystemInfo({
          success: function (a) {
            console.log("工具信息", a);
          },
        }),
        "1154" == a.scene)
      ) {
        console.log("朋友圈接收参数", a);
        var t = a.query.appid,
          o = a.query.suid;
        return (
          (e.globalData.friendScene = a.scene),
          (l.rqcfg.rqurl =
            l.rqcfg.rqurl + "suid=" + o + "&appid=" + t + "&ignoreAuth=1"),
          (e.globalData.requestUrl = l.rqcfg.rqurl),
          (e.globalData.liverqurl =
            l.rqcfg.liverqurl + "suid=" + o + "&appid=" + t + "&ignoreAuth=1"),
          (e.globalData.suid = o),
          (e.globalData.appid = t),
          console.log("直播请求链接", e.globalData.liverqurl),
          (e.globalData.userInfo = {}),
          (e.globalData.plumSession = "123456"),
          void (
            e.plumSessionCallback &&
            e.plumSessionCallback(e.globalData.plumSession)
          )
        );
      }
      if (l.rqcfg.suid)
        (e.globalData.requestUrl = l.rqcfg.rqurl + "suid=" + l.rqcfg.suid),
          (l.rqcfg.rqurl =
            l.rqcfg.rqurl + "suid=" + l.rqcfg.suid + "&appid=" + l.rqcfg.appid),
          (e.globalData.suid = l.rqcfg.suid),
          (e.globalData.appid = l.rqcfg.appid),
          (e.globalData.version = l.rqcfg.version),
          (e.globalData.liverqurl = l.rqcfg.liverqurl + "suid=" + l.rqcfg.suid),
          (l.rqcfg.liverqurl =
            l.rqcfg.liverqurl +
            "suid=" +
            l.rqcfg.suid +
            "&appid=" +
            l.rqcfg.appid),
          e.wechatSq();
      else {
        var s = wx.getExtConfigSync ? wx.getExtConfigSync() : {};
        if (s) {
          console.log(s);
          var n = s.suid,
            i = s.version,
            r = s.base,
            c = s.appid ? s.appid : "";
          (e.globalData.menuTitle = s.menu),
            (l.rqcfg.rqurl = l.rqcfg.rqurl + "suid=" + n + "&appid=" + c),
            (e.globalData.requestUrl = l.rqcfg.rqurl),
            (l.rqcfg.liverqurl =
              l.rqcfg.liverqurl + "suid=" + n + "&appid=" + c),
            (e.globalData.liverqurl = l.rqcfg.liverqurl),
            (e.globalData.suid = n),
            (e.globalData.appid = c),
            (e.globalData.version = i),
            (e.globalData.base = r),
            (e.globalData.navBgcolor = s.navigationBarBackgroundColor),
            (e.globalData.navTextStyle = s.navigationBarTextStyle),
            (e.globalData.indexUrl = s.indexUrl),
            e.wechatSq();
        }
      }
      wx.onAppHide(function () {
        e.toSaveSubId();
      });
    },
    wxjs: function () {
      (wx.$get = t.get),
        (wx.$showToast = o.showToast),
        (wx.$showModal = o.showModal);
    },
    onShow: function (a) {
      if (a.query.scene) {
        var e = decodeURIComponent(a.query.scene).split("&");
        console.log(e);
        for (var t = 0; t < e.length; t++) {
          var o = e[t].split("="),
            l = o[0];
          a.query[l] = o[1];
        }
      }
      if (
        (a &&
          a.query.mid &&
          (this.globalData.scene = decodeURIComponent(a.query.mid)),
        !a ||
          ("1007" != a.scene && "1008" != a.scene) ||
          (console.log("分享页接受参数", a),
          wx.setStorageSync("query", a.query),
          wx.setStorageSync("path", a.path),
          console.log("我要刷新喽111111111111"),
          this.isLogin()),
        a && a.path)
      ) {
        var s = "?",
          n = "";
        for (var i in a.query) s += i + "=" + a.query[i] + "&";
        (n = "/" + (n = a.path + s).substr(0, n.length - 1)),
          console.log(n),
          (this.globalData.loginPathInit = n),
          (n = encodeURIComponent(n)),
          (this.globalData.loginPath = n);
      }
      this.globalData.plumSession
        ? (1 != this.globalData.nologin && "1154" != a.scene && this.isLogin(),
          this.globalData.scene &&
            this.requestdistributionInfo(this.globalData.scene))
        : (this.globalData.scene &&
            this.globalData.requestQueue.push({
              page: this,
              fname: "requestdistributionInfo",
            }),
          "pages/singlePage/singlePage" != a.path &&
            1 != this.globalData.nologin &&
            this.globalData.requestQueue.push({
              page: this,
              fname: "isLogin",
            }));
    },
    mountApi: function () {
      (wx.$showModal = o.showModal),
        (wx.$showToast = o.showToast),
        (wx.$get = t.get),
        (wx.$post = t.post);
    },
    requestdistributionInfo: function (a) {
      console.log("成为分销商"), console.log(a);
      var e = { map: "applet_three_set_level_new" };
      (e.mid = a || this.globalData.scene),
        console.log(e),
        wx.showLoading({ title: "加载中" }),
        wx.request({
          url: this.globalData.requestUrl,
          data: e,
          success: function (a) {
            console.log(a.data), a.data.ec;
          },
          complete: function () {
            wx.hideLoading(), wx.stopPullDownRefresh();
          },
        });
    },
    globalData: {
      sessionFailNum: 0,
      userInfo: null,
      plumSession: null,
      requestUrl: l.rqcfg.rqurl,
      domin: l.rqcfg.domin,
      kefuSetting: "",
      isRequestMark: !1,
      waterMarkData: "",
      isLogining: !1,
      requestQueue: [],
      requestTmplIds: {},
      saveTmplNum: 0,
      saveTmplArr: {},
    },
    errorTip: function (a, e, t) {
      a.setData({ errorTip: { text: e, isShow: !0 } }),
        setTimeout(function () {
          a.setData({ errorTip: { text: "", isShow: !1 } });
        }, t);
    },
    wechatSq: function (a) {
      var t = this;
      a && a.page && this.globalData.requestQueue.push(a),
        this.globalData.isLogining ||
          ((this.globalData.isLogining = !0),
          wx.showLoading({ title: "加载中" }),
          t
            .getSaveSession()
            .then(function (a) {
              return t.getPlumsession(a.code, a.plumSession);
            })
            .then(
              function (a) {
                if (((t.globalData.isLogining = !1), 200 == a.data.ec)) {
                  console.log("获取用户信息成功");
                  var o = a.data.data;
                  (t.globalData.requestUrl =
                    l.rqcfg.rqurl +
                    "&plum_session_applet=" +
                    o.plum_session_applet),
                    (t.globalData.commonUrl =
                      l.rqcfg.rqurl +
                      "&plum_session_applet=" +
                      o.plum_session_applet),
                    (t.globalData.liverqurl =
                      l.rqcfg.liverqurl +
                      "&plum_session_applet=" +
                      o.plum_session_applet),
                    console.log(t.globalData.requestUrl),
                    (t.globalData.plumSession = o.plum_session_applet),
                    (t.globalData.slient = o.slient),
                    (t.globalData.showId = o.showId),
                    (t.globalData.iosShow = o.iosShow),
                    (t.globalData.isHasunionid = o.haveUnionid),
                    (t.globalData.haveVcmCard = o.haveVcmCard),
                    wx.setStorage({
                      data: o.plum_session_applet,
                      key: "plumSession",
                    });
                  (o.avatar = o.avatar
                    ? o.avatar
                    : "http://tiandiantong.oss-cn-beijing.aliyuncs.com/images/icon_photo.png"),
                    (o.nickname = o.nickname ? o.nickname : "用户昵称"),
                    (t.globalData.userInfo = o),
                    (t.globalData.userMobile = o.mobile),
                    t.plumSessionCallback &&
                      t.plumSessionCallback(o.plum_session_applet),
                    console.log(t.globalData.userInfo);
                  var s = t.globalData.requestQueue;
                  if (s.length > 0) {
                    console.log(s);
                    var n,
                      i = e(s);
                    try {
                      for (i.s(); !(n = i.n()).done; ) {
                        var r = n.value;
                        console.log(r), r.page[r.fname]();
                      }
                    } catch (a) {
                      i.e(a);
                    } finally {
                      i.f();
                    }
                    t.globalData.requestQueue = [];
                  }
                  t.getContactCfg(),
                    setTimeout(function () {
                      t.getTmplIds();
                    }, 1e3);
                } else if (
                  (console.log(a.data),
                  console.log("获取用户信息失败"),
                  wx.removeStorageSync("plumSession"),
                  t.globalData.sessionFailNum < 3)
                ) {
                  var c = getCurrentPages()[getCurrentPages().length - 1];
                  (t.globalData.sessionFailNum =
                    t.globalData.sessionFailNum + 1),
                    console.log(
                      "获取用户信息失败次数",
                      t.globalData.sessionFailNum
                    ),
                    t.wechatSq(c);
                } else {
                  getCurrentPages()[getCurrentPages().length - 1].setData({
                    loginFail: !0,
                  });
                }
              },
              function (a) {
                (t.globalData.isLogining = !1),
                  getCurrentPages()[getCurrentPages().length - 1].setData({
                    loginFail: !0,
                  }),
                  console.log(a);
              }
            ));
    },
    getSaveSession: function () {
      var a = wx.getStorageSync("plumSession");
      return a ? Promise.resolve({ plumSession: a }) : this.getLogincode();
    },
    getLogincode: function () {
      return new Promise(function (a, e) {
        wx.login({
          success: function (t) {
            t.code;
            t.code
              ? a(t)
              : (e(t),
                wx.showToast({
                  title: "获取用户登录态失败！" + t.errMsg,
                  icon: "none",
                  duration: 2e3,
                }));
          },
          fail: function (a) {
            e(a),
              wx.showToast({
                title: "用户code获取失败！" + a.errMsg,
                icon: "none",
                duration: 2e3,
              });
          },
        });
      });
    },
    isLogin: function () {
      var a = this;
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_start_page" },
        success: function (e) {
          console.log("登录验证跳转参数判断", e.data.data);
          var t = e.data.data;
          if (
            (t && t.applyOpen && 1 == t.applyOpen && 2 != t.applyStatus) ||
            (1 == t.authMobile && !a.globalData.userMobile) ||
            (1 == t.authNickname && 1 == a.globalData.slient)
          )
            wx.reLaunch({
              url: "/subpages0/login/login?url=" + a.globalData.loginPath,
            });
          else {
            if (
              1 == t.applyOpenForm &&
              2 != t.applyStatus &&
              1 != t.applyStatus
            )
              return (
                console.log("我现在执行在这儿"),
                void wx.reLaunch({
                  url:
                    "/pages/generalForm/generalForm?applyOpen=" + t.applyOpen,
                })
              );
            a.globalData.nologin = 1;
          }
        },
        fail: function (e) {
          console.log("登录验证接口失败", e.data),
            wx.reLaunch({
              url: "/subpages0/login/login?url=" + a.globalData.loginPath,
            });
        },
      });
    },
    getPlumsession: function (a, e) {
      var t = { map: "applet_member_info", slient: 1 };
      return (
        a && (t.code = a),
        e && (t.plum_session_applet = e),
        console.log(t),
        new Promise(function (a, e) {
          wx.request({
            url: l.rqcfg.rqurl,
            data: t,
            success: function (e) {
              a(e);
            },
            fail: function (a) {
              e(a);
            },
            complete: function () {
              console.log("执行完成"), wx.hideLoading();
            },
          });
        })
      );
    },
    getuserInfo: function (a, e, t, o) {
      var l =
          arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : {},
        s = this,
        n = s.globalData.userInfo,
        i = e,
        r = 2 == i.gender ? "女" : "男";
      s.getLogincode().then(function (e) {
        if (e.code) {
          var c = {
            map: "applet_update_member_info",
            avatar: i.avatarUrl,
            nickname: i.nickName,
            sex: r,
            city: i.city,
            province: i.province,
          };
          if ((console.log(c), a.data.isupdateLoading)) return;
          a.setData({ isupdateLoading: !0 }),
            wx.showLoading({ title: "加载中" }),
            wx.request({
              url: s.globalData.requestUrl,
              data: c,
              success: function (e) {
                console.log(e.data),
                  200 == e.data.ec
                    ? ((s.globalData.slient = "0"),
                      (n.avatar = i.avatarUrl),
                      (n.nickname = i.nickName),
                      (n.sex = r),
                      (s.globalData.userInfo = n),
                      a.setData({
                        userInfo: n,
                        slient: s.globalData.slient,
                        isupdateLoading: !1,
                      }),
                      o &&
                        "function" == typeof a[o] &&
                        (console.log("授权后回调函数", o), a[o](l)),
                      console.log(a.data.slient),
                      t
                        ? "tomyGreet" == t
                          ? a[t]()
                          : wx.showToast({
                              title: "同步成功",
                              icon: "success",
                              duration: 2e3,
                            })
                        : wx.hideLoading())
                    : s.errorTip(s, e.data.em, 2e3);
              },
              fail: function () {
                wx.hideLoading();
              },
            });
        }
      });
    },
    onHide: function () {},
    splitPublicPrice: function (a, e) {
      for (var t = 0; t < a.length; t++) {
        var o;
        (o =
          a[t][e] || 0 == a[t][e]
            ? 1 == a[t].newMember
              ? a[t].newMemberPrice.toString().split(".")
              : a[t][e].toString().split(".")
            : a[t].gprice
            ? a[t].gprice.toString().split(".")
            : a[t].minPrice
            ? a[t].minPrice.toString().split(".")
            : a[t].limitPrice
            ? a[t].limitPrice.toString().split(".")
            : []).length > 0 &&
          ((a[t].priceInt = o[0] ? o[0] : ""),
          (a[t].priceFloat = o[1] ? o[1] : "0"));
      }
      return a;
    },
    makeCallphone: function (a) {
      console.log(a),
        wx.showModal({
          title: "",
          content: a,
          confirmText: "拨打",
          confirmColor: "#48C23D",
          success: function (e) {
            e.confirm &&
              wx.makePhoneCall({
                phoneNumber: a,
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
    setVersion: function (a) {
      a.setData({
        curVersion: this.globalData.version,
        watermark: this.globalData.watermark,
        supportOpen: this.globalData.supportOpen,
        openWatermark: this.globalData.openWatermark,
        watermarkLogo: this.globalData.watermarkLogo
          ? this.globalData.watermarkLogo
          : "",
      });
    },
    openSetting: function (a) {
      wx.openSetting
        ? wx.openSetting({
            success: function (e) {
              (e.authSetting = {
                "scope.userInfo": !0,
                "scope.userLocation": !0,
                "scope.address": !0,
              }),
                a || wx.reLaunch({ url: "/pages/singlePage/singlePage" });
            },
          })
        : wx.showModal({
            title: "授权提示",
            content:
              "小程序需要您的微信授权才能使用哦~ 错过授权页面的处理方法：1、请10分钟后再次点击授权。 2、删除小程序->重新搜索进入->点击授权按钮。",
          });
    },
    setNavtitle: function (a) {
      var e = getCurrentPages()[getCurrentPages().length - 1].__route__,
        t = this.globalData.menuTitle,
        o = a;
      (o = t && t[e] ? t[e] : a),
        console.log(o),
        wx.setNavigationBarTitle({ title: o });
    },
    setWebviewLink: function (a, e) {
      var t = getCurrentPages()[getCurrentPages().length - 1].__route__,
        o = this.globalData.webviewLink,
        l = e;
      (l = o && o[t] ? o[t] : e),
        console.log(l),
        l ||
          wx.showModal({
            title: "提示",
            content: "后台暂未配置页面链接",
            showCancel: !1,
          }),
        a.setData({ linksrc: l });
    },
    chooseImageTap: function (a, e, t) {
      var o = this;
      wx.showActionSheet({
        itemList: ["拍摄", "从手机相册选择"],
        itemColor: "#333",
        success: function (l) {
          l.cancel ||
            (0 == l.tapIndex
              ? o.chooseWxImage("camera", a, e, t)
              : 1 == l.tapIndex && o.chooseWxImage("album", a, e, t));
        },
      });
    },
    chooseWxImage: function (a, e, t, o) {
      wx.chooseImage({
        count: t,
        sizeType: ["compressed"],
        sourceType: [a],
        success: function (a) {
          a.tempFilePaths[0];
          var t = a.tempFilePaths;
          e.setData({ temPaths: t }), e.uploadImage(o);
        },
      });
    },
    splitArrData: function (a, e) {
      var t = 0,
        o = Math.ceil(a.length / e),
        l = [];
      for (t = 0; t < o; t++) {
        var s;
        (s = a.slice(t * e, t * e + e)), console.log(o), l.push(s);
      }
      return console.log(l), l;
    },
    toggleInfoPlay: function (a) {
      var e = a.data.isPlay;
      console.log("切换资讯背景音乐"),
        console.log(e),
        e
          ? (s.pause(), (e = !1), (this.globalData.musicPlay = !1))
          : ("new" == this.globalData.isPlaynew
              ? (console.log("新音乐播放"),
                s.stop(),
                (s.src = this.globalData.musicUrl),
                (s.coverImgUrl = this.globalData.playMusicCover),
                (s.title = this.globalData.musicName),
                (this.globalData.curInfoMusicid = this.globalData.playMusicid),
                this.musicProgress(s, a),
                (this.globalData.isPlaynew = ""))
              : (s.play(), this.musicProgress(s, a)),
            (e = !0),
            (this.globalData.musicPlay = !0)),
        a.setData({ isPlay: e }),
        (this.globalData.isPlay = e),
        a.musicOpera();
    },
    musicProgress: function (a, e) {
      var t = this;
      a.onTimeUpdate(function () {
        var o = Math.ceil(a.currentTime),
          l = Math.ceil(a.duration),
          s = t.formatPlayTime(o),
          n = t.formatPlayTime(l);
        e.setData({
          curTimeStep: o,
          curPlaytime: s,
          sumPlayTime: l,
          durationTime: n,
          playProgressDis: !1,
        }),
          (t.globalData.isReplay = "");
      }),
        a.onError(function () {
          console.log("播放错误"),
            e.setData({ isPlay: !1 }),
            (app.globalData.isPlay = !1),
            (app.globalData.curInfoMusicid = "");
        }),
        a.onEnded(function () {
          console.log("播放自然结束");
          var o = Math.ceil(a.duration),
            l = t.formatPlayTime(o);
          e.setData({
            curTimeStep: 0,
            isPlay: !1,
            curPlaytime: "0:00",
            sumPlayTime: 100,
            durationTime: l,
            playProgressDis: !0,
          }),
            console.log(e.data),
            (t.globalData.isPlay = !1),
            (t.globalData.isReplay = "reply"),
            (t.globalData.isPlaynew = "new");
        });
    },
    formatPlayTime: function (a) {
      var e = parseInt(a / 60),
        t = parseInt(a % 60);
      return e + ":" + (t = t < 10 ? "0" + t : t);
    },
    getCurAddress: function (a, e, t) {
      var o = this;
      wx.request({
        url: o.globalData.requestUrl,
        data: { map: "applet_get_address", lat: a, lng: e },
        success: function (a) {
          200 == a.data.ec
            ? (console.log(a), t.setData({ curLocation: a.data.data.address }))
            : app.errorTip(o, a.data.em, 2e3);
        },
        fail: function (a) {
          console.log(a);
        },
      });
    },
    setNavColor: function (a) {
      var e = "#5dbafb";
      this.globalData.navBgcolor &&
        "white" == this.globalData.navTextStyle &&
        (e = this.globalData.navBgcolor),
        a.setData({ navColor: e }),
        console.log("导航颜色" + a.data.navColor);
    },
    setPhoneopen: function (a) {
      a.setData({
        phoneOpen: this.globalData.phoneOpen ? this.globalData.phoneOpen : 0,
      }),
        console.log("是否显示拨打电话" + a.data.phoneOpen);
    },
    requestAd: function (a) {
      var e = a;
      wx.request({
        url: this.globalData.requestUrl,
        data: { map: "applet_city_advertisement_cfg" },
        success: function (a) {
          if ((console.log(a.data), 200 == a.data.ec)) {
            var t = Math.round(9 * Math.random() + 1) - 1;
            e.setData({ adInfo: a.data.data, randomIndex: t });
          } else console.log(a.data);
        },
        complete: function () {},
      });
    },
    requestShareinfo: function (a) {
      var e = this,
        t = a,
        o = t.data.goodType,
        l = {
          map: "applet_goods_details_poster",
          gid:
            "group" == o
              ? t.data.goodDetail.gbid
              : "news" == o
              ? t.data.id
              : t.data.goodDetail.id,
          type: o,
        };
      console.log(l),
        wx.showLoading({ title: "加载中" }),
        wx.request({
          url: e.globalData.requestUrl,
          data: l,
          success: function (a) {
            if (200 == a.data.ec) {
              console.log(a.data.data);
              var l = a.data.data;
              t.setData({
                shareInfo: l,
                shareImg: l.cover,
                shareDesc: l.shareDesc,
              }),
                (l.type = o),
                console.log(l),
                e.downImage(l, t);
            } else e.errorTip(t, a.data.em, 2e3);
          },
          complete: function () {},
        });
    },
    downImage: function (a, e) {
      var t = e,
        o = this;
      wx.downloadFile({
        url: a.cover,
        success: function (e) {
          200 == e.statusCode
            ? (console.log(e),
              (a.cover = e.tempFilePath),
              wx.downloadFile({
                url: a.qrcode,
                success: function (e) {
                  200 == e.statusCode
                    ? (console.log(e.tempFilePath),
                      (a.qrcode = e.tempFilePath),
                      wx.downloadFile({
                        url: a.shopLogo,
                        success: function (e) {
                          console.log(e),
                            200 == e.statusCode
                              ? (console.log(e.tempFilePath),
                                (a.shopLogo = e.tempFilePath),
                                (a.price = "￥" + a.price + " 扫码购买"),
                                t.setData({ shareInfo: a }),
                                o.createCanvas(t))
                              : (console.log("Logo不存在"),
                                t.setData({
                                  isDrawfinish: !1,
                                  tips: "Logo不存在",
                                }),
                                wx.hideLoading());
                        },
                        fail: function () {
                          console.log("第三张图片下载失败"),
                            t.setData({
                              isDrawfinish: !1,
                              tips: "logo下载失败",
                            }),
                            wx.hideLoading();
                        },
                      }))
                    : (console.log("小程序码不存在"),
                      t.setData({ isDrawfinish: !1, tips: "小程序码不存在" }),
                      wx.hideLoading());
                },
                fail: function () {
                  console.log("第二张图片下载失败"),
                    t.setData({ isDrawfinish: !1, tips: "小程序码下载失败" }),
                    wx.hideLoading();
                },
              }))
            : (console.log("封面不存在"),
              t.setData({ isDrawfinish: !1, tips: "封面不存在" }),
              wx.hideLoading());
        },
        fail: function () {
          console.log("第一张图片下载失败"),
            t.setData({ isDrawfinish: !1, tips: "封面下载失败" }),
            wx.hideLoading();
        },
      });
    },
    createCanvas: function (a) {
      var e = a,
        t = e.data.shareInfo;
      console.log(t);
      var o = wx.createCanvasContext("myCanvas"),
        l = e.data.winW,
        s = t.shareDesc,
        n = [],
        i = Math.floor((0.9 * l * 0.8 - 30) / 15);
      console.log(l), console.log((0.9 * l * 0.8 - 30) / 15), console.log(i);
      for (
        var r = Math.ceil(s.length / i) <= 2 ? Math.ceil(s.length / i) : 2,
          c = 0;
        c < r;
        c++
      ) {
        var g = n.length,
          u = s.substring(g * i, g * i + i);
        n.push(u);
      }
      t.shareDesc = n;
      var p,
        d = 0.9 * l * 0.8;
      (p =
        "news" == t.type
          ? (14 * (d - 30)) / 25 + 30 + 15 * n.length * 1.3 + 0.34 * d + 54
          : 0.9 * l * 0.8 + 15 * n.length * 1.3 + 0.34 * d + 54),
        e.setData({ canvasW: d, canvasH: p }),
        o.rect(0, 0, d, p),
        o.setFillStyle("#ffffff"),
        o.fill();
      var h,
        f = d - 30,
        m = d - 30;
      "news" == t.type && (m = (14 * f) / 25),
        o.drawImage(t.cover, 15, 15, f, m),
        o.setFontSize(15);
      for (c = 0; c < n.length; c++) {
        var b = m + 30 + 15 * c * 1.2 + 10;
        o.setFillStyle("#333333"), o.fillText(n[c], 15, b);
      }
      (h =
        "news" == t.type
          ? m + 30 + 15 * n.length * 1.3
          : m + 30 + 15 * n.length * 1.3 + 14),
        o.setFillStyle("#ff2020"),
        o.setFontSize(15),
        "news" != t.type && o.fillText(t.price, 15, h);
      var w = h + 16;
      o.moveTo(20, w),
        o.lineTo(d - 30, w),
        o.setStrokeStyle("#eeeeee"),
        o.stroke(),
        o.drawImage(t.qrcode, 15, w + 10, 0.34 * d, 0.36 * d),
        o.setFontSize(12),
        o.setFillStyle("#999999"),
        o.fillText(
          "长按识别小程序码访问",
          0.36 * d + 23,
          w + 0.36 * d * 0.34 + 10
        ),
        o.drawImage(
          t.shopLogo,
          0.36 * d + 25,
          w + 0.36 * d * 0.32 + 22,
          0.1 * d,
          0.1 * d
        ),
        o.fillText(
          t.shopName,
          0.36 * d + 30 + 0.1 * d,
          w + 0.36 * d * 0.32 + 22 + 0.06 * d
        ),
        o.draw(),
        wx.hideLoading(),
        e.setData({ isDrawfinish: !0 });
    },
    saveImage: function (a) {
      var e = this,
        t = a,
        o = t.data.canvasW,
        l = t.data.canvasH;
      wx.canvasToTempFilePath({
        x: 0,
        y: 0,
        width: o,
        height: l,
        destWidth: 2 * o,
        destHeight: 2 * l,
        canvasId: "myCanvas",
        fileType: "jpg",
        success: function (a) {
          console.log(a.tempFilePath);
          var o = a.tempFilePath;
          wx.showLoading({ title: "正在保存", mask: !0, time: 1e5 }),
            wx.saveImageToPhotosAlbum({
              filePath: o,
              success: function (a) {
                console.log(a), e.errorTip(t, "图片保存成功", 2e3);
              },
              fail: function (a) {
                e.errorTip(t, "图片保存失败", 2e3);
              },
              complete: function () {
                wx.hideLoading();
              },
            });
        },
      });
    },
    getContactCfg: function () {
      var a = this;
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_kefu_cfg" },
        success: function (e) {
          console.log(e.data),
            200 == e.data.ec &&
              (console.log("获取客服配置信息", e.data.data),
              wx.setStorage({
                key: "contactCfg",
                data: e.data.data,
                success: function (e) {
                  if (
                    (console.log("存储成功"),
                    a.globalData.againRequestContact && getCurrentPages())
                  ) {
                    var t = getCurrentPages()[getCurrentPages().length - 1];
                    a.contactData(t), (a.globalData.againRequestContact = !1);
                  }
                },
                fail: function () {
                  console.log("存储失败");
                },
              }));
        },
        complete: function () {},
      });
    },
    contactData: function (a) {
      var e = wx.getStorageSync("contactCfg");
      e
        ? (console.log("获取到客服缓存配置", e),
          (this.globalData.contactPhone = e.mobile),
          (this.globalData.customerService = e.customerService),
          (this.globalData.customerMobile = e.customerMobile),
          a.setData({
            kefuSetting: e,
            contactPhone: e.mobile,
            customerMobile: e.customerMobile,
            customerService: e.customerService,
          }))
        : (console.log("重新获取客服缓存配置"),
          (this.globalData.againRequestContact = !0),
          this.getContactCfg());
    },
    contactRecord: function (a) {
      if (
        (wx.request({
          url: this.globalData.requestUrl,
          data: { map: "applet_kefu_click" },
          success: function (a) {
            console.log(a.data), 200 == a.data.ec && console.log(a.data.data);
          },
          complete: function () {
            wx.stopPullDownRefresh();
          },
        }),
        console.log(a),
        a.detail.path)
      ) {
        var e = a.detail.path + "?";
        for (var t in a.detail.query) e += t + "=" + a.detail.query[t] + "&";
        console.log(e), wx.navigateTo({ url: e });
      }
    },
    getPhone: function (a, e) {
      var t = this;
      wx.login({
        success: function (o) {
          if (o.code) {
            var l = {
              map: "applet_bind_member_mobile",
              code: o.code,
              encryptedData: a.detail.encryptedData,
              iv: a.detail.iv,
            };
            l.encryptedData && l.iv && t.requestMobile(e, l);
          } else console.log("获取用户登录态失败！" + o.errMsg);
        },
      });
    },
    requestMobile: function (a, e) {
      console.log(e);
      var t = this;
      wx.showToast({
        title: "加载中",
        icon: "loading",
        mask: !0,
        duration: 1e4,
      }),
        console.log(t.globalData.requestUrl),
        console.log(e),
        wx.request({
          url: t.globalData.requestUrl,
          data: e,
          success: function (e) {
            console.log(e.data),
              200 == e.data.ec
                ? (console.log(e.data.data),
                  (t.globalData.contactPhone = e.data.data),
                  a.setData({ contactPhone: e.data.data }))
                : t.errorTip(a, e.data.em, 2e3);
          },
          complete: function () {
            wx.hideToast(), wx.stopPullDownRefresh();
          },
        });
    },
    getPoint: function (a) {
      var e = this;
      setTimeout(function () {
        wx.request({
          url: e.globalData.requestUrl,
          data: { map: "applet_share_get_point" },
          success: function (a) {
            console.log(a.data),
              200 == a.data.ec
                ? a.data.data.msg &&
                  (console.log(a.data.data.msg),
                  wx.showModal({
                    title: "",
                    content: a.data.data.msg,
                    showCancel: !1,
                  }))
                : a.data.em &&
                  wx.showModal({
                    title: "",
                    content: a.data.em,
                    showCancel: !1,
                  });
          },
          complete: function () {},
        });
      }, 3e3);
    },
    backHome: function () {
      var a = this,
        e = getCurrentPages();
      e.length <= 1
        ? wx.reLaunch({ url: "/pages/singlePage/singlePage" })
        : a.globalData.homePath
        ? a.getHomepath(e)
        : wx.request({
            url: a.globalData.requestUrl,
            data: { map: "applet_index_page", appletType: 1 },
            success: function (t) {
              var o = t.data.data.path;
              console.log(o), (a.globalData.homePath = o), a.getHomepath(e);
            },
          });
    },
    getHomepath: function (a) {
      for (var e = !1, t = this.globalData.homePath, o = 0; o < a.length; o++)
        a[o] && a[o].__route__ == t && (e = !0);
      console.log(e),
        e ? wx.navigateBack({ delta: 10 }) : wx.switchTab({ url: "/" + t });
    },
    getTmplIds: function () {
      var a = this;
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_subscribe_get_ids_all" },
        success: function (e) {
          200 == e.data.ec
            ? (console.log("订阅消息", e.data.data),
              (a.globalData.requestTmplIds = e.data.data))
            : console.log(e);
        },
        complete: function () {
          wx.hideLoading();
        },
      });
    },
    getSubId: function (a, e, t, o) {
      var l = this;
      console.log(e);
      var s = Object.keys(l.globalData.requestTmplIds);
      if (
        (console.log(s.length), l.globalData.requestTmplIds && s.length > 0)
      ) {
        var n = l.globalData.requestTmplIds;
        console.log(n, "7777777777");
        var i;
        (i = n[e]),
          wx.canIUse("requestSubscribeMessage")
            ? wx.requestSubscribeMessage({
                tmplIds: i,
                success: function (a) {
                  console.log("调起成功", a);
                  var e = [];
                  for (var t in a)
                    console.log(t, a[t]),
                      console.log(a[t]),
                      "accept" == a[t] && e.push(t);
                  e.length > 0 && l.saveSubId(e);
                },
                fail: function (a) {
                  console.log("调起失败", a);
                },
                complete: function () {
                  a[t](o);
                },
              })
            : a[t](o);
      } else a[t](o);
    },
    saveSubId: function (a) {
      var e = this.globalData.saveTmplNum;
      this.globalData.saveTmplArr;
      if ((console.log(e), e > 10)) this.toSaveSubId();
      else {
        (e += 1), (this.globalData.saveTmplNum = e);
        var t = this.globalData.saveTmplArr;
        console.log(t);
        for (var o = 0; o < a.length; o++) {
          var l = -1;
          for (var s in t) s == a[o] && (l = a[o]);
          -1 != l ? (t[l] += 1) : (t[a[o]] = 1);
        }
        console.log(t), (this.globalData.saveTmplArr = t);
      }
    },
    toSaveSubId: function () {
      var a = this,
        e = a.globalData.saveTmplArr;
      Object.keys(e).length > 0 &&
        (console.log("执行保存订阅id"),
        wx.request({
          url: a.globalData.requestUrl,
          data: {
            map: "applet_subscribe_save_auth",
            tplIds: JSON.stringify(e),
          },
          success: function (e) {
            console.log(e.data),
              200 == e.data.ec
                ? (console.log("保存订阅消息成功"),
                  (a.globalData.saveTmplNum = 0),
                  (a.globalData.saveTmplArr = {}))
                : console.log("保存订阅消息失败1");
          },
          fail: function (a) {
            console.log("保存订阅消息失败2");
          },
          complete: function () {},
        }));
    },
    updateLiveStatus: function (a, e) {
      wx.request({
        url: this.globalData.liverqurl,
        data: { map: "applet_appletlive_update_status", room_id: a, status: e },
        success: function (a) {
          console.log(a.data),
            200 == a.data.ec
              ? console.log("更新直播状态成功")
              : console.log("更新直播状态失败");
        },
        fail: function (a) {},
        complete: function () {},
      });
    },
    calNavBarHeight: function (a) {
      var e,
        t = wx.getSystemInfoSync();
      console.log(t);
      try {
        if (
          null ===
          (e = wx.getMenuButtonBoundingClientRect
            ? wx.getMenuButtonBoundingClientRect()
            : null)
        )
          throw "getMenuButtonBoundingClientRect error";
      } catch (a) {
        var o = "",
          l = 96;
        "android" === t.platform
          ? ((o = 8), (l = 96))
          : "devtools" === t.platform
          ? (o = "ios" === t.platform ? 5.5 : 7.5)
          : ((o = 4), (l = 88)),
          t.statusBarHeight ||
            (t.statusBarHeight = t.screenHeight - t.windowHeight - 20),
          (e = {
            bottom: t.statusBarHeight + o + 32,
            height: 32,
            left: t.windowWidth - l - 10,
            right: t.windowWidth - 10,
            top: t.statusBarHeight + o,
            width: l,
          }),
          console.log("error", a),
          console.log("rect", e);
      }
      var s = 2 * (e.top - t.statusBarHeight) + e.height,
        n = t.statusBarHeight,
        i = (s - 30) / 2 + n;
      a.setData({ navBarHeight: s, barPaddingTop: n, iconTop: i }),
        console.log(s);
    },
    commonRequestPayment: function (e) {
      return new Promise(function (t, o) {
        wx.requestPayment(
          a(
            a({}, e),
            {},
            {
              success: function (a) {
                t(a);
              },
              fail: function (a) {
                o(a), console.log(a);
              },
            }
          )
        );
      });
    },
  });
