(function () {
  if (!window.OML2D || typeof window.OML2D.loadOml2d !== 'function') return;

  window.OML2D.loadOml2d({
    dockedPosition: 'right',
    mobileDisplay: false,
    primaryColor: '#49b1f5',
    sayHello: true,
    transitionTime: 800,
    models: [
      {
        name: 'Roxy',
        path: '/live2d_models/roxy/Character.model3.json',
        position: [-12, 42],
        scale: 0.12,
        stageStyle: {
          width: 280,
          height: 320
        },
        showHitAreaFrames: false
      }
    ],
    menus: {
      disable: false,
      items: (defaultItems) => defaultItems.filter((item) => item.id !== 'SwitchModel')
    },
    statusBar: {
      disable: false,
      restMessage: '洛琪希正在休息中...'
    },
    tips: {
      idleTips: {
        wordTheDay: false,
        duration: 5000,
        interval: 25000,
        message: [
          '水圣级魔术师洛琪希，随时待命。',
          '写文章累了的话，稍微休息一下吧。',
          '不要总是盯着我看啦……',
          '今天也在认真学习新魔法呢。'
        ]
      },
      welcomeTips: {
        duration: 5000,
        message: {
          daybreak: '凌晨好，这么早就在看博客吗？注意休息哦。',
          morning: '早上好！新的一天一起加油吧。',
          noon: '中午好，记得按时吃午饭呀。',
          afternoon: '下午好，喝杯茶继续看看文章吧。',
          dusk: '傍晚了，今天过得怎么样？',
          night: '晚上好，欢迎来到澪的小站~',
          lateNight: '夜深了，早点休息，别熬夜太久哦。',
          weeHours: '已经很晚了，再不睡明天会没精神的。'
        }
      }
    }
  });
})();
