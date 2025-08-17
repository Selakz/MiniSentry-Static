var e = require("../../@babel/runtime/helpers/defineProperty"),
  t = getApp();
Page(
  e(
    e(
      e(
        e(
          e(
            e(
              e(
                e(
                  e(
                    {
                      data: {
                        curJcStyle: 2,
                        couponMoney: 0,
                        tableChoose: !0,
                        payWay: 1,
                        noteTxt: "",
                        homeTxt: "",
                        isOrder: !1,
                        diningTableIndex: 0,
                        orderNew: "",
                        expressWayId: "",
                        expressWayname: "",
                        value: [0, 0, 0],
                        multiIndex: [0, 0, 0],
                        multiArray: [],
                        frLimit: 0,
                        rule_desc: "不包邮",
                      },
                      onLoad: function (e) {
                        var a = this;
                        t.setVersion(a),
                          wx.getStorage({
                            key: "cartOrder",
                            success: function (e) {
                              console.log(e.data),
                                console.log(t.globalData.tableId),
                                a.setData({ cartOrder: e.data });
                              for (var o = 0; o < e.data.tableList.length; o++)
                                e.data.tableList[o].tableId ==
                                  t.globalData.tableId &&
                                  (a.setData({
                                    tableName: e.data.tableList[o].table,
                                  }),
                                  wx.setStorageSync(
                                    "tableName",
                                    e.data.tableList[o].table
                                  ),
                                  (t.globalData.tableName =
                                    e.data.tableList[o].table));
                            },
                          });
                        var o = wx.getStorageSync("receiverNameW"),
                          r = wx.getStorageSync("receiverPhoneW");
                        a.setData({
                          orderMealType: e.type,
                          takeUser: o || "",
                          takeUsertel: r || "",
                        });
                      },
                      onShow: function () {
                        var e = this;
                        wx.getStorage({
                          key: "cartOrder",
                          success: function (t) {
                            console.log(t.data),
                              t.data.fullAct.length > 0 &&
                                e.setData({
                                  frLimit: t.data.fullAct[0].rule.fr_limit,
                                  rule_desc: t.data.fullAct[0].rule.rule_desc,
                                }),
                              console.log("3122", e.data.frLimit);
                            var a = t.data;
                            wx.getStorageSync("voucherInfo")
                              ? wx.getStorage({
                                  key: "voucherInfo",
                                  success: function (t) {
                                    console.log(t.data);
                                    parseFloat(e.data.totalMoney);
                                    var o = 0,
                                      r = parseFloat(t.data.value);
                                    (o = r > 0 ? r : 0),
                                      e.setData({
                                        couponMoney: o.toFixed(2),
                                        voucherInfo: t.data,
                                      }),
                                      e.requesOrder(a);
                                  },
                                })
                              : e.requesOrder(a);
                          },
                        });
                      },
                      requesOrder: function (e) {
                        console.log(e);
                        var t = e,
                          a = "",
                          o = "";
                        "" == this.data.expressWayId
                          ? ((a = t.expressWay ? t.expressWay[0].id : ""),
                            (o = t.expressWay ? t.expressWay[0].name : ""))
                          : ((a = this.data.expressWayId),
                            (o = this.data.expressWayname)),
                          console.log(o);
                        var r = t.trade.totalFee;
                        t.fullAct.id && (r -= t.fullAct.value),
                          t.newAct.id && (r -= t.newAct.value);
                        var s = this.getNowTime(),
                          n = t.selectTime,
                          i = [];
                        i.push(s),
                          i.push(n),
                          console.log("时间选择"),
                          console.log(i),
                          this.setData({
                            orderInfo: t,
                            payType: t.payType,
                            payWay: t.payType[0].type,
                            payTypeNotes: t.payType[0].typeNote,
                            expressWayId: a,
                            expressWayname: o,
                            addressInfo: t.address,
                            totalMoney: r.toFixed(2),
                            totalMoneyShow: r.toFixed(2),
                            postTotal: t.postTotal,
                          }),
                          2 == a &&
                            (console.log("门店自取"), this.getLocation()),
                          1 == a
                            ? (console.log("商家配送"), this.requestDelivery())
                            : this.getTotalprice(),
                          wx.setStorage({
                            key: "voucherList",
                            data: t.coupon,
                            success: function (e) {
                              console.log("存储优惠券成功"), console.log(e);
                            },
                          });
                      },
                      expressWayChange: function (e) {
                        console.log(e.detail.value);
                        for (
                          var a = this.data.orderInfo.expressWay,
                            o = e.detail.value,
                            r = "",
                            s = 0;
                          s < a.length;
                          s++
                        )
                          a[s].id == o && (r = a[s].name);
                        1 == o
                          ? t.errorTip(
                              this,
                              "请点击蓝字查看配送范围及价格",
                              2e3
                            )
                          : 2 == o &&
                            (this.data.storeArr || this.getLocation()),
                          this.setData({ expressWayId: o, expressWayname: r }),
                          console.log(this.data.expressWayname),
                          1 == o
                            ? (console.log("商家配送"), this.requestDelivery())
                            : this.getTotalprice();
                      },
                      getLocation: function (e) {
                        var a = this;
                        t.globalData.location
                          ? (a.setData(t.globalData.location), a.requestStore())
                          : (wx.showLoading({ title: "正在获取您的位置" }),
                            wx.getLocation({
                              success: function (e) {
                                console.log(e),
                                  a.setData({
                                    lat: e.latitude,
                                    lng: e.longitude,
                                  });
                                var o = { lat: e.latitude, lng: e.longitude };
                                (t.globalData.location = o), a.requestStore();
                              },
                              fail: function () {
                                wx.getSetting({
                                  success: function (e) {
                                    e.authSetting["scope.userLocation"]
                                      ? t.errorTip(
                                          a,
                                          "无法获取您的当前定位地址，请打开定位权限",
                                          2e3
                                        )
                                      : wx.openSetting({
                                          success: function (e) {
                                            (e.authSetting = {
                                              "scope.userLocation": !0,
                                            }),
                                              console.log(e.authSetting),
                                              a.requestStore();
                                          },
                                        });
                                  },
                                });
                              },
                              complete: function () {
                                wx.hideLoading();
                              },
                            }));
                      },
                      requestStore: function () {
                        var e = this,
                          a = {
                            map: "applet_get_receive_store_new",
                            lat: e.data.lat,
                            lng: e.data.lng,
                            tid: e.data.orderInfo.trade.tid,
                          };
                        console.log(a),
                          wx.showLoading({ title: "加载中" }),
                          wx.request({
                            url: t.globalData.requestUrl,
                            data: a,
                            success: function (a) {
                              if (200 == a.data.ec) {
                                var o = a.data.data;
                                if (
                                  (e.setData({ responseData: a.data.data }),
                                  console.log(a.data.data),
                                  e.dealStore(o),
                                  console.log(a.data.data),
                                  a.data.data.data[0].id > 0)
                                ) {
                                  for (
                                    var r = a.data.data,
                                      s = e.data.value,
                                      n = e.data.multiIndex,
                                      i = 0;
                                    i < r.data.length;
                                    i++
                                  )
                                    if (r.oneId == r.data[i].id) {
                                      (s[0] = i), (n[0] = i);
                                      for (
                                        var d = 0;
                                        d < r.data[i].submenu.length;
                                        d++
                                      )
                                        if (
                                          r.twoId == r.data[i].submenu[d].id
                                        ) {
                                          (s[1] = d), (n[1] = d);
                                          for (
                                            var l = 0;
                                            l <
                                            r.data[i].submenu[d].submenu.length;
                                            l++
                                          )
                                            r.threeId ==
                                              r.data[i].submenu[d].submenu[l]
                                                .id && ((s[2] = l), (n[2] = l));
                                        }
                                    }
                                  e.setData({
                                    value: s,
                                    receiveStore: r.threeId,
                                    multiIndex: n,
                                  });
                                } else
                                  e.setData({
                                    storeArr: a.data.data.data,
                                    storeIndex: 0,
                                    receiveStore: a.data.data.data[0].id,
                                  });
                              } else
                                console.log(a.data),
                                  t.errorTip(e, a.data.em, 2e3);
                            },
                            complete: function () {
                              wx.hideLoading();
                            },
                          });
                      },
                      defalueData: function (e) {
                        this.data.value;
                        for (
                          var t = this.data.multiIndex,
                            a = e,
                            o = this.data.multiArray,
                            r = [],
                            s = [],
                            n = [],
                            i = 0;
                          i < a.length;
                          i++
                        )
                          r[i] = { id: a[i].id, name: a[i].name };
                        for (i = 0; i < a[t[0]].submenu.length; i++)
                          (s[i] = {
                            id: a[t[0]].submenu[i].id,
                            name: a[t[0]].submenu[i].name,
                          }),
                            console.log(a[t[0]].submenu[i].id);
                        for (
                          i = 0;
                          i < a[t[0]].submenu[t[1]].submenu.length;
                          i++
                        )
                          n[i] = {
                            id: a[t[0]].submenu[t[1]].submenu[i].id,
                            name: a[t[0]].submenu[t[1]].submenu[i].name,
                          };
                        o.push(r),
                          o.push(s),
                          o.push(n),
                          console.log("multiArray", o),
                          this.setData({ storeArr: e, multiArray: o });
                      },
                      bindMultiPickerChange: function (e) {
                        console.log(
                          "picker发送选择改变，携带值为",
                          e.detail.value
                        );
                        var t = this.data.multiArray;
                        this.setData({
                          value: e.detail.value,
                          receiveStore: t[2][e.detail.value[2]].id,
                        }),
                          console.log(this.data.value),
                          console.log(this.data.receiveStore);
                      },
                      bindMultiPickerColumnChange: function (e) {
                        console.log(e.detail);
                        var t = this.data.value,
                          a = this.data.multiIndex,
                          o = this.data.storeArr,
                          r = this.data.multiArray;
                        if (0 == e.detail.column) {
                          var s = e.detail.value;
                          this.setData({
                            multiIndex: [s, 0, 0],
                            value: [s, 0, 0],
                          }),
                            console.log(this.data.multiArray);
                          for (
                            var n = [], i = [], d = 0;
                            d < o[s].submenu.length;
                            d++
                          )
                            n[d] = {
                              id: o[s].submenu[d].id,
                              name: o[s].submenu[d].name,
                            };
                          for (d = 0; d < o[s].submenu[0].submenu.length; d++)
                            i[d] = {
                              id: o[s].submenu[0].submenu[d].id,
                              name: o[s].submenu[0].submenu[d].name,
                            };
                          (r[1] = n),
                            (r[2] = i),
                            this.setData({ multiArray: r });
                        }
                        if (1 == e.detail.column) {
                          (s = e.detail.value), (a = this.data.multiIndex);
                          console.log(a),
                            (t[1] = s),
                            (t[2] = 0),
                            this.setData({ value: t }),
                            console.log(this.data.value);
                          for (
                            i = [], d = 0;
                            d < o[a[0]].submenu[s].submenu.length;
                            d++
                          )
                            i[d] = {
                              id: o[a[0]].submenu[s].submenu[d].id,
                              name: o[a[0]].submenu[s].submenu[d].name,
                            };
                          (r[2] = i), this.setData({ multiArray: r });
                        }
                        2 == e.detail.column &&
                          ((t[2] = e.detail.value), this.setData({ value: t }));
                      },
                      todeliveryArea: function () {
                        this.showAgreement();
                      },
                      showAgreement: function (e) {
                        this.setData({ isShowAgreement: !0 });
                      },
                      hideAgreement: function () {
                        this.setData({ isShowAgreement: !1 });
                      },
                      takeUserChange: function (e) {
                        this.setData({ takeUser: e.detail.value });
                      },
                      takeUsertelChange: function (e) {
                        this.setData({ takeUsertel: e.detail.value });
                      },
                      requestDelivery: function () {
                        var e = this,
                          a = e.data.orderInfo;
                        wx.request({
                          url: t.globalData.requestUrl,
                          data: {
                            map: "applet_shop_send_price",
                            tid: a.trade.tid,
                            addrid: a.address.id,
                          },
                          success: function (t) {
                            console.log(t.data),
                              200 == t.data.ec
                                ? (e.setData({
                                    needSum: t.data.data.needSum,
                                    deliveryMoney: t.data.data.price,
                                  }),
                                  e.getTotalprice())
                                : (console.log(t.data),
                                  e.setData({ payType: [] }));
                          },
                          complete: function () {
                            wx.hideLoading();
                          },
                        });
                      },
                      getTotalprice: function () {
                        var e = this.data.expressWayId,
                          t = parseFloat(this.data.totalMoney),
                          a = parseFloat(this.data.totalMoneyShow),
                          o = parseFloat(this.data.postTotal),
                          r = this.data.voucherInfo
                            ? this.data.voucherInfo
                            : "";
                        if (1 == e) {
                          var s = this.data.deliveryMoney;
                          this.data.needSum &&
                            (a = parseFloat(t) + parseFloat(s));
                        }
                        (2 == e && (a = t),
                        3 == e && (a = parseFloat(t) + o),
                        r && r.value) && (a -= parseFloat(r.value));
                        a <= 0 && (a = 0),
                          this.setData({ totalMoneyShow: a.toFixed(2) });
                      },
                      chooseAddress: function (e) {
                        var t = e.currentTarget.dataset.type;
                        console.log(t),
                          this.data.orderNew ||
                            wx.navigateTo({
                              url:
                                "/subpages/addressManage/addressManage?type=" +
                                t,
                            });
                      },
                      useVoucher: function () {
                        var e = this.data.orderInfo.coupon;
                        this.data.orderNew ||
                          (e.length > 0 &&
                            wx.navigateTo({
                              url: "/subpages0/useVoucher/useVoucher",
                            }));
                      },
                      payRadioChange: function (e) {
                        console.log(
                          "radio发生change事件，携带value值为：",
                          e.detail.value
                        );
                        for (
                          var t = this.data.payType, a = "", o = 0;
                          o < t.length;
                          o++
                        )
                          t[o].type == e.detail.value && (a = t[o].typeNote);
                        this.setData({
                          payWay: e.detail.value,
                          payTypeNotes: a,
                        });
                      },
                      noteChange: function (e) {
                        this.setData({ noteTxt: e.detail.value });
                      },
                      homeChange: function (e) {
                        this.setData({ homeTxt: e.detail.value });
                      },
                      bindDiningTableChange: function (e) {
                        console.log(
                          "picker发送选择改变，携带值为",
                          e.detail.value
                        ),
                          this.setData({ diningTableIndex: e.detail.value });
                      },
                      deleteRequestCart: function () {
                        var e = { map: "applet_cart_delete" };
                        wx.request({
                          url: t.globalData.requestUrl,
                          data: e,
                          success: function (e) {
                            console.log("清空购物车"), console.log(e.data);
                          },
                          complete: function () {
                            wx.hideLoading(), wx.stopPullDownRefresh();
                          },
                        });
                      },
                      confirmOrder: function () {
                        var e = this,
                          a = e.data.orderInfo,
                          o = (e.data.addressInfo, e.data.voucherInfo),
                          r =
                            (e.data.multiArray,
                            e.data.multiIndex,
                            { map: "applet_meal_create_order" });
                        if (
                          ((r.tid = a.trade.tid),
                          (r.homeid = t.globalData.tableId
                            ? t.globalData.tableId
                            : ""),
                          (r.home = t.globalData.tableName
                            ? t.globalData.tableName
                            : ""),
                          o && (r.yhqid = o.id),
                          a.fullAct &&
                            (r.actid = a.fullAct.id ? a.fullAct.id : ""),
                          a.newAct && (r.newid = a.newAct.id),
                          (r.payType = e.data.payWay),
                          (r.note = e.data.noteTxt),
                          (r.postType = parseInt(e.data.expressWayId)),
                          (r.postFee =
                            "包邮" == e.data.rule_desc &&
                            e.data.frLimit > 0 &&
                            e.data.totalMoneyShow >= e.data.frLimit
                              ? 0
                              : e.data.orderInfo.postTotal),
                          2 == r.postType)
                        ) {
                          e.data.storeIndex, e.data.storeArr;
                          if (
                            ((r.receiverName = e.data.takeUser
                              ? e.data.takeUser
                              : ""),
                            (r.receiverPhone = e.data.takeUsertel
                              ? e.data.takeUsertel
                              : ""),
                            (r.receiveStore = e.data.receiveStore
                              ? e.data.receiveStore
                              : ""),
                            "" == r.receiverName)
                          )
                            return void t.errorTip(e, "请输入取货人姓名", 2e3);
                          if (!r.receiverPhone)
                            return void t.errorTip(
                              e,
                              "请输入电话或手机号",
                              2e3
                            );
                          if (!r.receiveStore)
                            return void t.errorTip(e, "请选择自取门店", 2e3);
                          wx.setStorageSync("receiverNameW", r.receiverName),
                            wx.setStorageSync(
                              "receiverPhoneW",
                              r.receiverPhone
                            );
                          var s = {
                            name: r.receiverName,
                            tel: r.receiverPhone,
                            id: r.receiveStore,
                          };
                          wx.setStorageSync("receiverUser", s);
                        } else if (
                          (e.data.addressInfo.id
                            ? (r.addrid = e.data.addressInfo.id)
                            : (r.addrid = ""),
                          !r.addrid)
                        )
                          return void t.errorTip(e, "请选择收货地址", 2e3);
                        if (
                          (console.log("123123211231", r),
                          console.log(e.data),
                          1 == r.postType && !e.data.needSum)
                        )
                          return (
                            console.log(1111),
                            void t.errorTip(e, e.data.deliveryMoney, 2e3)
                          );
                        console.log(r),
                          "余额支付" == e.data.payTypeNotes
                            ? wx.showModal({
                                content: "确认使用余额支付订单",
                                complete: function (t) {
                                  t.confirm && e.requestConfirmOrder(r);
                                },
                              })
                            : e.requestConfirmOrder(r);
                      },
                      requestConfirmOrder: function (e) {
                        var a = this;
                        wx.showLoading({ title: "正在加载", mask: !0 }),
                          wx.request({
                            url: t.globalData.requestUrl,
                            data: e,
                            success: function (e) {
                              (console.log(e.data.data), 200 == e.data.ec)
                                ? (a.setData({ orderNew: e.data.data }),
                                  a.deleteRequestCart(),
                                  1 == a.data.payWay
                                    ? a.orderPay()
                                    : wx.redirectTo({
                                        url:
                                          "../shoporderDetail/shoporderDetail?orderid=" +
                                          a.data.orderInfo.trade.tid,
                                      }))
                                : t.errorTip(a, e.data.em, 2e3);
                            },
                            complete: function () {
                              wx.hideLoading(), wx.stopPullDownRefresh();
                            },
                          });
                      },
                      bindPickerChange: function (e) {
                        console.log(
                          "picker发送选择改变，携带值为",
                          e.detail.value
                        ),
                          this.setData({ index: e.detail.value });
                      },
                      makeCall: function () {
                        t.makeCall();
                      },
                      orderPay: function (e) {
                        var a = this,
                          o = { map: "applet_order_pay" };
                        (o.tid = a.data.orderInfo.trade.tid),
                          wx.hideToast(),
                          console.log(
                            t.globalData.requestUrl +
                              "&map=applet_order_pay&tid=" +
                              o.tid
                          ),
                          wx.showToast({
                            title: "加载中",
                            icon: "loading",
                            mask: !0,
                            duration: 1e3,
                          }),
                          wx.request({
                            url: t.globalData.requestUrl,
                            data: o,
                            success: function (e) {
                              if (200 == e.data.ec) {
                                console.log(e.data.data);
                                var r = e.data.data;
                                t.commonRequestPayment(r).then(
                                  function (e) {
                                    wx.showLoading({ title: "加载中" }),
                                      setTimeout(function () {
                                        wx.hideLoading(),
                                          wx.redirectTo({
                                            url:
                                              "../shoporderDetail/shoporderDetail?orderid=" +
                                              o.tid,
                                          });
                                      }, 1e3);
                                  },
                                  function (e) {
                                    console.log(e);
                                  }
                                );
                              } else t.errorTip(a, e.data.em, 2e3);
                            },
                            complete: function () {
                              wx.hideToast();
                            },
                          });
                      },
                    },
                    "bindMultiPickerChange",
                    function (e) {
                      console.log(
                        "picker发送选择改变，携带值为",
                        e.detail.value
                      ),
                        this.setData({ multiIndex: e.detail.value });
                      var t = this.data.multiArray,
                        a = this.data.multiIndex;
                      console.log("当前选择时间"), console.log(t[1][a[1]]);
                    }
                  ),
                  "getNowTime",
                  function () {
                    var e = new Array("日", "一", "二", "三", "四", "五", "六"),
                      t = Date.parse(new Date());
                    (t /= 1e3), console.log("当前时间戳为：" + t);
                    var a = new Date(1e3 * t),
                      o =
                        (a.getFullYear(),
                        a.getMonth() + 1 < 10 ? a.getMonth() : a.getMonth(),
                        new Date().getDay());
                    a.getDate(),
                      a.getDate(),
                      a.getHours(),
                      a.getMinutes(),
                      a.getSeconds();
                    return ["今天(周" + e[o] + ")"];
                  }
                ),
                "isShowSelect",
                function () {
                  this.setData({ modelShow: !0 });
                }
              ),
              "bindChange",
              function (e) {
                console.log("选择时间", e);
                var t = e.detail.value[0],
                  a = e.detail.value[1],
                  o = this.data.storeData[t].submenu,
                  r = [];
                if ((t > 0 && a > o.length - 1 && (a = 0), t > 0)) {
                  if (0 == a)
                    this.data.storeData[t].submenu.forEach(function (e) {
                      e.submenu &&
                        e.submenu.length > 0 &&
                        e.submenu.forEach(function (e) {
                          r.push(e),
                            r.sort(function (e, t) {
                              return e.distance - t.distance;
                            });
                        });
                    }),
                      this.setData({ storeArr: r });
                  if (a > 0) {
                    var s = this.data.storeData[t].submenu[a].submenu;
                    console.log(s),
                      s.forEach(function (e) {
                        r.push(e),
                          r.sort(function (e, t) {
                            return e.distance - t.distance;
                          });
                      }),
                      this.setData({ storeArr: r });
                  }
                }
                0 == t &&
                  ((o = [{ id: "1", name: "请选择", submenu: [] }]),
                  this.sumStore(this.data.storeData)),
                  this.setData({ submenu: o });
              }
            ),
            "cancleModel",
            function () {
              this.setData({ modelShow: !1 }),
                this.dealStore(this.data.responseData);
            }
          ),
          "findStoreAddress",
          function (e) {
            var t = this;
            this.data.responseData.data.forEach(function (a) {
              a.submenu.forEach(function (o) {
                o.submenu.forEach(function (r) {
                  r.id == e &&
                    t.setData({
                      city: a.name,
                      area: o.name,
                      storeName: r.name,
                    });
                });
              });
            });
          }
        ),
        "sumStore",
        function (e) {
          var t = [];
          e.forEach(function (e) {
            e.submenu &&
              e.submenu.length > 0 &&
              e.submenu.forEach(function (e) {
                e.submenu &&
                  e.submenu.length > 0 &&
                  e.submenu.forEach(function (e) {
                    t.push(e),
                      t.sort(function (e, t) {
                        return e.distance - t.distance;
                      });
                  });
              });
          }),
            this.setData({ storeArr: t });
        }
      ),
      "dealStore",
      function (e) {
        console.log(e);
        var t = e.data,
          a = e.threeId,
          o = [],
          r = { id: "1", name: "请选择", submenu: [] };
        o.push(r),
          "请选择" != t[0].name &&
            (t.unshift(r),
            t.forEach(function (e) {
              e.submenu && e.submenu.length > 0 && e.submenu.unshift(r);
            })),
          this.sumStore(t),
          this.data.city ||
            this.data.storeId ||
            (wx.getStorageSync("receiverUser").id &&
              (a = wx.getStorageSync("receiverUser").id),
            this.findStoreAddress(a)),
          console.log(t),
          this.setData({ storeData: t, submenu: o, receiveStore: a });
      }
    ),
    "confirmStore",
    function (e) {
      var t = e.currentTarget.dataset.id;
      console.log(t),
        this.findStoreAddress(t),
        this.cancleModel(),
        1 == this.data.storeGoodsLimit && this.selectStore(),
        this.setData({ storeId: t, receiveStore: t });
    }
  )
);
