var e = getApp();
Component({
  properties: {
    isShowkfreply: { type: Boolean, value: !1 },
    sendMessage: { type: Object, value: "" },
    replyTips: { type: String, value: !1 },
  },
  data: {
    sessionForm: e.globalData.sessionForm ? e.globalData.sessionForm : "",
  },
  attached: function () {
    e.setNavColor(this);
  },
  methods: {
    contactRecord: function (t) {
      this.setData({ isShowkfreply: !1 }), e.contactRecord(t);
    },
    hideTip: function () {
      this.setData({ isShowkfreply: !1 });
    },
  },
});
