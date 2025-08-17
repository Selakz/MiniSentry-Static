var t = require("../../@babel/runtime/helpers/defineProperty"),
  e = getApp();
Page(
  t(
    t(
      {
        data: {
          orderType: 0,
          isShowModal: !1,
          modalType: "",
          orderfenlei: "all",
          showLoading: !0,
          noMoretip: !1,
          page: 0,
          tkOrderid: "",
          tkMoney: "",
          tkReason: "",
          tkContact: "",
        },
        onLoad: function (t) {
          if (t && t.type) {
            var a = t.type;
            this.setData({ orderfenlei: a }),
              console.log(this.data.orderfenlei);
          }
          t && t.title ? e.setNavtitle(t.title) : e.setNavtitle("我的订单"),
            this.requestOrder();
        },
        onShow: function () {
          this.requestOrder();
        },
        requestOrder: function () {
          var t = this,
            a = t.data.page,
            o = t.data.orderfenlei,
            r = t.data.orderType,
            n = {};
          (n.status = o),
            (n.page = a),
            (n.map =
              0 == r ? "applet_order_list" : "applet_reservation_order_list"),
            wx.showLoading({ title: "加载中..." }),
            wx.request({
              url: e.globalData.requestUrl,
              data: n,
              success: function (e) {
                if ((console.log(a), 200 == e.data.ec)) {
                  var o = [],
                    r = t.data.orderList,
                    n = e.data.data,
                    i = n.length;
                  (o = a > 0 ? r.concat(n) : e.data.data),
                    t.setData({ orderList: o }),
                    i < 10 && t.setData({ noMoretip: !0, showLoading: !1 }),
                    console.log(t.data.orderList);
                } else
                  console.log(a),
                    a <= 0
                      ? t.setData({ orderList: [], showLoading: !1 })
                      : t.setData({ noMoretip: !0, showLoading: !1 }),
                    console.log(e.data);
              },
              complete: function () {
                wx.hideLoading(), wx.stopPullDownRefresh();
              },
            });
        },
        changeOrderType: function () {
          this.setData({
            page: 0,
            orderList: [],
            orderfenlei: "all",
            orderType: !this.data.orderType,
          }),
            this.requestOrder();
        },
        onPullDownRefresh: function () {
          this.setData({ page: 0, noMoretip: !1, showLoading: !0 }),
            this.requestOrder(),
            console.log("下拉刷新");
        },
        onReachBottom: function () {
          console.log("到达页面底部");
          var t = this.data.noMoretip,
            e = this.data.page;
          e++,
            this.setData({ page: e }),
            t ? console.log("已完成或正在加载") : this.requestOrder();
        },
        orderPay: function (t) {
          var a = this,
            o = { map: "applet_order_pay" };
          (o.tid = t.currentTarget.dataset.tid),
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
        makeCall: function (t) {
          var a = t.currentTarget.dataset.mobile;
          e.makeCallphone(a);
        },
        orderDetail: function (t) {
          var e = t.currentTarget.dataset.orderid,
            a = t.currentTarget.dataset.orderid;
          0 == this.data.orderType
            ? wx.navigateTo({
                url: "/pages/shoporderDetail/shoporderDetail?orderid=",
              })
            : wx.navigateTo({ url: "/pages/orderDetail/orderDetail?tid=" });
        },
        chooseFenlei: function (t) {
          var e = t.target.dataset.fenlei;
          this.setData({
            orderList: null,
            orderfenlei: e,
            page: 0,
            noMoretip: !1,
            showLoading: !0,
          }),
            this.requestOrder();
        },
        cancelOrder: function (t) {
          var a = this,
            o = t.target.dataset.id;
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
                          a.onPullDownRefresh())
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
        seeWuliu: function (t) {
          var a = this,
            o = t.target.dataset.id;
          wx.showToast({
            title: "加载中",
            icon: "loading",
            mask: !0,
            duration: 1e4,
          }),
            wx.request({
              url: e.globalData.requestUrl,
              data: { map: "applet_order_fetch_track", tid: o },
              success: function (t) {
                200 == t.data.ec
                  ? (console.log(t.data.data),
                    a.setData({
                      modalType: "wuliu",
                      isShowModal: !0,
                      logisticsInfo: t.data.data,
                    }))
                  : e.errorTip(a, t.data.em, 2e3);
              },
              complete: function () {
                wx.hideToast();
              },
            });
        },
        hideModal: function () {
          this.setData({ isShowModal: !1 });
        },
        remindSend: function (t) {
          e.getSubId(this, "applet_submit_form_data", "toremindSend", t);
        },
        toremindSend: function (t) {
          var a = this,
            o = t.currentTarget.dataset.id;
          wx.showToast({
            title: "加载中",
            icon: "loading",
            mask: !0,
            duration: 1e4,
          }),
            wx.request({
              url: e.globalData.requestUrl,
              data: { map: "applet_order_remind", tid: o },
              success: function (t) {
                200 == t.data.ec
                  ? (console.log(t.data.data),
                    e.errorTip(a, t.data.data.msg, 2e3))
                  : e.errorTip(a, t.data.em, 2e3);
              },
              complete: function () {
                wx.hideToast();
              },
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
        applyTuikuan: function (t) {
          var e = t.target.dataset.id;
          this.setData({
            modalType: "tuikuan",
            tkMoney: "",
            tkReason: "",
            tkContact: "",
            isShowModal: !0,
            tkOrderid: e,
          });
        },
        submitTkapply: function () {
          e.getSubId(this, "applet_order_refund", "tosubmitTkapply");
        },
        tosubmitTkapply: function () {
          var t = this,
            a = { map: "applet_order_refund" };
          (a.tid = t.data.tkOrderid),
            (a.money = t.data.tkMoney),
            (a.reason = t.data.tkReason),
            (a.contact = t.data.tkContact),
            "" == a.money
              ? e.errorTip(t, "请输入退款金额", 2e3)
              : "" == a.reason
              ? e.errorTip(t, "请输入退款原因", 2e3)
              : "" == a.contact
              ? e.errorTip(t, "请输入您的联系方式", 2e3)
              : (console.log(a),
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
                        e.errorTip(t, a.data.data.msg, 2e3))
                      : e.errorTip(t, a.data.em, 2e3);
                  },
                  complete: function () {
                    t.setData({ isShowModal: !1 }), wx.hideToast();
                  },
                }));
        },
        confirmReceiving: function (t) {
          console.log(t),
            0 === t.currentTarget.dataset.item.deliver_order_type
              ? this.wxPayConfirm(t)
              : this.balanceConfirm(t);
        },
        wxPayConfirm: function (t) {
          var a = this;
          if (wx.openBusinessView) {
            var o = t.currentTarget.dataset.item,
              r = o.transaction_id,
              n = o.tid,
              i = o.merchant_trade_no;
            wx.openBusinessView({
              businessType: "weappOrderConfirm",
              extraData: {
                transaction_id: r,
                merchant_id: n,
                merchant_trade_no: i,
              },
              success: function (o) {
                "success" === o.extraData.status &&
                  e.getSubId(
                    a,
                    "applet_order_confirm_accept",
                    "toconfirmReceiving",
                    t
                  );
              },
            });
          } else wx.showToast({ icon: "none", title: "请升级微信版本" });
        },
        balanceConfirm: function (t) {
          var a = this;
          wx.showModal({
            title: "",
            cancelText: "还没收到",
            confirmText: "确认收货",
            content: "确认收到货物了吗？",
            confirmColor: "#1AAD16",
            success: function (o) {
              o.confirm &&
                e.getSubId(
                  a,
                  "applet_order_confirm_accept",
                  "toconfirmReceiving",
                  t
                );
            },
          });
        },
        toconfirmReceiving: function (t) {
          var a = this,
            o = t.currentTarget.dataset.id;
          wx.showToast({
            title: "加载中",
            icon: "loading",
            mask: !0,
            duration: 1e4,
          }),
            wx.request({
              url: e.globalData.requestUrl,
              data: { map: "applet_order_confirm_accept", tid: o },
              success: function (t) {
                200 == t.data.ec
                  ? (console.log(t.data.data),
                    e.errorTip(a, t.data.data.msg, 2e3),
                    a.onPullDownRefresh())
                  : wx.showModal({
                      title: "提示",
                      content: t.data.em,
                      showCancel: !1,
                    });
              },
              complete: function () {
                wx.hideToast();
              },
            });
        },
        goodEvalute: function (t) {
          var e = t.currentTarget.dataset.id,
            a = t.target.dataset.id;
          0 == this.data.orderType
            ? wx.navigateTo({
                url: "/subpages0/evaluate/evaluate?orderid=",
              })
            : wx.navigateTo({ url: "/pages/evaluate/evaluate?tid=" });
        },
        payorder: function (t) {
          var e = t.target.dataset.id;
          wx.navigateTo({
            url: "/subpages0/orderDetail/orderDetail?orderid=",
          });
        },
        extendReceiving: function (t) {
          var a = this,
            o = t.target.dataset.id;
          wx.showModal({
            title: "确认延长收货时间？",
            cancelText: "取消",
            confirmText: "确认",
            content: "每个订单只能延长收货一次哦~",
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
                    data: { map: "applet_order_extended_delivery", tid: o },
                    success: function (t) {
                      200 == t.data.ec
                        ? (console.log(t.data.data),
                          e.errorTip(a, t.data.data.msg, 2e3))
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
        delOrder: function (t) {
          var a = this,
            o = t.target.dataset.id;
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
                          a.onPullDownRefresh())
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
        groupResult: function (t) {
          var e = t.target.dataset.id;
          wx.navigateTo({ url: "/subpages/groupResult/groupResult?tid=" });
        },
      },
      "makeCall",
      function (t) {
        var a = t.currentTarget.dataset.mobile;
        e.makeCallphone(a);
      }
    ),
    "copyNumber",
    function (t) {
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
    }
  )
);
