var e = require("./parser"),
  t = [];
Component({
  data: { nodes: [] },
  properties: {
    content: {
      type: String,
      value: "",
      observer: function (e) {
        this.setContent(e);
      },
    },
    copyLink: { type: Boolean, value: !0 },
    domain: String,
    errorImg: String,
    lazyLoad: Boolean,
    loadingImg: String,
    pauseVideo: { type: Boolean, value: !0 },
    previewImg: { type: Boolean, value: !0 },
    scrollTable: Boolean,
    selectable: Boolean,
    setTitle: { type: Boolean, value: !0 },
    showImgMenu: { type: Boolean, value: !0 },
    tagStyle: Object,
    useAnchor: null,
  },
  created: function () {
    this.plugins = [];
    for (var e = t.length; e--; ) this.plugins.push(new t[e](this));
  },
  detached: function () {
    clearInterval(this._timer), this._hook("onDetached");
  },
  methods: {
    in: function (e, t, n) {
      e && t && n && (this._in = { page: e, selector: t, scrollTop: n });
    },
    navigateTo: function (e, t) {
      var n = this;
      return new Promise(function (o, r) {
        if (!n.data.useAnchor) return r("Anchor is disabled");
        var i = wx
          .createSelectorQuery()
          .in(n._in ? n._in.page : n)
          .select(
            (n._in ? n._in.selector : "._root") +
              (e ? "".concat(">>>", "#").concat(e) : "")
          )
          .boundingClientRect();
        n._in
          ? i
              .select(n._in.selector)
              .scrollOffset()
              .select(n._in.selector)
              .boundingClientRect()
          : i.selectViewport().scrollOffset(),
          i.exec(function (e) {
            if (!e[0]) return r("Label not found");
            var i =
              e[1].scrollTop +
              e[0].top -
              (e[2] ? e[2].top : 0) +
              (t || parseInt(n.data.useAnchor) || 0);
            n._in
              ? n._in.page.setData(
                  (function (e, t, n) {
                    return (
                      t in e
                        ? Object.defineProperty(e, t, {
                            value: n,
                            enumerable: !0,
                            configurable: !0,
                            writable: !0,
                          })
                        : (e[t] = n),
                      e
                    );
                  })({}, n._in.scrollTop, i)
                )
              : wx.pageScrollTo({ scrollTop: i, duration: 300 }),
              o();
          });
      });
    },
    getText: function () {
      var e = "";
      return (
        (function t(n) {
          for (var o = 0; o < n.length; o++) {
            var r = n[o];
            if ("text" == r.type) e += r.text.replace(/&amp;/g, "&");
            else if ("br" == r.name) e += "\n";
            else {
              var i =
                "p" == r.name ||
                "div" == r.name ||
                "tr" == r.name ||
                "li" == r.name ||
                ("h" == r.name[0] && r.name[1] > "0" && r.name[1] < "7");
              i && e && "\n" != e[e.length - 1] && (e += "\n"),
                r.children && t(r.children),
                i && "\n" != e[e.length - 1]
                  ? (e += "\n")
                  : ("td" != r.name && "th" != r.name) || (e += "\t");
            }
          }
        })(this.data.nodes),
        e
      );
    },
    getRect: function () {
      var e = this;
      return new Promise(function (t, n) {
        wx.createSelectorQuery()
          .in(e)
          .select("._root")
          .boundingClientRect()
          .exec(function (e) {
            return e[0] ? t(e[0]) : n("Root label not found");
          });
      });
    },
    setContent: function (t, n) {
      var o = this;
      (this.imgList && n) || (this.imgList = []), (this._videos = []);
      var r,
        i = {},
        a = new e(this).parse(t);
      if (n)
        for (var l = this.data.nodes.length, s = a.length; s--; )
          i["nodes[".concat(l + s, "]")] = a[s];
      else i.nodes = a;
      this.setData(i, function () {
        for (
          var e = o.selectAllComponents("._root,._root>>>._n"), t = e.length;
          t--;

        )
          e[t].root = o;
        o._hook("onLoad"), o.triggerEvent("load");
      }),
        clearInterval(this._timer),
        (this._timer = setInterval(function () {
          o.getRect()
            .then(function (e) {
              e.height == r &&
                (o.triggerEvent("ready", e), clearInterval(o._timer)),
                (r = e.height);
            })
            .catch(function () {});
        }, 350));
    },
    _hook: function (e) {
      for (var n = t.length; n--; ) this.plugins[n][e] && this.plugins[n][e]();
    },
  },
});
