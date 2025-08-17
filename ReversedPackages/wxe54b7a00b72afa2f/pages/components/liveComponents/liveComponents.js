getApp();
Component({
  properties: { componentInfo: { type: Object, value: "" } },
  data: {},
  methods: {
    toLiverPrediction: function (e) {
      var t = e.currentTarget.dataset.id,
        a = e.currentTarget.dataset.title;
      console.log(t),
        wx.navigateTo({
          url:
            "/subpages0/liverPrediction/liverPrediction?roomId=" +
            t +
            "&title=" +
            a,
        });
    },
    toLiveDetail: function (e) {
      wx.navigateTo({
        url:
          "plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin?room_id=" +
          e.currentTarget.dataset.id,
      });
    },
    showSharemodal: function (e) {
      console.log(e);
      var t = e.currentTarget.dataset.id,
        a = this.selectComponent(".page-share"),
        i = { map: "applet_appletlive_live_poster", id: t };
      this.setData({ posterData: i }), a.previewPoster();
    },
    toLiverPage: function () {
      wx.navigateTo({ url: "/subpages0/liverPage/liverPage" });
    },
  },
});
