/* ============================================================
   青禾集市 · 数据层
   商品、分类与图标集中维护，页面只负责渲染与交互
   ============================================================ */
(function (global) {
  'use strict';

  const icons = {
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h5"/>',
    laptop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20M9 16v4M15 16v4"/>',
    bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h3l1.5 5.5M6 17.5l4-8h5l3.5 8M9 9.5h6"/>',
    lamp: '<path d="M9 18h6M10 22h4M8 14a6 6 0 1 1 8 0c-.8.7-1 1.3-1 2H9c0-.7-.2-1.3-1-2z"/><path d="M12 2v1"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17L17 7M8 7h9v9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    chat: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 20 4 21 3c-1 1-2 5.5-3.1 11.2A7 7 0 0 1 11 20z"/><path d="M2 21c0-3 1.9-5.8 4.5-7.5"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    spark: '<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/>',
    news: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>'
  };

  const categories = [
    { id: 'all',     name: '全部闲置', short: '全部', icon: 'sparkles', tint: 'sand' },
    { id: 'books',   name: '教材书籍', short: '教材', icon: 'book',     tint: 'amber' },
    { id: 'digital', name: '数码电子', short: '数码', icon: 'laptop',   tint: 'sage' },
    { id: 'sports',  name: '运动户外', short: '运动', icon: 'bike',     tint: 'olive' },
    { id: 'daily',   name: '生活好物', short: '生活', icon: 'lamp',     tint: 'clay' },
    { id: 'other',   name: '其他闲置', short: '其他', icon: 'box',      tint: 'stone' }
  ];

  const items = [
    {
      id: 'q1', title: '《数据结构（C语言版）》严蔚敏', category: 'books', price: 18, original: 45,
      condition: '九成新', seller: '林同学', college: '计算机学院', time: '2 小时前', featured: true,
      tags: ['教材', '少量笔记'], contact: 'lin_cs_2026',
      desc: '大一上学期用过的教材，重点章节有铅笔标注，不影响阅读。期末复习时整理过一份思维导图，可以一起送。'
    },
    {
      id: 'q2', title: '罗技 MX Keys Mini 无线键盘', category: 'digital', price: 320, original: 699,
      condition: '九成新', seller: '周同学', college: '软件工程', time: '昨天', featured: true,
      tags: ['蓝牙', '含收纳包'], contact: 'zhou_keys',
      desc: '去年双十一购入，主要在家里办公使用，键帽无油光。因换了 87 配列所以出掉，原装 Type-C 线和收纳包都在。'
    },
    {
      id: 'q3', title: '捷安特 ATX 山地车（M 码）', category: 'sports', price: 480, original: 1299,
      condition: '七成新', seller: '陈同学', college: '机电学院', time: '3 小时前', featured: true,
      tags: ['可试骑', '送车锁'], contact: 'chen_bike',
      desc: '通勤骑了两年，变速和刹车都刚保养过，链条有正常使用痕迹。毕业出，随车送 U 型锁和打气筒，校内可试骑。'
    },
    {
      id: 'q4', title: '富士 X-T30 微单 + 15-45 套机', category: 'digital', price: 4200, original: 6999,
      condition: '九成新', seller: '苏同学', college: '艺术学院', time: '5 小时前', featured: true,
      tags: ['快门 8k', '双电池'], contact: 'su_photo',
      desc: '机身无磕碰，快门数约 8000，功能一切正常。含原装充电器、两块电池、64G 卡和相机包，支持当面验机。'
    },
    {
      id: 'q5', title: '宜家 特提亚 工作台灯', category: 'daily', price: 45, original: 99,
      condition: '几乎全新', seller: '何同学', college: '外国语学院', time: '1 天前', featured: false,
      tags: ['护眼', '可调角度'], contact: 'he_lamp',
      desc: '买来用了不到一个月，桌面空间不够所以出。灯头角度可调，暖白光两档，灯泡是原装的。'
    },
    {
      id: 'q6', title: '《线性代数》同济第七版', category: 'books', price: 8, original: 32,
      condition: '八成新', seller: '王同学', college: '管理学院', time: '6 小时前', featured: true,
      tags: ['无划线', '附习题册'], contact: 'wang_math',
      desc: '课本保存完好，没有撕页和泡水，附一本写了一半的习题册，介意可不要。适合下学期要修线代的同学。'
    },
    {
      id: 'q7', title: '索尼 WH-1000XM4 头戴降噪耳机', category: 'digital', price: 850, original: 1999,
      condition: '九成新', seller: '李同学', college: '计算机学院', time: '2 天前', featured: false,
      tags: ['降噪', '含硬壳包'], contact: 'li_audio',
      desc: '自习室神器，降噪和续航都正常，耳罩无脱皮。因为入了 AirPods Max 所以闲置，配件齐全。'
    },
    {
      id: 'q8', title: '迪卡侬 羽毛球拍套装', category: 'sports', price: 60, original: 149,
      condition: '八成新', seller: '赵同学', college: '体育学院', time: '4 小时前', featured: false,
      tags: ['两支装', '送球'], contact: 'zhao_bad',
      desc: '入门级两支装，适合和室友一起打。拍线张力正常，手柄有使用痕迹，送半筒训练球。'
    },
    {
      id: 'q9', title: '实木床上书桌（可折叠）', category: 'daily', price: 55, original: 128,
      condition: '七成新', seller: '孙同学', college: '文学院', time: '1 天前', featured: false,
      tags: ['宿舍神器', '自提'], contact: 'sun_desk',
      desc: '宿舍床上用的小桌，桌面有轻微划痕，结构稳固。限校内自提，可以帮忙搬到宿舍楼下。'
    },
    {
      id: 'q10', title: '雅马哈 F310 民谣吉他', category: 'other', price: 420, original: 899,
      condition: '九成新', seller: '郑同学', college: '音乐学院', time: '3 天前', featured: false,
      tags: ['41 寸', '送琴包'], contact: 'zheng_guitar',
      desc: '大一下买的入门琴，琴颈平直，无打品。送琴包、变调夹和备用琴弦，欢迎试弹。'
    },
    {
      id: 'q11', title: 'iPad Air 5 64G 深空灰', category: 'digital', price: 2600, original: 4399,
      condition: '几乎全新', seller: '吴同学', college: '软件工程', time: '8 小时前', featured: true,
      tags: ['电池 96%', '含笔'], contact: 'wu_ipad',
      desc: '主要用来看网课和做笔记，一直贴膜带壳，机身无划痕。附一支第三方触控笔和保护壳，可当面验机。'
    },
    {
      id: 'q12', title: '《计算机网络》谢希仁 第八版', category: 'books', price: 15, original: 49,
      condition: '九成新', seller: '刘同学', college: '计算机学院', time: '1 天前', featured: false,
      tags: ['教材', '无笔记'], contact: 'liu_net',
      desc: '课本很新，只翻过前四章，几乎无笔记。配合课程 PPT 使用效果更好，可以送一份自己整理的复习提纲。'
    },
    {
      id: 'q13', title: '折叠露营椅两把', category: 'sports', price: 70, original: 158,
      condition: '几乎全新', seller: '黄同学', college: '旅游学院', time: '2 天前', featured: false,
      tags: ['两把', '带收纳袋'], contact: 'huang_camp',
      desc: '社团活动买的，只用过两次。承重正常，收纳后很小，适合露营、操场看球或宿舍备用。'
    },
    {
      id: 'q14', title: '小米台灯 Pro（护眼版）', category: 'daily', price: 89, original: 199,
      condition: '九成新', seller: '徐同学', college: '电子信息', time: '5 天前', featured: false,
      tags: ['无频闪', '可调色温'], contact: 'xu_light',
      desc: '支持米家 App 调光，无频闪，适合长时间学习。因为换了显示器挂灯闲置，功能完好。'
    },
    {
      id: 'q15', title: '手冲咖啡入门套装', category: 'other', price: 95, original: 210,
      condition: '全新', seller: '高同学', college: '食品学院', time: '1 天前', featured: false,
      tags: ['全新未拆', '含滤纸'], contact: 'gao_coffee'
,
      desc: '朋友送的礼物，自己平时不喝咖啡，全新未拆封。含 V60 滤杯、分享壶、手冲壶和 100 张滤纸。'
    }
  ];

  global.QH = global.QH || {};
  global.QH.icons = icons;
  global.QH.categories = categories;
  global.QH.items = items;
})(window);
