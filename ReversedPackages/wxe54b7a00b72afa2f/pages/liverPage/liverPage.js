var t,
  e = require("../../@babel/runtime/helpers/defineProperty"),
  a = (require("../../utils/request.js"), getApp());
Page({
  data: {
    showLoading: !0,
    noMoretip: !1,
    page: 0,
    slideList: [],
    liveList: [],
    liveListRight: [],
    liveListLeft: [],
    showBackBtn: !0,
  },
  onLoad: function (t) {
    var e = this;
    a.calNavBarHeight(this),
      getCurrentPages().length <= 1 && this.setData({ showBackBtn: !1 }),
      a.globalData.plumSession
        ? (this.requestliveConfig(), this.requestLiverList())
        : (a.plumSessionCallback = function (t) {
            e.requestliveConfig(), e.requestLiverList();
          });
  },
  backLastPage: function (t) {
    "last" == t.currentTarget.dataset.type
      ? wx.navigateBack({ delta: 1 })
      : a.backHome();
  },
  requestliveConfig: function () {
    var t = this;
    wx.request({
      url: a.globalData.liverqurl,
      data: { map: "applet_appletlive_carousel" },
      success: function (e) {
        console.log(e.data.data),
          200 == e.data.ec && t.setData({ slideList: e.data.data });
      },
      complete: function () {},
    });
  },
  toLiveDetail: function (t) {
    wx.navigateTo({
      url: "plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin?room_id=",
    });
  },
  showSharemodal: function (t) {
    console.log(t);
    var e = t.currentTarget.dataset.id,
      a = t.currentTarget.dataset.name,
      i = t.currentTarget.dataset.cover,
      s =
        "plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin?room_id=" +
        e,
      o = this.selectComponent(".page-share"),
      l = { map: "applet_appletlive_live_poster", id: e };
    this.setData({ posterData: l, sharePath: s, shareTitle: a, shareCover: i }),
      o.showSharemodal();
  },
  hideSharemodal: function () {
    this.selectComponent(".page-share").hideSharemodal();
  },
  requestLiverList: function () {
    var e = this,
      i = e.data.page;
    e.data.searchVal;
    wx.request({
      url: a.globalData.liverqurl,
      data: { map: "applet_appletlive_room_list", page: i },
      success: function (a) {
        if ((console.log(a.data.data), 200 == a.data.ec)) {
          t = requirePlugin("live-player-plugin");
          for (
            var s = a.data.data,
              o = e.data.liveListLeft,
              l = e.data.liveListRight,
              r = 0;
            r < s.length;
            r++
          )
            r % 2 == 0 ? o.push(s[r]) : l.push(s[r]);
          if (0 == i) var n = s;
          else n = e.data.liveList.concat(s);
          e.setData({
            liveList: n,
            showLoading: !1,
            liveListLeft: o,
            liveListRight: l,
          }),
            e.updateLiveListStatus("liveListLeft"),
            e.updateLiveListStatus("liveListRight"),
            console.log(e.data.liveList),
            s.length < 10 && e.setData({ noMoretip: !0 });
        } else
          console.log(a.data), e.setData({ noMoretip: !0, showLoading: !1 });
      },
      complete: function () {
        wx.stopPullDownRefresh();
      },
    });
  },
  updateLiveListStatus: function (i) {
    for (
      var s = this,
        o = Date.parse(new Date()) / 1e3,
        l = this.data[i],
        r = function (r) {
          var n = l[r].live_status,
            u = parseInt(l[r].update_time);
          console.log("上次更新时间", n, o - u + "s"),
            (101 == n || 102 == n || 106 == n) &&
              1 * o - u > 300 &&
              (console.log("符合更新条件", l[r].room_id),
              t
                .getLiveStatus({ room_id: l[r].room_id })
                .then(function (t) {
                  if (
                    (console.log("查询直播状态", t.liveStatus, l[r].room_id),
                    (101 != t.liveStatus &&
                      102 != t.liveStatus &&
                      103 != t.liveStatus) ||
                      a.updateLiveStatus(l[r].room_id, t.liveStatus),
                    t.liveStatus != n)
                  ) {
                    var o = r;
                    if (l[r].room_id != s.data[i][r].room_id)
                      for (var u = 0; u < s.data[i].length; u++)
                        l[r].room_id == s.data[i][u].room_id && (o = u);
                    console.log("直播索引", o),
                      s.setData(
                        e(
                          {},
                          "".concat(i, "[").concat(o, "].live_status"),
                          t.liveStatus
                        )
                      );
                  }
                })
                .catch(function (t) {
                  console.log(t);
                }));
        },
        n = 0;
      n < l.length;
      n++
    )
      r(n);
  },
  toLiverPrediction: function (t) {
    var e = t.currentTarget.dataset.id,
      a = t.currentTarget.dataset.title;
    console.log(e),
      wx.navigateTo({
        url: "/subpages0/liverPrediction/liverPrediction?roomId=",
      });
  },
  onPullDownRefresh: function () {
    this.setData({
      page: 0,
      noMoretip: !1,
      showLoading: !0,
      liveList: [],
      liveListRight: [],
      liveListLeft: [],
    }),
      this.requestLiverList(),
      console.log("下拉刷新");
  },
  onShareAppMessage: function () {
    return {
      title: this.data.shareTitle ? this.data.shareTitle : "直播列表",
      imageUrl: this.data.shareCover,
      path: this.data.sharePath,
    };
  },
  onReachBottom: function () {
    console.log("到达页面底部");
    var t = this.data.noMoretip,
      e = this.data.page;
    e++,
      this.setData({ page: e }),
      t ? console.log("已完成或正在加载") : this.requestLiverList();
  },
});
