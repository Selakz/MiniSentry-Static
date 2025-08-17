var t = getApp();
Page({
  data: { codeShow: !1, modalType: "", isShowModal: !1, logisticsInfo: [] },
  onLoad: function (a) {
    var e = a.orderid;
    this.setData({
      nameLogo: t.globalData.namelogo,
      orderid: e,
      customerService: t.globalData.customerService,
    });
  },
  onShow: function () {
    wx.getStorageSync("tableName") &&
      this.setData({ tableName: wx.getStorageSync("tableName") }),
      this.data.orderid && this.requestOrderDetail(),
      t.contactData(this);
  },
  getreplyData: function (t) {
    console.log(t.detail), this.setData(t.detail);
  },
  showShopLocation: function (t) {
    var a,
      e = [],
      o = {};
    (o = {
      id: 0,
      iconPath: t.logo,
      latitude: t.lat,
      longitude: t.lng,
      width: 40,
      height: 40,
    }),
      (a = {
        content: t.name,
        color: "#ffffff",
        fontSize: 15,
        borderRadius: 5,
        bgColor: "#FF685C",
        padding: 5,
        display: "BYCLICK",
      }),
      (o.callout1 = a),
      e.push(o),
      this.setData({ markers: e });
  },
  getLocation: function () {
    var a = this;
    wx.getLocation({
      type: "gcj02",
      success: function (e) {
        console.log(e);
        var o = [],
          n = t.globalData.shopInfo,
          l = { longitude: n.lng, latitude: n.lat };
        o.push(l);
        var i = { longitude: e.longitude, latitude: e.latitude };
        o.push(i);
        var d,
          s = [];
        (d = { points: o, color: "#FF8833", width: 4, dottedLine: !0 }),
          s.push(d),
          console.log(n);
        var c,
          r = [],
          u = {};
        (u = {
          id: 0,
          iconPath: n.logo,
          latitude: n.lat,
          longitude: n.lng,
          width: 40,
          height: 40,
        }),
          (c = {
            content: n.name,
            color: "#ffffff",
            fontSize: 15,
            borderRadius: 5,
            bgColor: "#FF685C",
            padding: 5,
            display: "BYCLICK",
          }),
          (u.callout1 = c),
          r.push(u);
        var f = {
          id: 0,
          iconPath: "/images/curlocation.png",
          latitude: e.latitude,
          longitude: e.longitude,
          width: 25,
          height: 25,
        };
        (f.callout = {
          content: "我的位置",
          color: "#ffffff",
          fontSize: 14,
          borderRadius: 5,
          bgColor: "#FF685C",
          padding: 5,
          display: "BYCLICK",
        }),
          r.push(f),
          a.setData({ polyline: s, markers: r });
      },
      fail: function () {
        wx.showModal({
          title: "警告",
          content: "您拒绝了授权，将无法获取您的定位信息，请允许授权哦~。",
          showCancel: !1,
          confirmText: "去授权",
          success: function (a) {
            a.confirm && t.openSetting();
          },
        });
      },
    });
  },
  requestOrderDetail: function () {
    var a = this;
    wx.showLoading({ title: "正在加载", mask: !0 }),
      wx.request({
        url: t.globalData.requestUrl,
        data: { map: "applet_reservation_order_detail", tid: a.data.orderid },
        success: function (e) {
          console.log(e.data),
            200 == e.data.ec
              ? (a.setData({ orderdetail: e.data.data }),
                6 != e.data.data.status &&
                  1 == e.data.data.type &&
                  a.getLocation())
              : t.errorTip(a, e.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  copy: function (t) {
    var a = t.target.dataset.ordernum;
    wx.setClipboardData({
      data: a,
      success: function (t) {
        wx.getClipboardData({
          success: function (t) {
            console.log(t.data);
          },
        });
      },
    });
  },
  shopDetail: function (t) {
    var a = t.currentTarget.dataset.id;
    console.log(a),
      wx.navigateTo({ url: "/pages/storeDetail/storeDetail?id=" });
  },
  againRequestOrder: function (a) {
    var e = this,
      o = e.data.orderdetail.id,
      n = e.data.orderdetail.type;
    e.deleteRequestCart(),
      wx.showLoading({ title: "正在加载", mask: !0 }),
      console.log(
        t.globalData.requestUrl + "&map=applet_meal_again_order&id=" + o
      ),
      wx.request({
        url: t.globalData.requestUrl,
        data: { map: "applet_meal_again_order", id: o, type: n },
        success: function (a) {
          console.log(a.data),
            200 == a.data.ec
              ? wx.redirectTo({ url: "../orderMeal/orderMeal?type=" + n })
              : t.errorTip(e, a.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading();
        },
      });
  },
  deleteRequestCart: function () {
    var a = { map: "applet_cart_delete" };
    wx.request({
      url: t.globalData.requestUrl,
      data: a,
      success: function (t) {
        console.log("清空购物车"), console.log(t.data);
      },
      complete: function () {
        wx.hideLoading(), wx.stopPullDownRefresh();
      },
    });
  },
  makeCall: function () {
    var a = t.globalData.mobile;
    t.makeCallphone(a);
  },
  codeModelShow: function () {
    this.setData({ codeShow: !0 });
  },
  closeCodeModel: function () {
    this.setData({ codeShow: !1 });
  },
  applyTuikuan: function (t) {
    var a = this.data.orderdetail.tid,
      e = this.data.orderdetail.total,
      o = this.data.orderdetail.payType;
    4 == o && (e = "0.00"),
      wx.navigateTo({
        url: "/subpages/applyRefund/applyRefund?tid=",
      });
  },
  seeWeiquan: function () {
    var t = this.data.orderdetail.tid;
    wx.navigateTo({
      url: "/subpages/feedbackRecord/feedbackRecord?orderid=",
    });
  },
  cancelTk: function (a) {
    var e = this,
      o = a.target.dataset.tid;
    wx.showModal({
      title: "",
      cancelText: "再考虑下",
      confirmText: "确认",
      content: "确认撤销维权吗？",
      confirmColor: "#1AAD16",
      success: function (a) {
        a.confirm
          ? (wx.showToast({
              title: "加载中",
              icon: "loading",
              mask: !0,
              duration: 1e4,
            }),
            wx.request({
              url: t.globalData.requestUrl,
              data: { map: "applet_order_refund_cancel", tid: o },
              success: function (a) {
                200 == a.data.ec
                  ? (console.log(a.data.data),
                    t.errorTip(e, a.data.data.msg, 2e3),
                    e.onShow())
                  : wx.showModal({
                      title: "提示",
                      content: a.data.em,
                      showCancel: !1,
                    });
              },
              complete: function () {
                wx.hideToast();
              },
            }))
          : a.cancel && console.log("用户点击取消");
      },
    });
  },
  orderPay: function (a) {
    var e = this,
      o = { map: "applet_order_pay" };
    (o.tid = e.data.orderdetail.tid),
      wx.showToast({
        title: "加载中",
        icon: "loading",
        mask: !0,
        duration: 1e3,
      }),
      wx.request({
        url: t.globalData.requestUrl,
        data: o,
        success: function (a) {
          if (200 == a.data.ec) {
            console.log(a.data.data);
            var o = a.data.data;
            t.commonRequestPayment(o).then(
              function (t) {
                wx.showLoading({ title: "加载中" }),
                  setTimeout(function () {
                    wx.hideLoading(), e.requestOrderDetail();
                  }, 1e3);
              },
              function (t) {
                console.log(t);
              }
            );
          } else t.errorTip(e, a.data.em, 2e3);
        },
        complete: function () {
          wx.hideToast();
        },
      });
  },
  toRemindSend: function (a) {
    var e = this,
      o = { map: "applet_order_remind", tid: e.data.orderdetail.tid };
    wx.request({
      url: t.globalData.requestUrl,
      data: o,
      success: function (a) {
        a.data.ec, t.errorTip(e, a.data.em, 2e3);
      },
      fail: function (t) {
        console.log(t);
      },
      complete: function (t) {
        console.log(t);
      },
    });
  },
  extendReceiving: function (a) {
    var e = {
      map: "applet_order_extended_delivery",
      tid: this.data.orderdetail.tid,
    };
    wx.$showModal({
      title: "确认延长收货时间？",
      cancelText: "取消",
      confirmText: "确认",
      content: "每个订单只能延长收货一次哦~",
      confirmColor: "#1AAD16",
    })
      .then(function (a) {
        wx.request({
          url: t.globalData.requestUrl,
          data: e,
          success: function (t) {
            t.data.ec, wx.$showToast(t.data.em);
          },
          fail: function (t) {
            console.log(t);
          },
          complete: function (t) {
            console.log(t);
          },
        });
      })
      .catch(function (t) {
        console.log(t);
      });
  },
  delOrder: function (a) {
    var e = { map: "applet_order_delete", tid: this.data.orderdetail.tid };
    wx.$showModal({
      title: "删除提示",
      cancelText: "取消",
      confirmText: "确认",
      content: "确认删除该订单吗",
      confirmColor: "#1AAD16",
    })
      .then(function (a) {
        wx.request({
          url: t.globalData.requestUrl,
          data: e,
          success: function (t) {
            200 == t.data.ec
              ? (wx.$showToast(t.data.data.msg),
                setTimeout(function (t) {
                  wx.navigateBack({ delta: 1 });
                }, 1500))
              : wx.$showToast(t.data.em);
          },
          fail: function (t) {
            console.log(t);
          },
          complete: function (t) {
            console.log(t);
          },
        });
      })
      .catch(function (t) {
        console.log(t);
      });
  },
  seeWuliu: function (a) {
    var e = this,
      o = { map: "applet_order_fetch_track", tid: e.data.orderdetail.tid };
    wx.request({
      url: t.globalData.requestUrl,
      data: o,
      success: function (t) {
        200 == t.data.ec
          ? e.setData({
              modalType: "wuliu",
              isShowModal: !0,
              logisticsInfo: t.data.data,
            })
          : wx.$showToast(t.data.em);
      },
      fail: function (t) {
        console.log(t);
      },
      complete: function (t) {
        console.log(t);
      },
    });
  },
  confirmReceiving: function (a) {
    var e = this,
      o = { map: "applet_order_confirm_accept", tid: e.data.orderdetail.tid };
    wx.$showModal({
      title: "",
      cancelText: "还没收到",
      confirmText: "确认收货",
      content: "确认收到货物了吗？",
      confirmColor: "#1AAD16",
    })
      .then(function (a) {
        wx.request({
          url: t.globalData.requestUrl,
          data: o,
          success: function (t) {
            200 == t.data.ec
              ? (wx.$showToast(t.data.data.msg),
                setTimeout(function () {
                  e.requestOrderDetail();
                }, 2e3))
              : wx.$showToast(t.data.em);
          },
          fail: function (t) {
            console.log(t);
          },
          complete: function (t) {
            console.log(t);
          },
        });
      })
      .catch(function (t) {
        console.log(t),
          wx.showModal({
            title: "提示",
            content: "用户取消操作",
            showCancel: !1,
          });
      });
  },
  toSubmitTkapply: function () {
    var a = this,
      e = { map: "applet_order_refund" };
    (e.tid = a.data.orderdetail.tid),
      (e.money = a.data.tkMoney),
      (e.reason = a.data.tkReason),
      (e.contact = a.data.tkContact),
      "" != e.money
        ? parseFloat(e.money) > a.data.orderdetail.total
          ? wx.$showToast("退款金额不能大于商品总金额")
          : "" != e.reason
          ? "" != e.contact
            ? (console.log(e),
              wx.request({
                url: "url",
                data: e,
                success: function (e) {
                  200 == e.data.ec
                    ? (wx.$showToast(e.data.em),
                      a.setData({ isShowModal: !1 }),
                      a.requestOrderDetail())
                    : (t.errorTip(a, e.data.em, 2e3), console.log(e));
                },
                fail: function (t) {
                  console.log(t);
                },
                complete: function (t) {
                  console.log(t);
                },
              }))
            : wx.$showToast("请输入您的联系方式")
          : wx.$showToast("请输入退款原因")
        : wx.$showToast("请输入退款金额");
  },
  hideModal: function () {
    this.setData({ isShowModal: !1 });
  },
  copyNumber: function (t) {
    var a = t.currentTarget.dataset.number;
    wx.setClipboardData({
      data: a,
      success: function () {
        wx.showToast({ title: "复制成功" });
      },
      fail: function (t) {
        console.log(t);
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
});
