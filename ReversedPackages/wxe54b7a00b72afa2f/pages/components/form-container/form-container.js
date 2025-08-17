var a = getApp();
(a.onHide = function () {
  if (a.globalData.formIds && a.globalData.formIds.length) {
    var o = a.globalData.formIds;
    (a.globalData.formIds = []),
      wx.request({
        url: a.globalData.requestUrl,
        data: { map: "applet_save_form_id", formIds: o },
        success: function (a) {},
      });
  }
}),
  Component({
    options: { multipleSlots: !0 },
    properties: {},
    data: {},
    methods: {
      formSubmit: function (o) {
        var t = o.detail.formId,
          e = a.globalData.formIds ? a.globalData.formIds : [],
          r = {
            formId: t,
            expire: parseInt(new Date().getTime() / 1e3) + 604800,
          };
        "the formId is a mock one" != t && "undefined" != t && e.push(r),
          (a.globalData.formIds = e);
      },
    },
  });
