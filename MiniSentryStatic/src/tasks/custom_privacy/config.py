insensitive_attributes = {
    "class",
    "maxlength",
    "type",
    "value",
    "color",
    "size",
    "style",
    "lang",
    "data-event-opts",
    "src",
    "mode",
}

basic_form_tags = {
    "button",
    "checkbox",
    "checkbox-group",
    "editor",
    "form",
    "input",
    "picker",
    "picker-view",
    "picker-view-column",
    "radio",
    "radio-group",
    "slider",
    "switch",
    "textarea",
}

binding_prefixes = {
    'bind', 'bind:', 'capture-bind:', 'mut-bind:',
    'catch', 'catch:', 'capture-catch:'
}

basic_events = {
    'tap', 'longpress', 'longtap',
    'transitionend', 'animationstart', 'animationiteration', 'animationend',
    'touchstart', 'touchmove', 'touchcancel', 'touchend', 'touchforcechange'
}

preset_event_dict = {
    "button":
        {'getuserinfo',
         'getphonenumber',
         'chooseavatar',
         'opensetting',
         'launchapp',
         'submit', },

    "scroll-view":
        {'dragstart',
         'dragging',
         'dragend',
         'scrolltoupper',
         'scrolltolower',
         'scroll',
         'refresherpulling',
         'refresherrefresh',
         'refresherrestore',
         'refresherabort', },

    "page-container":
        {'beforeenter',
         'enter',
         'afterenter',
         'beforeleave',
         'leave',
         'afterleave',
         'clickoverlay', },

    "movable-view":
        {'scale', },

    "cover-image":
        {'load',
         'error', },

    "checkbox-group":
        {'change', },

    "editor":
        {'ready',
         'focus',
         'blur',
         'input',
         'statuschange', },

    "form":
        {'reset', },

    "input":
        {'confirm',
         'keyboardheightchange',
         'nicknamereview', },

    "picker":
        {'cancel',
         'columnchange'},

    "picker-view":
        {'pickstart',
         'pickend', },

    "slider":
        {'changing', },

    "textarea":
        {'linechange', },

    "progress":
        {'activeend', },

    "swiper":
        {'transition',
         'animationfinish', },

    "navigator":
        {'success',
         'fail',
         'complete',
         'cancel', },

    "audio":
        {'play',
         'pause',
         'timeupdate',
         'ended', },

    "camera":
        {'stop',
         'initdone',
         'scancode', },

    "video":
        {'fullscreenchange',
         'waiting',
         'progress',
         'loadedmetadata',
         'controlstoggle',
         'enterpictureinpicture',
         'leavepictureinpicture',
         'seekcomplete', },

    "live-player":
        {'statechange',
         'netstatus',
         'audiovolumenotify', },

    "map":
        {'markertap',
         'labeltap',
         'controltap',
         'callouttap',
         'updated',
         'regionchange',
         'poitap',
         'anchorpointtap', },
}
