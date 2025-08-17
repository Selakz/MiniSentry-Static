var t = getApp();
Component({
  properties: {
    kefuSetting: { type: Object, value: "", observer: "" },
    sendMessage: { type: Object, value: "" },
  },
  data: {
    sessionForm: t.globalData.sessionForm ? t.globalData.sessionForm : "",
  },
  attached: function () {
    t.setNavColor(this);
  },
  methods: {
    getPhoneNumber: function (e) {
      t.getPhone(e, this);
    },
    contactRecord: function (e) {
      this.setData({ isShowkfreply: !1 }), t.contactRecord(e);
    },
    replyTip: function (t) {
      var e = { replyTips: t.currentTarget.dataset.tips, isShowkfreply: !0 };
      this.setData(e),
        console.log(this.data.isShowkfreply),
        this.triggerEvent("getreply", e);
    },
    hideTip: function () {
      this.setData({ isShowkfreply: !1 });
    },
  },
});
