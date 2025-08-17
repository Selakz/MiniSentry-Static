function t(t, i, r) {
  return (
    i in t
      ? Object.defineProperty(t, i, {
          value: r,
          enumerable: !0,
          configurable: !0,
          writable: !0,
        })
      : (t[i] = r),
    t
  );
}
require("../../../../@babel/runtime/helpers/Arrayincludes"),
  Component({
    data: { ctrl: {} },
    properties: { childs: Array, opts: Array },
    methods: {
      noop: function () {},
      getNode: function (t) {
        for (
          var i = t.split("_"), r = this.data.childs[i[0]], e = 1;
          e < i.length;
          e++
        )
          r = r.children[i[e]];
        return r;
      },
      play: function (t) {
        if (this.root.data.pauseVideo) {
          for (var i = !1, r = t.target.id, e = this.root._videos.length; e--; )
            this.root._videos[e].id == r
              ? (i = !0)
              : this.root._videos[e].pause();
          if (!i) {
            var a = wx.createVideoContext(r, this);
            (a.id = r), this.root._videos.push(a);
          }
        }
      },
      imgTap: function (t) {
        var i = this.getNode(t.target.dataset.i);
        if (
          !i.attrs.ignore &&
          (this.root.triggerEvent("imgtap", i.attrs), this.root.data.previewImg)
        ) {
          var r = this.root.imgList[i.i];
          wx.previewImage({ current: r, urls: this.root.imgList });
        }
      },
      imgLoad: function (i) {
        var r,
          e = i.target.dataset.i;
        this.getNode(e).w
          ? ((this.data.opts[1] && !this.data.ctrl[e]) ||
              -1 == this.data.ctrl[e]) &&
            (r = 1)
          : (r = i.detail.width),
          r && this.setData(t({}, "ctrl." + e, r));
      },
      linkTap: function (t) {
        var i = this.getNode(t.currentTarget.dataset.i),
          r = i.attrs.href;
        this.root.triggerEvent("linktap", i.attrs),
          r &&
            ("#" == r[0]
              ? this.root.navigateTo(r.substring(1)).catch(function () {})
              : r.includes("://")
              ? this.root.data.copyLink &&
                wx.setClipboardData({
                  data: r,
                  success: function () {
                    return wx.showToast({ title: "链接已复制" });
                  },
                })
              : wx.navigateTo({
                  url: r,
                  fail: function () {
                    wx.switchTab({ url: r, fail: function () {} });
                  },
                }));
      },
      mediaError: function (i) {
        var r = i.target.dataset.i,
          e = this.getNode(r);
        if ("video" == e.name || "audio" == e.name) {
          var a = (this.data.ctrl[r] || 0) + 1;
          if ((a > e.src.length && (a = 0), a < e.src.length))
            return this.setData(t({}, "ctrl." + r, a));
        } else
          "img" == e.name &&
            this.data.opts[2] &&
            this.setData(t({}, "ctrl." + r, -1));
        this.root &&
          this.root.triggerEvent("error", {
            source: e.name,
            attrs: e.attrs,
            errMsg: i.detail.errMsg,
          });
      },
    },
  });
