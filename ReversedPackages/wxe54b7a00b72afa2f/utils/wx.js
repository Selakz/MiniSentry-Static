Object.defineProperty(exports, "__esModule", { value: !0 }),
  (exports.requestPayment = function (t) {
    return new Promise(function (n, e) {
      wx.requestPayment({
        appId: t.appId,
        timeStamp: t.timeStamp,
        nonceStr: t.nonceStr,
        package: t.package,
        signType: t.signType,
        paySign: t.paySign,
        success: function (t) {
          n(t);
        },
        fail: function (t) {
          e(t);
        },
      });
    });
  }),
  (exports.showModal = n),
  (exports.showToast = function () {
    var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "",
      n =
        arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "none",
      e = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 2e3;
    wx.showToast({ title: t, icon: n, mask: !0, duration: e });
  }),
  (exports.wxChooseLocation = function () {
    return new Promise(function (t, n) {
      new Promise(function (t, n) {
        wx.chooseLocation({
          success: function (n) {
            var e = {
              name: n.name,
              address: n.address,
              lat: n.latitude,
              lng: n.longitude,
            };
            t(e);
          },
          fail: function (t) {
            (t.errMsg && "chooseLocation:fail cancel" == t.errMsg) || n(t);
          },
        });
      })
        .then(function (n) {
          t(n);
        })
        .catch(function (e) {
          o("chooseLocation")
            .then(function (t) {
              c("chooseLocation").catch(function (t) {});
            })
            .then(function (n) {
              t(n);
            })
            .catch(function (t) {
              n(t);
            });
        });
    });
  }),
  (exports.wxGetLocation = function () {
    return new Promise(function (t, n) {
      e()
        .then(function (n) {
          t(n);
        })
        .catch(function (i) {
          o("getLocation")
            .then(function (t) {
              return "applet" == t
                ? c("getLocation").then(function (t) {
                    return e();
                  })
                : e();
            })
            .then(function (n) {
              t(n);
            })
            .catch(function (t) {
              n(t);
            });
        });
    });
  });
var t = require("../@babel/runtime/helpers/objectSpread2");
function n() {
  var n = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {},
    e = {
      title: "提示",
      content: "",
      cancelText: "取消",
      confirmText: "确定",
      showCancel: !0,
    };
  return new Promise(function (o, c) {
    wx.showModal(
      t(
        t(t({}, e), n),
        {},
        {
          success: function (t) {
            t.confirm ? o(t) : c(t);
          },
          fail: function (t) {
            c(t);
          },
        }
      )
    );
  });
}
function e() {
  return new Promise(function (t, n) {
    wx.getLocation({
      success: function (n) {
        var e = { lat: n.latitude, lng: n.longitude };
        t(e);
      },
      fail: function (t) {
        n(t);
      },
    });
  });
}
function o(t) {
  var e = {
    userInfo: {
      type: "scope.userInfo",
      tip: "获取用户信息失败，请允许授权用户信息",
    },
    getLocation: {
      type: "scope.userLocation",
      tip: "获取位置信息失败，请允许授权地理位置",
    },
    chooseLocation: {
      type: "scope.userLocation",
      tip: "获取位置信息失败，请允许授权地理位置",
    },
    werun: {
      type: "scope.werun",
      tip: "获取微信运动步数失败，请允许授权微信运动步数",
    },
    record: { type: "scope.record", tip: "录音失败，请允许授权录音功能" },
    writePhotosAlbum: {
      type: "scope.writePhotosAlbum",
      tip: "保存到相册失败，请允许授权保存到相册",
    },
  }[t];
  return new Promise(function (o, c) {
    wx.getSetting({
      success: function (i) {
        i.authSetting[e.type]
          ? "getLocation" == t
            ? n({
                title: "",
                content:
                  "无法获取您的位置信息。请到手机系统的[设置]->[隐私]->[定位服务]中打开定位服务，并允许微信使用定位服务。",
              })
                .then(function (t) {
                  o("mobile");
                })
                .catch(function (t) {
                  c(t);
                })
            : c(err)
          : o("applet");
      },
      fail: function (t) {
        c(t);
      },
    });
  });
}
function c(t) {
  var e = {
    userInfo: {
      type: "scope.userInfo",
      tip: "获取用户信息失败，请允许授权用户信息",
    },
    getLocation: {
      type: "scope.userLocation",
      tip: "获取位置信息失败，请允许授权地理位置",
    },
    chooseLocation: {
      type: "scope.userLocation",
      tip: "获取位置信息失败，请允许授权地理位置",
    },
    werun: {
      type: "scope.werun",
      tip: "获取微信运动步数失败，请允许授权微信运动步数",
    },
    record: { type: "scope.record", tip: "录音失败，请允许授权录音功能" },
    writePhotosAlbum: {
      type: "scope.writePhotosAlbum",
      tip: "保存到相册失败，请允许授权保存到相册",
    },
  }[t];
  return new Promise(function (t, o) {
    n({ title: "", content: e.tip })
      .then(function (n) {
        wx.openSetting({
          success: function (n) {
            n.authSetting[e.type] ? t(n) : o(n);
          },
          fail: function (t) {
            o(t);
          },
        });
      })
      .catch(function (t) {
        o(t);
      });
  });
}
