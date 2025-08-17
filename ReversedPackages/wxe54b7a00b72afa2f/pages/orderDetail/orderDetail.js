var t = require("../../@babel/runtime/helpers/defineProperty"),
  e = getApp();
Page(
  t(
    {
      data: { showLoading: !0, noMoretip: !1, page: 0, codeShow: !1 },
      onLoad: function (t) {
        var e = t.tid;
        console.log(e), this.setData({ tid: e });
      },
      onShow: function () {
        e.setNavtitle("订单详情"), this.requestDetail();
      },
      requestDetail: function () {
        var t = this,
          a = t.data.tid;
        console.log("请求订单详情"),
          wx.showLoading({ title: "加载中", mask: !0, time: 1e5 }),
          wx.request({
            url: e.globalData.requestUrl,
            data: { map: "applet_reservation_order_detail", tid: a },
            success: function (a) {
              console.log(a.data),
                200 == a.data.ec
                  ? (t.setData({ detailInfo: a.data.data }),
                    console.log(t.data.detailInfo))
                  : (console.log(a.data), e.errorTip(t, a.data.em, 2e3));
            },
            complete: function () {
              wx.hideLoading();
            },
          });
      },
      toshopDetail: function (t) {
        var e = t.currentTarget.dataset.id;
        e && wx.redirectTo({ url: "/pages/shopDetail/shopDetail?id=" + e });
      },
      orderPay: function (t) {
        var a = this,
          o = { map: "applet_order_pay" };
        (o.tid = a.data.detailInfo.tid),
          wx.hideToast(),
          console.log(
            e.globalData.requestUrl + "&map=applet_order_pay&tid=" + o.tid
          ),
          wx.showToast({
            title: "加载中",
            icon: "loading",
            mask: !0,
            duration: 1e3,
          }),
          wx.request({
            url: e.globalData.requestUrl,
            data: o,
            success: function (t) {
              if (200 == t.data.ec) {
                console.log(t.data.data);
                var o = t.data.data;
                e.commonRequestPayment(o).then(
                  function (t) {
                    wx.showModal({
                      title: "提示",
                      content: "支付成功",
                      showCancel: !1,
                      success: function (t) {
                        t.confirm
                          ? (console.log("用户点击确定"),
                            wx.showLoading({ title: "加载中" }),
                            setTimeout(function () {
                              wx.hideLoading();
                              var t = a.data.detailInfo.tid;
                              "2" == a.data.detailInfo.tradeType
                                ? wx.redirectTo({
                                    url:
                                      "/subpages/groupResult/groupResult?tid=" +
                                      t,
                                  })
                                : a.requestDetail();
                            }, 1e3))
                          : t.cancel && console.log("用户点击取消");
                      },
                    });
                  },
                  function (t) {
                    console.log(t);
                  }
                );
              } else e.errorTip(a, t.data.em, 2e3);
            },
            complete: function () {
              wx.hideToast();
            },
          });
      },
      cancelOrder: function (t) {
        var a = this,
          o = t.target.dataset.tid;
        wx.showModal({
          title: "",
          cancelText: "再考虑下",
          confirmText: "取消订单",
          content: "订单还未付款，确认取消吗？",
          confirmColor: "#1AAD16",
          success: function (t) {
            t.confirm
              ? (wx.showToast({
                  title: "加载中",
                  icon: "loading",
                  mask: !0,
                  duration: 1e4,
                }),
                wx.request({
                  url: e.globalData.requestUrl,
                  data: { map: "applet_cancel_order", tid: o },
                  success: function (t) {
                    200 == t.data.ec
                      ? (console.log(t.data.data),
                        e.errorTip(a, "订单已取消成功~", 2e3),
                        a.requestDetail())
                      : wx.showModal({
                          title: "提示",
                          content: t.data.em,
                          showCancel: !1,
                        });
                  },
                  complete: function () {
                    wx.hideToast();
                  },
                }))
              : t.cancel && console.log("用户点击取消");
          },
        });
      },
      delOrder: function (t) {
        var a = this,
          o = t.target.dataset.tid;
        wx.showModal({
          title: "删除提示",
          cancelText: "取消",
          confirmText: "确认",
          content: "确认删除该订单吗",
          confirmColor: "#1AAD16",
          success: function (t) {
            t.confirm
              ? (wx.showToast({
                  title: "加载中",
                  icon: "loading",
                  mask: !0,
                  duration: 1e4,
                }),
                wx.request({
                  url: e.globalData.requestUrl,
                  data: { map: "applet_order_delete", tid: o },
                  success: function (t) {
                    200 == t.data.ec
                      ? (console.log(t.data.data),
                        e.errorTip(a, t.data.data.msg, 2e3),
                        wx.navigateBack({ delta: 1 }))
                      : e.errorTip(a, t.data.em, 2e3);
                  },
                  complete: function () {
                    wx.hideToast();
                  },
                }))
              : t.cancel && console.log("用户点击取消");
          },
        });
      },
      toEvaluate: function (t) {
        var e = t.target.dataset.tid;
        console.log(e), wx.navigateTo({ url: "/pages/evaluate/evaluate?tid=" });
      },
      makeCall: function (t) {
        var a = t.currentTarget.dataset.mobile;
        e.makeCallphone(a);
      },
      seemap: function (t) {
        var e = t.currentTarget.dataset.lat,
          a = t.currentTarget.dataset.lng,
          o = t.currentTarget.dataset.address,
          n = t.currentTarget.dataset.name;
        wx.openLocation({
          latitude: Number(e),
          longitude: Number(a),
          name: n,
          address: o,
          scale: 18,
        });
      },
      toGoodsDetail: function (t) {
        var e = t.currentTarget.dataset.id;
        console.log(e),
          "" != e && wx.navigateTo({ url: "/pages/goodDetail/goodDetail?id=" });
      },
      codeModelShow: function () {
        this.setData({ codeShow: !0 });
      },
      closeCodeModel: function () {
        this.setData({ codeShow: !1 });
      },
      singlePeiviewImg: function (t) {
        var e = t.currentTarget.dataset.curimg,
          a = new Array(t.currentTarget.dataset.curimg);
        wx.previewImage({ current: e, urls: a });
      },
      seeWeiquan: function () {
        var t = this.data.detailInfo.tid;
        wx.navigateTo({
          url: "/subpages/feedbackRecord/feedbackRecord?orderid=",
        });
      },
      applyTuikuan: function (t) {
        var e = this.data.detailInfo.tid,
          a = this.data.detailInfo.total;
        4 == this.data.detailInfo.payType && (a = "0.00"),
          this.setData({
            modalType: "tuikuan",
            tkMoney: a,
            tkReason: "",
            tkContact: "",
            isShowModal: !0,
            tkOrderid: e,
          });
      },
      tkMoneyChange: function (t) {
        this.setData({ tkMoney: t.detail.value });
      },
      tkReasonChange: function (t) {
        this.setData({ tkReason: t.detail.value });
      },
      tkContactChange: function (t) {
        this.setData({ tkContact: t.detail.value });
      },
      submitTkapply: function () {
        e.getSubId(this, "applet_order_refund", "toSubmitTkapply");
      },
      toSubmitTkapply: function () {
        var t = this,
          a = { map: "applet_order_refund" };
        (a.tid = t.data.tkOrderid),
          (a.money = t.data.tkMoney),
          (a.reason = t.data.tkReason),
          (a.contact = t.data.tkContact),
          "" != a.money
            ? parseFloat(a.money) > t.data.detailInfo.total
              ? e.errorTip(t, "退款金额不能大于商品总金额", 2e3)
              : "" != a.reason
              ? "" != a.contact
                ? (console.log(a),
                  wx.showToast({
                    title: "加载中",
                    icon: "loading",
                    mask: !0,
                    duration: 1e4,
                  }),
                  wx.request({
                    url: e.globalData.requestUrl,
                    data: a,
                    success: function (a) {
                      200 == a.data.ec
                        ? (console.log(a.data),
                          e.errorTip(t, a.data.data.msg, 2e3),
                          t.onShow())
                        : e.errorTip(t, a.data.em, 2e3);
                    },
                    complete: function () {
                      t.setData({ isShowModal: !1 }), wx.hideToast();
                    },
                  }))
                : e.errorTip(t, "请输入您的联系方式", 2e3)
              : e.errorTip(t, "请输入退款原因", 2e3)
            : e.errorTip(t, "请输入退款金额", 2e3);
      },
      cancelTk: function (t) {
        var a = this,
          o = t.target.dataset.tid;
        wx.showModal({
          title: "",
          cancelText: "再考虑下",
          confirmText: "确认",
          content: "确认撤销维权吗？",
          confirmColor: "#1AAD16",
          success: function (t) {
            t.confirm
              ? (wx.showToast({
                  title: "加载中",
                  icon: "loading",
                  mask: !0,
                  duration: 1e4,
                }),
                wx.request({
                  url: e.globalData.requestUrl,
                  data: { map: "applet_order_refund_cancel", tid: o },
                  success: function (t) {
                    200 == t.data.ec
                      ? (console.log(t.data.data),
                        e.errorTip(a, t.data.data.msg, 2e3),
                        a.onShow())
                      : wx.showModal({
                          title: "提示",
                          content: t.data.em,
                          showCancel: !1,
                        });
                  },
                  complete: function () {
                    wx.hideToast();
                  },
                }))
              : t.cancel && console.log("用户点击取消");
          },
        });
      },
      hideModal: function () {
        this.setData({ isShowModal: !1 });
      },
      copyNumber: function (t) {
        var e = t.currentTarget.dataset.number;
        wx.setClipboardData({
          data: e,
          success: function () {
            wx.showToast({ title: "复制成功" });
          },
          fail: function (t) {
            console.log(t);
          },
        });
      },
      touchmove: function () {
        console.log("阻止滑动");
      },
    },
    "cancelOrder",
    function (t) {
      var a = this,
        o = t.currentTarget.dataset.tid;
      wx.showModal({
        title: "",
        cancelText: "再考虑下",
        confirmText: "取消订单",
        content: "订单还未付款，确认取消吗？",
        confirmColor: "#1AAD16",
        success: function (t) {
          t.confirm
            ? (wx.showToast({
                title: "加载中",
                icon: "loading",
                mask: !0,
                duration: 1e4,
              }),
              wx.request({
                url: e.globalData.requestUrl,
                data: { map: "applet_cancel_order", tid: o },
                success: function (t) {
                  200 == t.data.ec
                    ? (console.log(t.data.data),
                      e.errorTip(a, "订单已取消成功~", 2e3),
                      a.requestDetail())
                    : wx.showModal({
                        title: "提示",
                        content: t.data.em,
                        showCancel: !1,
                      });
                },
                complete: function () {
                  wx.hideToast();
                },
              }))
            : t.cancel && console.log("用户点击取消");
        },
      });
    }
  )
);
