var p = "https://wxtdt.tdotapp.com";
"develop" == __wxConfig.envVersion && (p = "http://build.tiandiantong.com");
var t = {
  domin: p,
  rqurl: p + "/applet.php?",
  liverqurl: p + "/live.php?",
  version: "3.2.3",
  appid: "wxa1e8d27616a2f253",
  suid: "",
};
module.exports = { rqcfg: t };
