export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/calendar/index',
    'pages/camera/index',
    'pages/follow/index',
    'pages/mine/index',
    'pages/video-detail/index',
    'pages/editor/index',
    'pages/qa-detail/index',
    'pages/notification/index',
    'pages/works/index',
    'pages/search/index',
    'pages/topic/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '绿芽 GrowGram',
    navigationBarTextStyle: 'black',
    backgroundColor: '#F5F9F5'
  },
  tabBar: {
    color: '#8A9A8A',
    selectedColor: '#4CAF50',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '广场'
      },
      {
        pagePath: 'pages/calendar/index',
        text: '日历'
      },
      {
        pagePath: 'pages/camera/index',
        text: '拍摄'
      },
      {
        pagePath: 'pages/follow/index',
        text: '关注'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
