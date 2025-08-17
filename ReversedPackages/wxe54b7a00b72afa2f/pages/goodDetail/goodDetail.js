var a = getApp(),
  t = require("../../behaviors/getuser-behavior");
Page({
  behaviors: [t],
  data: {
    curSlideIndex: 0,
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
    format: [],
    specificationId: "",
    timerYmd: "",
    indexdayStock: 0,
  },
  onLoad: function (t) {
    var e = this;
    if (
      (console.log(a.globalData.appid),
      "wx4d2f0c2232ff9c5e" == a.globalData.appid &&
        e.setData({ NavTitle: "项目详情" }),
      t)
    ) {
      if (t.scene) {
        var i = decodeURIComponent(t.scene).split("&");
        console.log(i);
        for (var o = {}, d = 0; d < i.length; d++) {
          var s = i[d].split("=");
          o[s[0]] = s[1];
        }
        t = o;
      }
      if (t.id) {
        var r = t.id;
        e.setData({ id: r });
      }
    }
    e.setData({
      customerService: a.globalData.customerService,
      slient: a.globalData.slient,
    }),
      t.eid && (console.log("专家id" + t.eid), e.setData({ eid: t.eid })),
      a.globalData.plumSession
        ? e.initFunction()
        : (a.plumSessionCallback = function (a) {
            e.initFunction();
          });
  },
  initFunction: function () {
    a.contactData(this), this.requestDetail(), this.requestComment();
  },
  onShow: function () {
    a.setNavtitle("产品详情");
  },
  onUnload: function () {
    clearInterval(this.data.intervarID);
  },
  timerChange: function (a) {
    console.log(a),
      this.setData({
        timerYmd: a.currentTarget.dataset.item.Ymd,
        format: a.currentTarget.dataset.item.format,
        specificationId:
          a.currentTarget.dataset.item.format.length > 0
            ? a.currentTarget.dataset.item.format[0].id
            : "",
        indexdayStock: a.currentTarget.dataset.index,
      }),
      a.currentTarget.dataset.item.format.length > 0 &&
        this.setData({
          "detailInfo.stock": a.currentTarget.dataset.item.format[0].stock,
        });
  },
  specificationChange: function (a) {
    console.log(a),
      this.setData({
        marketValue: a.currentTarget.dataset.oriprice,
        "curFormat.price": a.currentTarget.dataset.price,
        specificationId: a.currentTarget.dataset.specificationid,
        "detailInfo.stock": a.currentTarget.dataset.stock,
      });
  },
  requestDetail: function () {
    var t = this,
      e = t.data.id;
    wx.showLoading({ title: "加载中" }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_cake_good_detail", gid: e },
        success: function (a) {
          if ((console.log(a.data), 200 == a.data.ec)) {
            var e = { stock: a.data.data.stock, price: a.data.data.price };
            a.data.data.hasFormat && (e = a.data.data.format[0]);
            var i = a.data.data.has_seckill;
            t.setData({
              detailInfo: a.data.data,
              timerYmd:
                a.data.data.dayList.length > 0
                  ? a.data.data.dayList[0].Ymd
                  : "",
              seckill: a.data.data.has_seckill,
              curFormat: e,
              format:
                a.data.data.dayList.length > 0
                  ? a.data.data.dayList[0].format
                  : [],
              specificationId:
                a.data.data.dayList.length > 0 &&
                a.data.data.dayList[0].format.length > 0
                  ? a.data.data.dayList[0].format[0].id
                  : "",
            }),
              0 === a.data.data.dayList.length &&
                a.data.data.format.length > 0 &&
                t.setData({
                  format: a.data.data.format,
                  specificationId: a.data.data.format[0].id,
                  "curFormat.price": a.data.data.format[0].price,
                  "detailInfo.stock": a.data.data.format[0].stock,
                }),
              a.data.data.dayList.length > 0 &&
                a.data.data.dayList[0].format.length > 0 &&
                t.setData({
                  "detailInfo.stock": a.data.data.dayList[0].format[0].stock,
                }),
              a.data.data.video &&
                t.setData({ video: a.data.data.video, videoShow: !0 }),
              1 == i
                ? (t.setData({ seckillName: a.data.data.limit.name }),
                  t.countDjs())
                : (!a.data.data.activityStart && !a.data.data.activityEnd) ||
                  (1 != a.data.data.activityState.state &&
                    2 != a.data.data.activityState.state)
                ? clearInterval(t.data.intervarID)
                : t.countDjs(),
              console.log(t.data.detailInfo);
            var o = {
              title: t.data.detailInfo.name,
              path: "/pages/goodDetail/goodDetail?id=" + t.data.detailInfo.id,
              img: t.data.detailInfo.cover,
            };
            t.setData({ sendMessage: o });
          }
        },
        complete: function () {
          wx.hideLoading();
        },
      });
  },
  countDjs: function () {
    var a = this,
      t = a.data.detailInfo,
      e = 0,
      i = 0;
    1 == t.has_seckill
      ? ((i = 1e3 * t.limit.endTime), (e = 1e3 * t.limit.startTime))
      : (t.activityStart || t.activityEnd) &&
        ((i = new Date(t.activityEnd).getTime()),
        (e = new Date(t.activityStart).getTime()));
    var o = new Date(),
      d = e - o,
      s = i - o;
    d > 0
      ? (a.setData({ start: "开始" }), a.djs(d))
      : (a.setData({ start: "结束" }), a.djs(s)),
      (a.data.intervarID = setInterval(function () {
        var t = new Date(),
          o = e - t,
          d = i - t;
        o > 0
          ? (a.setData({ start: "开始" }), a.djs(o))
          : (a.setData({ start: "结束" }), a.djs(d));
      }, 1e3));
  },
  djs: function (a) {
    var t = a;
    if ((this.setData({ leftTime: t }), t > 0)) {
      var e = parseInt(t / 1e3 / 60 / 60 / 24, 10),
        i = parseInt((t / 1e3 / 60 / 60) % 24, 10),
        o = parseInt((t / 1e3 / 60) % 60, 10),
        d = parseInt((t / 1e3) % 60, 10);
      (e = e < 10 ? "0" + e : e),
        (i = i < 10 ? "0" + i : i),
        (o = o < 10 ? "0" + o : o),
        (d = d < 10 ? "0" + d : d),
        this.setData({ days: e, hours: i, minutes: o, seconds: d }),
        "00" == e &&
          "00" == i &&
          "00" == o &&
          "00" == d &&
          clearInterval(this.data.intervarID);
    } else
      this.setData({ days: "00", hours: "00", minutes: "00", seconds: "00" }),
        clearInterval(this.data.intervarID);
  },
  addCollect: function () {
    var t = this,
      e = t.data.id,
      i = t.data.detailInfo;
    wx.showLoading({ title: "加载中", mask: !0 }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_collection_good", gid: e },
        success: function (e) {
          console.log(e.data),
            200 == e.data.ec
              ? (a.errorTip(t, e.data.data.msg, 2e3),
                (i.isCollect = e.data.data.status),
                t.setData({ detailInfo: i }))
              : (console.log(e.data), a.errorTip(t, e.data.em, 2e3));
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  requestComment: function (t) {
    var e = this,
      i = e.data.id;
    e.data.detailInfo || wx.showLoading({ title: "加载中" }),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_goods_comment_list", gid: i },
        success: function (a) {
          200 == a.data.ec
            ? (console.log(a.data.data),
              e.setData({
                commentNum: a.data.data.total,
                commentList: a.data.data.list,
              }),
              console.log(e.data.commentList))
            : console.log(a.data);
        },
        complete: function () {
          e.data.detailInfo || wx.hideLoading();
        },
      });
  },
  toggleFormat: function (a) {
    var t = a.currentTarget.dataset.format;
    this.setData({ curFormat: t });
  },
  dotsChange: function (a) {
    this.setData({ curSlideIndex: a.detail.current });
  },
  toCommentList: function () {
    var a = this.data.commentNum,
      t = this.data.id;
    a > 0 &&
      wx.navigateTo({ url: "/pages/commentList/commentList?goodid=" + t });
  },
  peiviewImg: function (a) {
    var t = a.currentTarget.dataset.curimg,
      e = a.currentTarget.dataset.imgs;
    wx.previewImage({ current: t, urls: e });
  },
  toAppointment: function (a) {
    var t = this.data.detailInfo,
      e = this.data.specificationId,
      i = {
        gfid: this.data.specificationId,
        selectDay: this.data.timerYmd,
        map: "applet_reservation_create_trade",
      };
    this.data.eid && (i.eid = this.data.eid);
    var o = [],
      d = {};
    (d.gid = t.id),
      (d.num = 1),
      (d.gfid = e),
      o.push(d),
      (i.buys = o),
      console.log(i),
      this.createOrder(i);
  },
  createOrder: function (t) {
    var e = this;
    wx.showLoading({ title: "加载中" }),
      wx.request({
        url: a.globalData.requestUrl,
        data: t,
        success: function (t) {
          if (200 == t.data.ec) {
            console.log(t.data.data);
            var i = t.data.data;
            i.remarkExtra.forEach(function (a) {
              a.options &&
                (a.options.length > 5
                  ? (a.statusShow = !0)
                  : (a.statusShow = !1));
            }),
              wx.setStorage({
                key: "tradeInfo",
                data: i,
                success: function () {
                  console.log(e.data.detailInfo);
                  var a = e.data.detailInfo.limit
                      ? e.data.detailInfo.limit.id
                      : "",
                    t = e.data.curFormat ? e.data.curFormat.id : "";
                  wx.navigateTo({
                    url:
                      "/pages/appointment/appointment?limitId=" +
                      a +
                      "&gfid=" +
                      t +
                      "&timerYmd=" +
                      e.data.timerYmd,
                  });
                },
              });
          } else console.log(t.data), a.errorTip(e, t.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading();
        },
      });
  },
  toWebview: function (a) {
    var t = a.currentTarget.dataset.vrurl,
      e = a.currentTarget.dataset.cover,
      i = a.currentTarget.dataset.title,
      o = { vrurl: t, cover: e || "", title: i || "" };
    wx.setStorage({
      key: "webviewUrl",
      data: o,
      success: function () {
        wx.navigateTo({ url: "/pages/commonView/commonView" });
      },
    });
  },
  playVideo: function (t) {
    a.globalData.isPlay &&
      (bgMusicAudioContext.stop(),
      (a.globalData.curInfoMusicid = ""),
      (a.globalData.isPlay = !1),
      (a.globalData.isPlaynew = "new")),
      this.setData({ isShowVideo: !0 }),
      this.videoContext.play();
  },
  hideVideo: function () {
    this.setData({ isShowVideo: !1 });
  },
  getreplyData: function (a) {
    console.log(a.detail), this.setData(a.detail);
  },
  showSharemodal: function () {
    this.setData({ isShowshare: !0 });
  },
  hideSharemodal: function () {
    this.setData({ isShowshare: !1 });
  },
  peiviewPoster: function () {
    var t = this,
      e = { map: "applet_reservation_goods_share", id: t.data.id };
    console.log(e),
      wx.showLoading({ title: "海报生成中" }),
      wx.request({
        url: a.globalData.requestUrl,
        data: e,
        success: function (e) {
          if ((console.log(e.data), 200 == e.data.ec)) {
            var i = e.data.data.shareImg,
              o = [];
            o.push(i), wx.previewImage({ current: i, urls: o });
          } else a.errorTip(t, e.data.em, 2e3);
        },
        complete: function () {
          wx.hideLoading(), wx.stopPullDownRefresh();
        },
      });
  },
  onShareTimeline: function () {
    var t = this.data.detailInfo.id,
      e = this.data.detailInfo.name,
      i = a.globalData.shareInfo;
    e = i.shareTitle ? i.shareTitle : e;
    var o = i.shareCover ? i.shareCover : "";
    return (
      a.getPoint(this),
      {
        title: e,
        query:
          "suid=" +
          a.globalData.suid +
          "&appid=" +
          a.globalData.appid +
          "&id=" +
          t,
        imageUrl: o,
        success: function (a) {
          console.log("转发成功");
        },
        fail: function (a) {
          console.log("转发失败"), console.log(a);
        },
      }
    );
  },
  onShareAppMessage: function () {
    this.hideSharemodal();
    var t = this.data.detailInfo.id,
      e = this.data.detailInfo.name,
      i = a.globalData.userInfo.mid,
      o = a.globalData.shareInfo;
    e = o.shareTitle ? o.shareTitle : e;
    var d = o.shareCover ? o.shareCover : "";
    return (
      a.getPoint(this),
      {
        title: e,
        imageUrl: d,
        path: "/pages/goodDetail/goodDetail?id=" + t + "&mid=" + i,
      }
    );
  },
});
