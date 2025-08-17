var t = require("../../@babel/runtime/helpers/defineProperty"),
  a = getApp();
Page({
  data: {
    isAgree: 0,
    buyNumber: 1,
    storeindex: "",
    name: "",
    mobile: "",
    note: "",
    isShowModal: !1,
    curCouponId: "",
    curCouponVal: 0,
    sumprice: 0,
    orderstatus: "",
    storeId: "",
    startTime: "",
    endTime: "",
    disabled: !0,
    selectDay: "",
  },
  onLoad: function (t) {
    var e = this.getNowDate();
    this.setData({
      appid: a.globalData.appid,
      selectDay: t.timerYmd ? t.timerYmd : "",
    }),
      t && t.limitId && this.setData({ limitId: t.limitId }),
      t && t.gfid && (this.data.gfid = t.gfid),
      this.setData({ minDate: e }),
      console.log("最小日期", e),
      this.getTradeinfo(),
      this.requestpayType();
  },
  onShow: function () {
    a.setNavtitle("预定信息");
  },
  getTradeinfo: function () {
    var t = this;
    t.data.storeindex;
    wx.showLoading({ title: "加载中" }),
      wx.getStorage({
        key: "tradeInfo",
        success: function (a) {
          if (
            (console.log(a),
            wx.hideLoading(),
            t.setData({
              tradeInfo: a.data,
              storelistArr: a.data.store,
              storeindex: 0,
              curStore: a.data.store[0],
              couponList: a.data.coupon,
            }),
            !t.data.remarkExtra)
          ) {
            var e = a.data.remarkExtra;
            if (e) {
              for (var o = 0; o < e.length; o++)
                (e[o].id = o), (e[o].value = "");
              t.setData({ remarkExtra: e });
            } else t.setData({ remarkExtra: [] });
          }
          a.data.store.length > 1 &&
            t.setData({ storeindex: "", curStore: "" }),
            console.log(t.data.tradeInfo),
            t.getTotalPrice();
        },
      });
  },
  lookScript: function () {
    wx.request({
      url: a.globalData.requestUrl,
      data: { map: "applet_reservation_explain" },
      success: function (t) {
        console.log(t),
          200 == t.data.ec &&
            wx.navigateTo({
              url: "/subpages0/agreementBook/agreementBook?content=",
            });
      },
    });
  },
  showModal: function (t) {
    t.currentTarget.dataset.type, this.data.tradeInfo.coupon.length;
    this.data.orderstatus || this.setData({ isShowModal: !0 });
  },
  hideModal: function () {
    this.setData({ isShowModal: !1 });
  },
  toggleCoupon: function (t) {
    var a = t.currentTarget.dataset.coupon;
    this.setData({ curCouponId: a.id, curCouponInfo: a });
  },
  confirmChooseCoupon: function () {
    var t = Number(this.data.curCouponInfo.value);
    this.setData({ chooseCoupon: this.data.curCouponInfo, curCouponVal: t }),
      this.hideModal(),
      this.getTotalPrice();
  },
  dataShow: function (t) {
    console.log(t.currentTarget.dataset.index);
    var a = t.currentTarget.dataset.index,
      e = this.data.remarkExtra;
    (e[a].statusShow = !1),
      e[a].options.forEach(function (t) {
        t.check || (t.check = !1);
      }),
      this.setData({ remarkExtra: e });
  },
  dataHideShow: function (t) {
    console.log(t);
    var a = t.currentTarget.dataset.index,
      e = this.data.remarkExtra;
    (e[a].statusShow = !0),
      "checkbox" == e[a].type &&
        e[a].value &&
        (e[a].valueText = e[a].value.join()),
      console.log(e),
      this.setData({ remarkExtra: e });
  },
  cancelPicker: function () {
    console.log("关闭弹窗");
  },
  bindDateChange: function (a) {
    console.log("picker发送选择改变，携带值为", a.detail.value);
    var e = a.currentTarget.dataset.type;
    this.setData(t({}, e, a.detail.value));
  },
  bindstoreChange: function (t) {
    var a = this,
      e = a.data.storelistArr;
    console.log(t, e, a.data.storeId);
    var o = t.detail.value;
    a.setData({ storeId: e[o].id }, function () {
      a.setData({
        storeindex: o,
        curStore: e[o],
        startTime: e[o].startTime,
        endTime: e[o].endTime,
        disabled: !(a.data.storeId && e.length > 0),
      });
    }),
      console.log(
        "startTime",
        a.data.startTime,
        a.data.endTime,
        a.data.disabled
      );
    for (
      var r = a.data.remarkExtra, i = t.currentTarget.dataset.id, n = 0;
      n < r.length;
      n++
    )
      r[n].id == i && (r[n].value = e[o].name);
    a.setData({ remarkExtra: r });
  },
  changeNum: function (t) {
    var a = t.currentTarget.dataset.type,
      e = parseInt(this.data.buyNumber);
    (1 == e && "minus" == a) ||
      ("add" == a ? e++ : e > 1 && e--,
      this.setData({ buyNumber: e }),
      this.getOrderCoupon(e));
  },
  getOrderCoupon: function () {
    var t = this,
      e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : 1;
    wx.request({
      url: a.globalData.requestUrl,
      data: {
        map: "applet_reservation_trade_coupon",
        gid: this.data.tradeInfo.goods[0].id,
        gfid: this.data.gfid || "",
        num: e,
      },
      success: function (a) {
        if (200 == a.data.ec) {
          console.log(a.data.data);
          var e = a.data.data,
            o = t.data.curCouponId,
            r = "",
            i = "",
            n = "";
          if (e.length > 1)
            for (var s = 0; s < e.length; s++)
              if (e[s].id === o) {
                (r = e[s].id), (i = e[s].value), (n = e[s]);
                break;
              }
          t.setData({
            couponList: e,
            curCouponId: r,
            curCouponVal: i,
            chooseCoupon: n,
          }),
            t.getTotalPrice();
        } else
          t.setData({
            couponList: [],
            curCouponId: "",
            curCouponVal: "",
            chooseCoupon: "",
          });
      },
      complete: function () {},
    });
  },
  getTotalPrice: function () {
    var t = 0;
    (t = (t +=
      parseFloat(this.data.tradeInfo.trade.totalFee) * this.data.buyNumber -
      (this.data.curCouponVal
        ? parseFloat(this.data.curCouponVal)
        : 0)).toFixed(2)),
      this.setData({ sumprice: t });
  },
  numChange: function (t) {
    var a = t.detail.value;
    (a = Number(a.replace(/\D/g, ""))),
      console.log(a),
      a
        ? (this.setData({ buyNumber: a }), this.getOrderCoupon(a))
        : wx.showToast({ title: "购买数量不能小于1", icon: "none" });
  },
  namechange: function (t) {
    this.setData({ name: t.detail.value });
  },
  mobilechange: function (t) {
    this.setData({ mobile: t.detail.value });
  },
  notechange: function (t) {
    this.setData({ note: t.detail.value });
  },
  submitOrder: function () {
    a.getSubId(this, "applet_reservation_submit_trade", "toSubmitOrder");
  },
  toSubmitOrder: function () {
    var t = this,
      e = t.data.storelistArr,
      o = t.data.storeindex ? t.data.storeindex : "",
      r = "";
    1 == e.length && ((o = 0), (r = e.length > 0 ? e[o].id : "")),
      e.length > 1 && o && (r = e.length > 0 ? e[o].id : "");
    var i = {
      map: "applet_reservation_submit_trade",
      tid: t.data.tradeInfo.trade.tid,
      name: t.data.name ? t.data.name : "",
      phone: t.data.mobile ? t.data.mobile : "",
      storeId: r,
      num: t.data.buyNumber,
      note: t.data.note ? t.data.note : "",
      payWay: t.data.payWay,
      limitId: t.data.limitId ? t.data.limitId : "",
      selectDay: t.data.selectDay,
    };
    t.data.chooseCoupon && (i.yhqid = t.data.chooseCoupon.id);
    for (var n = t.data.remarkExtra, s = 0; s < n.length; s++)
      if (n[s].require && !n[s].value) {
        if (
          ("time" == n[s].type &&
            n[s].date &&
            n[s].dateval &&
            n[s].timeval &&
            (n[s].value = n[s].dateval + " " + n[s].timeval),
          "time" != n[s].type)
        )
          return void a.errorTip(t, n[s].name + "为必填项", 2e3);
        if (!n[s].dateval)
          return void a.errorTip(t, "请选择" + n[s].name + "的日期", 2e3);
        if (!n[s].timeval)
          return void a.errorTip(t, "请选择" + n[s].name + "的时间", 2e3);
      }
    (i.remarkExtra = JSON.stringify(t.data.remarkExtra)),
      i.num <= 0
        ? a.errorTip(t, "数量不能小于1", 2e3)
        : (console.log(i),
          3 == i.payWay
            ? wx.showModal({
                title: "提示",
                content: "确认使用余额支付订单",
                complete: function (e) {
                  e.confirm &&
                    (wx.showLoading({ title: "加载中" }),
                    wx.request({
                      url: a.globalData.requestUrl,
                      data: i,
                      success: function (e) {
                        if (200 == e.data.ec) {
                          console.log(e.data.data);
                          var o = e.data.data.status,
                            r = t.data.tradeInfo.trade.tradeType;
                          "zfcg" == o && "2" == r
                            ? wx.redirectTo({
                                url:
                                  "/subpages/groupResult/groupResult?tid=" +
                                  i.tid,
                              })
                            : wx.redirectTo({
                                url:
                                  "/pages/orderDetail/orderDetail?tid=" + i.tid,
                              });
                        } else
                          console.log(e.data), a.errorTip(t, e.data.em, 2e3);
                      },
                      complete: function () {
                        wx.hideLoading();
                      },
                    }));
                },
              })
            : (wx.showLoading({ title: "加载中" }),
              wx.request({
                url: a.globalData.requestUrl,
                data: i,
                success: function (e) {
                  if (200 == e.data.ec) {
                    console.log(e.data.data);
                    var o = e.data.data.status,
                      r = t.data.tradeInfo.trade.tradeType;
                    "zfcg" == o && "2" == r
                      ? wx.redirectTo({
                          url: "/subpages/groupResult/groupResult?tid=" + i.tid,
                        })
                      : wx.redirectTo({
                          url: "/pages/orderDetail/orderDetail?tid=" + i.tid,
                        });
                  } else console.log(e.data), a.errorTip(t, e.data.em, 2e3);
                },
                complete: function () {
                  wx.hideLoading();
                },
              })));
  },
  getNowDate: function () {
    var t = new Array("日", "一", "二", "三", "四", "五", "六"),
      a = Date.parse(new Date());
    (a /= 1e3), console.log("当前时间戳为：" + a);
    var e = new Date(1e3 * a),
      o = e.getFullYear(),
      r = e.getMonth() + 1 < 10 ? "0" + (e.getMonth() + 1) : e.getMonth() + 1,
      i = new Date().getDay(),
      n = e.getDate() < 10 ? "0" + e.getDate() : e.getDate();
    e.getHours(), e.getMinutes(), e.getSeconds(), t[i];
    return o + "-" + r + "-" + n;
  },
  requestpayType: function () {
    var t = this;
    wx.showLoading({ title: "正在加载", mask: !0, time: 1e5 }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_pay_cfg" },
        success: function (a) {
          console.log(a.data),
            200 == a.data.ec
              ? t.setData({
                  payType: a.data.data,
                  payWay: a.data.data ? a.data.data[0].type : 1,
                })
              : (console.log(a.data), t.setData({ payType: [] }));
        },
        complete: function () {
          wx.hideLoading();
        },
      });
  },
  payRadioChange: function (t) {
    this.setData({ payWay: t.detail.value }), console.log(this.data.payWay);
  },
  dataChange: function (t) {
    for (
      var a = this.data.remarkExtra,
        e = t.currentTarget.dataset.id,
        o = t.currentTarget.dataset.type,
        r = t.currentTarget.dataset.index,
        i = t.detail.value,
        n = function () {
          if (a[s].id == e)
            if ("time" == a[s].type && a[s].date)
              console.log("日期时间必填"),
                (a[s][o] = i),
                a[s].dateval &&
                  a[s].timeval &&
                  (a[s].value = a[s].dateval + " " + a[s].timeval);
            else if ("checkbox" == a[s].type) {
              a[s].options[r].check = !a[s].options[r].check;
              var t = [];
              a[s].options.forEach(function (a) {
                1 == a.check && t.push(a.title);
              }),
                (a[s].value = t);
            } else
              "radio" == a[s].type
                ? (a[s].options.forEach(function (t) {
                    t.title == i ? (t.check = !0) : (t.check = !1);
                  }),
                  console.log(a[s]),
                  (a[s].value = i))
                : ((a[s].value = i), console.log(i));
        },
        s = 0;
      s < a.length;
      s++
    )
      n();
    console.log(a), this.setData({ remarkExtra: a });
  },
  selectTime: function () {
    this.data.storeId || wx.showToast({ icon: "none", title: "请先选择门店" });
  },
  chooseSingleImage: function (t) {
    var a = this,
      e = t.currentTarget.dataset.id;
    wx.showActionSheet({
      itemList: ["从相册中选择", "拍照"],
      itemColor: "#333",
      success: function (t) {
        t.cancel ||
          (0 == t.tapIndex
            ? a.chooseWxImage("album", e)
            : 1 == t.tapIndex && a.chooseWxImage("camera", e));
      },
    });
  },
  peiviewImg: function (t) {
    var a = t.currentTarget.dataset.curimg,
      e = t.currentTarget.dataset.imgs;
    wx.previewImage({ current: a, urls: e });
  },
  chooseWxImage: function (t, a) {
    var e = this;
    wx.chooseImage({
      count: 1,
      sizeType: ["compressed"],
      sourceType: [t],
      success: function (t) {
        console.log(t);
        var o = t.tempFilePaths[0];
        e.upload_file(o, a);
      },
    });
  },
  upload_file: function (t, e) {
    var o = this,
      r = o.data.remarkExtra;
    wx.showLoading({ title: "上传中" }),
      wx.uploadFile({
        url: a.globalData.requestUrl + "?&map=applet_img_upload",
        filePath: t,
        name: "image",
        success: function (t) {
          var i = JSON.parse(t.data),
            n = a.globalData.domin + i.data.path;
          if (200 == i.ec) {
            for (var s = 0; s < r.length; s++)
              r[s].id == e && ((r[s].img = n), (r[s].value = i.data.path));
            o.setData({ remarkExtra: r });
          } else wx.showModal({ title: "提示", content: i.em, showCancel: !1 });
        },
        complete: function () {
          wx.hideLoading();
        },
      });
  },
  chooseLocation: function (t) {
    var a = this,
      e = a.data.remarkExtra,
      o = t.currentTarget.dataset.id;
    wx.chooseLocation({
      success: function (t) {
        console.log(t);
        var r = [];
        r.push(t.address), r.push(t.latitude), r.push(t.longitude);
        for (var i = 0; i < e.length; i++)
          e[i].id == o && ((e[i].value = r), (e[i].valueShow = t.address));
        console.log(e), console.log(o), a.setData({ remarkExtra: e });
      },
      fail: function (t) {
        wx.getSetting({
          success: function (t) {
            t.authSetting["scope.userLocation"]
              ? a.setData({
                  locationTips: "无法获取您的当前定位地址，请打开定位权限",
                })
              : wx.openSetting({
                  success: function (t) {
                    (t.authSetting = { "scope.userLocation": !0 }),
                      console.log(t.authSetting);
                  },
                });
          },
        });
      },
    });
  },
  agreeBtn: function () {
    this.setData({ isAgree: !this.data.isAgree });
  },
});
