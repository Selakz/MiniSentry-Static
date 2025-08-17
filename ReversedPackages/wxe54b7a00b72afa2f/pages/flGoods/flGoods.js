var t = require("../../@babel/runtime/helpers/defineProperty"),
  a = require("../../utils/request.js"),
  o = getApp();
Page({
  data: {
    showLoading: !0,
    noMoretip: !1,
    page: 0,
    isShowFormat: !1,
    secondIndex: 0,
    goodArray: [],
    isShowCart: !1,
  },
  onLoad: function (t) {
    var a = this;
    t && t.id && this.setData({ categoryId: t.id }),
      o.setNavColor(a),
      o.globalData.plumSession
        ? wx.getStorage({
            key: "switchTabParams",
            success: function (t) {
              console.log(t),
                t.data.categoryId &&
                  (a.setData({
                    curGoodFl: t.data.secondCategoryId,
                    categoryId: t.data.categoryId,
                  }),
                  a.initFunction());
            },
            fail: function (t) {
              a.initFunction();
            },
          })
        : (o.plumSessionCallback = function (t) {
            wx.getStorage({
              key: "switchTabParams",
              success: function (t) {
                console.log(t),
                  t.data.categoryId &&
                    (a.setData({
                      curGoodFl: t.data.secondCategoryId,
                      categoryId: t.data.categoryId,
                    }),
                    a.initFunction());
              },
              fail: function (t) {
                a.initFunction();
              },
            });
          });
  },
  onShareAppMessage: function () {
    return {
      title: "分类商品",
      path: "/pages/flGoods/flGoods?mid=" + o.globalData.userInfo.mid,
    };
  },
  numChange: function (t) {
    var a = t.currentTarget.dataset.mealid;
    console.log(a);
    var o = t.detail.value;
    (o = (o = o.replace(/\D/g, "")).replace(/^[0]+/, "")),
      this.data.cartList.forEach(function (t) {
        t.mealId == a && (t.mealNum = "" == o ? 0 : o < 0 ? 1 : o);
      }),
      this.setData({ cartList: this.data.cartList }),
      console.log(this.data.cartList);
  },
  initFunction: function () {
    o.setNavColor(this), this.requestGoodFl(), this.requestCart();
  },
  onShow: function () {
    if (
      (this.setData({
        storePrice: o.globalData.storePrice,
        globalColor: o.globalData.globalColor,
      }),
      wx.getStorageSync("goodNum"))
    )
      for (
        var a = this.data.goodsList ? this.data.goodsList : [], e = 0;
        e < a.length;
        e++
      )
        for (var r = 0; r < a[e].length; r++) {
          var s = wx.getStorageSync("goodNum");
          if (a[e][r].id == s.id) {
            this.setData(
              t(
                {},
                "goodsList[".concat(e, "][").concat(r, "].cartNum"),
                s.cartNum
              )
            ),
              wx.removeStorageSync("goodNum");
            break;
          }
        }
  },
  openSearch: function () {
    wx.navigateTo({ url: "/subpages/searchGood/searchGood" });
  },
  toggleChange: function (t) {
    var a = t.currentTarget.dataset.categoryid;
    t.currentTarget.dataset.model && this.setData({ modelShow: !1 }),
      this.setData({
        categoryId: a,
        toViewCategoryId: "category" + a,
        goodsList: [],
        goodArray: [],
        curGoodFl: "",
        page: 0,
        noMoretip: !1,
        showLoading: !0,
        secondIndex: 0,
      }),
      this.requestGoodFl();
  },
  openModel: function () {
    this.setData({ modelShow: !0 });
  },
  closeModel: function () {
    this.setData({ modelShow: !1 });
  },
  toggleGoodfl: function (t) {
    var a = t.target.dataset.id,
      o = t.target.dataset.index,
      e = this.data.goodArray,
      r = e[o].page,
      s = e[o].noMoretip,
      d = e[o].showLoading,
      i = e[o].hasGoods;
    this.setData({
      showLoading: d,
      noMoretip: s,
      page: r,
      goodsList: [],
      curGoodFl: a,
      flintoView: "leftfl" + a,
      secondIndex: o,
    }),
      i
        ? this.setData({ goodsList: e[o].goodList })
        : this.requestGoodFl("two");
  },
  requestGoodFl: function (e) {
    var r = (c = this).data.page,
      s = c.data.goodArray,
      d = c.data.secondIndex;
    console.log("请求接口");
    var i = c.data.categoryId ? c.data.categoryId : "",
      n = c.data.curGoodFl ? c.data.curGoodFl : "",
      c = this,
      l = { map: "applet_mall_category_goodsList_new" };
    (l.cate = i),
      (l.secondCate = n),
      (l.page = r),
      (l.independent = 1),
      console.log(l),
      (0, a.request)({
        data: l,
        noTip: !0,
        pointer: { page: this, fname: "requestGoodFl" },
      })
        .then(function (a) {
          console.log("测试封装requst", a.data.data);
          var l = a.data.data;
          c.setData({ goodsFlList: l }),
            i ||
              (l.category.length > 0 &&
                c.setData({
                  categoryId: l.category[0].id,
                  toViewCategoryId: "category" + l.category[0].id,
                }));
          var g = o.splitPublicPrice(l.goods, "price");
          if (e || n) {
            if (l.secondCategory.length > 0) {
              for (var u = 0; u < l.secondCategory.length; u++) {
                ((m = {}).id = l.secondCategory[u].id),
                  (m.hasGoods = !1),
                  (m.page = 0),
                  (m.noMoretip = !1),
                  (m.showLoading = !0),
                  (m.goodList = []),
                  s.push(m);
              }
              c.setData({
                curGoodFl: c.data.secondCategoryId,
                flintoView: "leftfl" + c.data.secondCategoryId,
                goodArray: s,
              }),
                console.log(c.data.goodArray);
            }
          } else if (
            (console.log("默认第一条数据"), l.secondCategory.length > 0)
          ) {
            for (var h = 0; h < l.secondCategory.length; h++) {
              var m;
              ((m = {}).id = l.secondCategory[h].id),
                (m.hasGoods = !1),
                (m.page = 0),
                (m.noMoretip = !1),
                (m.showLoading = !0),
                (m.goodList = []),
                s.push(m);
            }
            c.setData({
              curGoodFl: l.secondCategory[0].id,
              flintoView: "leftfl" + l.secondCategory[0].id,
              goodArray: s,
            }),
              console.log(c.data.goodArray);
          }
          var f = g.length;
          0 == r && c.setData({ goodsList: null });
          var p = (c.data.goodsList ? c.data.goodsList : []).length;
          s && s.length > 0
            ? ((s[d].page = r),
              (s[d].hasGoods = !0),
              g.length > 0
                ? (s[d].goodList.push(g),
                  c.setData(t({}, "goodsList[".concat(p, "]"), g)))
                : 0 == r && c.setData({ goodsList: [] }),
              f < 10 &&
                ((s[d].noMoretip = !0),
                (s[d].showLoading = !1),
                c.setData({ noMoretip: !0, showLoading: !1 })),
              c.setData({ goodArray: s }),
              console.log(c.data.goodArray))
            : c.setData({ goodsList: [], noMoretip: !1, showLoading: !1 });
        })
        .catch(function (t) {
          console.log(t);
        });
  },
  onPullDownRefresh: function () {
    var t = this.data.categoryId,
      a = this.data.curGoodFl,
      o = this.data.goodArray,
      e = this.data.secondIndex;
    (o[e].page = 0),
      (o[e].noMoretip = !1),
      (o[e].showLoading = !0),
      (o[e].goodList = []),
      this.setData({
        page: 0,
        noMoretip: !1,
        showLoading: !0,
        categoryId: t,
        curGoodFl: a,
        goodArray: o,
      }),
      this.requestGoodFl(),
      console.log("下拉刷新");
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.goodArray,
      a = this.data.secondIndex,
      o = t[a].page,
      e = t[a].noMoretip,
      r = this.data.categoryId,
      s = this.data.curGoodFl;
    o++,
      console.log(o),
      this.setData({ page: o, categoryId: r, curGoodFl: s }),
      e ? console.log("已完成或正在加载") : this.requestGoodFl("two");
  },
  openGoodDetail: function (t) {
    var a = t.currentTarget.dataset.id;
    wx.navigateTo({ url: "/pages/orderMealDetail/orderMealDetail?id=" });
  },
  goodNumCount: function (t) {
    var a = this.data.goodsList,
      o = t.target.dataset,
      e = o.id,
      r = o.num,
      s = o.type;
    console.log(s),
      "add" == s && r++,
      "sub" == s && (console.log("减少商品"), r > 0 && r--);
    for (var d = 0; d < a.length; d++)
      a[d].id == e && ((a[d].cartNum = r), this.setData({ goodsList: a }));
    this.addRequestCart(e, r);
  },
  addRequestCart: function (t, a) {
    var e = this,
      r = { map: "applet_add_cart" };
    (r.gid = t),
      (r.gfid = ""),
      (r.num = a),
      console.log(a),
      console.log(r),
      wx.request({
        url: o.globalData.requestUrl,
        data: r,
        success: function (t) {
          if (
            (console.log("修改购物车数量"),
            console.log(t.data),
            200 == t.data.ec)
          ) {
            t.data.data.cartNum;
            o.errorTip(e, t.data.data.msg, 2e3);
          } else o.errorTip(e, t.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  addminusCart: function (t) {
    var a = this.data.goodsList,
      e = t.target.dataset;
    console.log(t), console.log(e);
    var r = e.type,
      s = e.listindex,
      d = e.goodindex,
      i = a[s][d].hasFormat,
      n = a[s][d].id,
      c = a[s][d].cartNum,
      l = a[s][d].stock,
      g = a[s][d].leastBuy ? a[s][d].leastBuy : 0,
      u = !1;
    if (i) {
      if ("add" == r) {
        var h = t.currentTarget.dataset.formattype;
        if (1 == h) {
          var m = t.currentTarget.dataset.curgood;
          return (
            this.setData({
              curgood: m,
              isShowFormat: !0,
              listIndex: s,
              goodIndex: d,
            }),
            void console.log(this.data.curgood)
          );
        }
        if (2 == h)
          return void o.errorTip(this, "多规格商品请到商品详情添加购物车", 2e3);
      } else if ("minus" == r)
        return void o.errorTip(this, "规格商品请到购物车操作", 2e3);
    } else if ("add" == r) {
      if (
        (g > 1 && c < g ? ((c = g), (u = !0)) : ((u = !1), c++), l > 0 && c > l)
      )
        return void o.errorTip(this, "库存不足", 2e3);
    } else {
      if (c <= 0) return;
      g > 1 && c == g ? ((u = !0), (c = 0)) : ((u = !1), c--);
    }
    var f = { gid: n, gfid: "", num: c, type: r, isLeastBuy: u };
    this.setData({ curgoodCart: f, listIndex: s, goodIndex: d }),
      this.requestAddminucart(),
      console.log(f);
  },
  confirmAddcart: function (t) {
    var a = t.currentTarget.dataset.gid,
      e = t.currentTarget.dataset.cartnum;
    console.log(e);
    var r = t.currentTarget.dataset.formatid;
    if (r) {
      var s = { gid: a, gfid: r, num: ++e, type: "add", isLeastBuy: !1 };
      this.setData({ curgoodCart: s }),
        console.log(s),
        this.requestAddminucart();
    } else o.errorTip(this, "请选择商品规格", 2e3);
  },
  hideFormat: function () {
    this.setData({ isShowFormat: !1 });
  },
  toggleFormat: function (t) {
    var a = t.currentTarget.dataset.curformat;
    this.setData({ curChooseFormat: a }),
      console.log(this.data.curChooseFormat);
  },
  requestAddminucart: function () {
    var a,
      e,
      r = this,
      s = r.data.curgoodCart,
      d = s.isLeastBuy;
    "add" == s.type
      ? d
        ? ((a = 0), (e = s.num))
        : ((a = 1), (e = 1))
      : ((a = 0), (e = s.num));
    var i = {
      map: "applet_add_cart",
      gid: s.gid,
      gfid: s.gfid,
      num: e,
      checkStock: 1,
      add: a,
    };
    wx.showLoading({ title: "加载中" }),
      wx.request({
        url: o.globalData.requestUrl,
        data: i,
        success: function (a) {
          if ((console.log(a.data), 200 == a.data.ec)) {
            var n = r.data.goodsList,
              c = r.data.listIndex,
              l = r.data.goodIndex;
            console.log(c), console.log(l);
            var g = n[c][l].cartNum;
            d ? (g = e) : 1 == i.add ? g++ : g--,
              r.setData(
                t(
                  t({}, "goodsList[".concat(c, "][").concat(l, "].cartNum"), g),
                  "isShowFormat",
                  !1
                )
              ),
              o.errorTip(r, a.data.data.msg, 2e3);
            var u = n[c][l].newMemberStock;
            1 == n[c][l].newMember &&
              n[c][l].cartNum > u &&
              o.errorTip(r, "新人专享：大于限购数量时恢复原价", 3e3),
              r.dealCartList(i.gid, i.gfid, i.num, s.type);
          } else o.errorTip(r, a.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(), r.setData({ isloading: !1, curChooseFormat: "" });
        },
      });
  },
  setBootomWrapH: function () {
    var t = this,
      a = wx.createSelectorQuery();
    wx.getSystemInfo({
      success: function (o) {
        a.select("#tabWrap")
          .boundingClientRect(function (a) {
            var e = o.windowHeight - a.height;
            t.setData({ bootomWrapH: e });
          })
          .exec();
      },
    });
  },
  dealCartList: function (t, a, o, e) {
    console.log("处理购物车", t, a, o);
    var r = this.data,
      s = r.goodsList,
      d = r.cartList,
      i = r.listIndex,
      n = r.goodIndex,
      c = !1,
      l = 0;
    if (s.length > 0 && a)
      for (var g = 0; g < s.length; g++)
        for (var u = 0; u < s[g].length; u++)
          if (s[g][u].id == t)
            for (var h in s[g][u].format) s[g][u].format[h].id == a && (l = h);
    for (var m in d)
      a
        ? d[m].formatId == a &&
          d[m].mealId == t &&
          ("add" == e
            ? (d[m].mealNum += Number(o))
            : (d[m].mealNum--, d[m].mealNum <= 0 && d.splice(m, 1)),
          (c = !0),
          console.log("购物车中已存在"))
        : d[m].mealId == t &&
          ("add" == e
            ? (d[m].mealNum += Number(o))
            : (d[m].mealNum--, d[m].mealNum <= 0 && d.splice(m, 1)),
          (c = !0),
          console.log("购物车中已存在"));
    if (!c) {
      var f = {};
      (f.mealId = t),
        (f.mealName = s[i][n].name),
        (f.formatId = a || ""),
        (f.formatName = a ? s[i][n].format[l].name : ""),
        (f.mealPrice = a ? s[i][n].format[l].price : s[i][n].price),
        (f.mealNum = o),
        d.push(f);
    }
    this.setData({
      cartList: d,
      isShowCart:
        !(this.data.isShowCart && d.length <= 0) && this.data.isShowCart,
    }),
      this.getCartMealNum();
  },
  changeMealNum: function (t) {
    var a = t.currentTarget.dataset,
      o = a.mealflid,
      e = a.formatid,
      r = void 0 === e ? "" : e,
      s = a.type,
      d = a.index,
      i = this.data,
      n = i.goodsList,
      c = 0,
      l = 0,
      g = i.cartList[d].mealNum;
    if (n.length > 0)
      for (var u = 0; u < n.length; u++)
        for (var h = 0; h < n[u].length; h++)
          if (n[u][h].id == o) {
            (c = u), (l = h);
            break;
          }
    "add" == s ? (g = 1) : (g -= 1);
    var m = { gid: o, gfid: r, num: g, type: s, isLeastBuy: 0 };
    this.setData({ curgoodCart: m, listIndex: c, goodIndex: l }),
      this.requestAddminucart();
  },
  requestCart: function () {
    var t = this;
    console.log("请求购物车"),
      wx.request({
        url: o.globalData.requestUrl,
        data: { map: "applet_meal_cart_list" },
        success: function (a) {
          console.log(a.data),
            200 == a.data.ec
              ? t.setData({ cartList: a.data.data })
              : t.setData({ cartList: [] }),
            t.getCartMealNum();
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  getCartMealNum: function () {
    var t = this.data.cartList;
    console.log(t);
    var a = 0,
      o = 0;
    for (var e in t)
      (a += parseInt(t[e].mealNum)),
        (o += parseFloat(t[e].mealPrice * t[e].mealNum));
    (o = o.toFixed(2)), this.setData({ cartSumNum: a, sumPrice: o });
  },
  showCart: function () {
    var t = this.data.isShowCart;
    console.log(!t),
      this.data.cartList.length > 0 && this.setData({ isShowCart: !t }),
      console.log(this.data.isShowCart);
  },
  hideCart: function () {
    this.setData({ isShowCart: !1 });
  },
  clearCart: function () {
    var a = this,
      o = a.data.goodsList;
    wx.showModal({
      title: "提示",
      content: "确定要清空购物车吗？",
      success: function (e) {
        if (e.confirm) {
          for (var r in o)
            for (var s in o[r])
              a.setData(
                t({}, "goodsList[".concat(r, "][").concat(s, "].cartNum"), 0)
              );
          a.deleteRequestCart();
        }
      },
    });
  },
  deleteRequestCart: function () {
    var t = this;
    wx.request({
      url: o.globalData.requestUrl,
      data: { map: "applet_cart_delete" },
      success: function (a) {
        console.log("删除购物车"),
          console.log(a.data),
          200 == a.data.ec
            ? (t.setData({ cartList: [], isShowCart: !1 }), t.getCartMealNum())
            : o.errorTip(t, a.data.em, 2e3);
      },
      complete: function () {
        wx.hideLoading(), wx.stopPullDownRefresh();
      },
    });
  },
  submitOrder: function (t) {
    try {
      wx.removeStorageSync("voucherInfo"), wx.removeStorageSync("addressInfo");
    } catch (t) {}
    var a = this,
      e = a.data.orderMealType ? a.data.orderMealType : 2,
      r = a.data.cartList,
      s = { map: "applet_meal_create_trade" };
    s.type = e;
    var d = [];
    for (var i in r) {
      var n = {};
      (n.gid = r[i].mealId),
        (n.gfid = r[i].formatId),
        (n.num = r[i].mealNum),
        d.push(n);
    }
    (s.buys = d),
      console.log(s),
      wx.request({
        url: o.globalData.requestUrl,
        data: s,
        success: function (t) {
          console.log(t.data),
            200 == t.data.ec
              ? wx.setStorage({
                  key: "cartOrder",
                  data: t.data.data,
                  success: function () {
                    wx.navigateTo({
                      url: "/pages/submitOrder/submitOrder?type=",
                    });
                  },
                })
              : o.errorTip(a, t.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
});
