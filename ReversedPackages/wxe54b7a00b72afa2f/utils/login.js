var e = (0, require("../@babel/runtime/helpers/interopRequireDefault").default)(
    require("./constant")
  ),
  n = [],
  o = !1,
  t = 0;
function s() {
  for (; n.length > 0; ) n.shift().reject();
  wx.reLaunch({ url: "/subpages/loginFail/loginFail" });
}
function a() {
  return new Promise(function (e, n) {
    wx.login({
      success: function (o) {
        console.log("登录code-----", o.code), o.code ? e(o) : n(o);
      },
      fail: function (e) {
        n(e);
      },
    });
  });
}
module.exports = {
  getCode: a,
  wxLogin: function i() {
    return new Promise(function (c, r) {
      n.push({ resolve: c, reject: r }),
        o ||
          (t > 2
            ? s()
            : ((o = !0),
              a()
                .then(function (n) {
                  return (
                    (o = n.code),
                    new Promise(function (n, t) {
                      wx.request({
                        url: e.default.requestUrl,
                        data: { map: "applet_member_info", code: o },
                        success: function (e) {
                          200 == e.data.ec
                            ? (console.log("获取session成功", e.data.data),
                              wx.setStorageSync(
                                "plumSession",
                                e.data.data.plum_session_applet
                              ),
                              n(e.data))
                            : (console.log("获取session失败", e.data.data),
                              wx.removeStorageSync("plumSession"),
                              t(e.data));
                        },
                        fail: function (e) {
                          t(e);
                        },
                      });
                    })
                  );
                  var o;
                })
                .then(function (e) {
                  for (console.log("请求队列", n), o = !1; n.length > 0; )
                    n.shift().resolve(e);
                  t++;
                })
                .catch(function (e) {
                  console.log("登录失败"), (o = !1), t < 2 ? (i(), t++) : s();
                })));
    });
  },
};
