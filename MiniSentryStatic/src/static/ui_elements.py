from bs4 import Tag


class UIElement:
    def __init__(self, name: str, tag: Tag):
        self.name = name  # UIElement type name, such as button
        self.tag = tag  # The UI element itself (Class Tag in BeautifulSoup)


class Event(UIElement):
    """
        - trigger: str
            Trigger of the event, such as bindtap
        - handler: str
            The corresponding event handler in Logical Layer(js)
    """

    def __init__(self, name: str, tag: Tag, trigger: str, handler: str):
        super().__init__(name, tag)
        self.trigger = trigger  # Event trigger action, such as bindtap
        self.handler = handler  # Event handler function


class Navigator(UIElement):
    """
        Properties:
        - tag: Tag
            The UIElement itself, which is stored as a Tag class(BeautifulSoup4)
        - type: str =>
            Type of navigator(navigate/redirect/switchTab/reLaunch/navigateBack)
        - target: str =>
            self(routing between pages) or appid(jumping between miniapps)
        - url: str =>
            Routing/Jumping destination page url
        - extra_data: str =>
            Data transmitted by cross-pages/cross-miniapps communication
        - bindings: dict =>
            Bind success/fail/complete event
    """

    def __init__(self, name: str, tag: Tag, navigate_type='', target='', url='',
                 extra_data='', bindsuccess='', bindfail='', bindcomplete=''):
        super().__init__(name, tag)
        self.type = navigate_type  # navigate / redirect / switchTab / reLaunch / navigateBack
        self.target = target  # target(self / miniProgram appid)
        self.url = url  # target page url
        self.extra_data = extra_data  # extra data when navigateTo miniProgram
        self.bindings = {
            'success': bindsuccess,
            'fail': bindfail,
            'complete': bindcomplete
        }
