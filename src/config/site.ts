// ============================================================
// 站点自定义配置
// 只改这个文件就能自定义整站外观，不需要动其他代码
// ============================================================

export const site = {
  // —— 全站身份：名称、Logo、用户名字和头像各只在这里填写一次 ——
  // 站点名称（必填）：导航、浏览器标题、SEO、页脚与友链本站信息统一使用
  name: 'LightAria',
  // 站点 Logo：支持 SVG / PNG / JPG 等；导航、favicon、默认分享图与友链统一使用
  logo: '/avatar.svg',
  // 用户身份：文章、动态、关于页和分享卡片统一使用
  user: {
    name: 'LightAria', // 留空时回退为站点名称
    avatar: '', // 留空时统一使用站点 Logo；两者均留空则使用名字首字占位
  },

  // 搜索引擎收录：正式版 false（index）；测试/演示版 true（noindex 不收录）
  noindex: true,

  // 资源预连接域名（图床/视频 CDN，首次进入提前建连；留空则不输出）
  preconnect: [],
  // SEO 描述（meta description）
  description: '摄影作品集 · 人像 / 风光 / 纪实 / 视频 —— 光与影的对白',

  // 导航栏标题字号（px）：desktop 桌面端 / mobile 手机端（≤880px 生效）
  navTitle: {
    desktop: 25,
    mobile: 15,
  },

  // 导航栏副标题（品牌下方小字，可留空）
  subtitle: '',  // 留空则不显示副标题

  // 背景图片：填图片地址（本地放 public/ 下用 '/xxx.jpg'，或外链 https://...）
  // 设为 null 则使用默认的彩色渐变光斑背景
  background: '/bg.jpg',
  // 是否显示背景图片（默认显示；用户可在底栏「设置」中切换）
  showBackground: true,

  // 色系：填一个主强调色（十六进制），全站的暖色元素会跟随它变化
  // 如：'#66ccff'（天蓝）/ '#ffb870'（暖橙）/ '#9f8cf0'（紫罗兰）/ '#7ad7a0'（薄荷）
  theme: {
    accent: '#66ccff',
    // 主题色预设（设置面板色块选择；无背景图模式下背景光斑同步切换）
    // 天蓝(洛天依) / 暖橙 / 星尘蓝紫 / 薄荷 / 樱粉 / 乐正绫红
    presets: ['#66ccff', '#ffb870', '#7c9bff', '#7ad7a0', '#ff9eb5', '#ee4450'],
  },

  // 页脚自定义（预留备案信息位置）
  footer: {
    // 页脚文案（留空则显示站点名称）
    text: '',
    // 页脚附加 HTML，留空时隐藏。
    html: 'Power by <a href="https://github.com/JiaYuOfficial/Astro-LightAria-Dialog" target="_blank" rel="noopener noreferrer">Astro-LightAria-Dialog</a>',
    // ICP 备案号：备案完成后填写（如 '粤ICP备12345678号'），自动显示在页脚并链接到工信部
    icp: '', // 备案完成后填写，如 '粤ICP备12345678号'
    // 公安备案号（如 '粤公网安备 4400000000号'）：留空不显示，填写后显示在 ICP 后并链接到公安备案查询
    policeIcp: '',
    // 公安备案自定义图标（如 '/images/police.png'）：留空使用内置盾牌图标
    policeIcon: '',
  },

  // 全端默认风格。开启默认使用扁平，关闭默认使用模糊玻璃。访客可在设置中随时切换。
  mobileXiaohongshuMode: true,

  // 信息流默认布局：'masonry'（网格，默认）/ 'list'（列表）/ 'compact'（简洁）
  // 电脑端与手机端可分开设置；用户可在底栏「设置」中切换，切换结果保存在浏览器本地（下次访问保持）
  layoutDesktop: 'masonry',
  layoutMobile: 'masonry',

  // 玻璃模糊度（像素，0-30）：设置面板可调节，调节结果保存在浏览器本地
  glassBlur: 14,

  // 背景图压暗强度（0-1，默认 0.55）：设置面板「背景亮度」可调节，调节结果保存在浏览器本地
  // 0 = 不压暗（最亮），1 = 全黑；亮度滑杆方向相反（100% = 不压暗）
  bgDim: 0.55,

  // 文章正文字号（像素，14-22）：设置面板可调节，调节结果保存在浏览器本地
  mdFontSize: 17,

  // 主页文章展示：'paged'（分页展示）/ 'infinite'（无限流，滚动加载全部）
  // 分页模式下每页显示数量；用户可在设置面板切换，切换结果保存在浏览器本地
  feed: {
    mode: 'paged',   // 'paged' | 'infinite'
    pageSize: 20,    // 分页模式每页数量
  },

  // 自动分类（默认启用）：category 字段为空时，从标题【】方括号提取字段作为分类；
  // 标题也没有方括号时归入「未分类」。设为 false 则 category 为空一律归入「未分类」
  autoCategoryFromTitle: true,

  // 评论系统（预留接口，默认关闭；后期接入时置 enabled: true 并填 serverURL 即可）
  // 支持 Twikoo / Waline / Artalk 三种服务，文章页底部自动渲染评论容器
  comments: {
    enabled: false,
    service: 'twikoo', // twikoo | waline | artalk
    serverURL: 'https://your-comment-server.example.com/', // Twikoo 的 envId / Waline 与 Artalk 的服务端地址（接入时替换为真实地址）
    cdn: 'https://cdn.staticfile.org/twikoo/1.6.39/twikoo.all.min.js', // 评论前端库 CDN
    lang: 'zh-CN',
  },

  // 快速分享（分享卡片底部「分享」按钮）：默认开启
  // 微信内优先 Web Share API 拉起系统分享面板；失败提示右上角菜单；其他浏览器拉起系统分享/复制链接
  share: {
    enabled: true,
    // 微信 JSSDK 升级配置（预留，需服务号 appId + 后端签名接口，默认关闭）
    // 开通后微信内点击「微信分享」自动配置定制分享内容（标题/链接/缩略图），右上角 ⋯ 分享时生效
    wechatJSSDK: {
      enabled: false,
      appId: '',
      signAPI: '', // 后端签名接口，返回 { appId, timestamp, nonceStr, signature }
      cdn: 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js',
    },
  },

  // 个人主页（简历）页配置：/about/
  // 左侧大头像 + 右侧基本信息；底部「关于我」介绍文案由 src/content/about/about.md 编写
  profile: {
    // 名字与头像统一读取上方 user，不再在个人主页重复配置
    title: '用镜头记录光与影的对白', // 一句话简介（基本信息上方）
    // 活跃与统计区：左侧约半年日历、右侧全站内容环图
    activity: {
      enabled: true, // 开启后在关于页生成两张图；关闭后两张图均不生成
      timeZone: 'Asia/Shanghai', // 按此时区归日，不依赖构建机器或访客的本地时区
    },
    basics: [
      // 基本信息（键值对，展示在大头像右侧矩形）
      { label: '坐标', value: '你的城市' },
      { label: '邮箱', value: 'you@example.com' },
      { label: '微信', value: 'your_wechat' },
      { label: '擅长', value: '人像 / 风光 / 活动' },
    ],
  },

  // 页面开关（默认全开）：关闭后顶部导航对应按钮消失
  pages: {
    home: true, // 主页（信息流）
    categories: true, // 分类页
    archive: true, // 归档页
    moments: true, // 动态页
    friends: true, // 友情链接页
    about: true, // 个人主页（简历）页
  },

  // 友链页「本站信息 + 申请友链」区块（友链列表上方，可自定义；enabled 关闭则隐藏）
  // 名称 / Logo / 描述自动读取全站配置，网址来自 astro.config.mjs 的 site
  // extraInfo: 可选的额外复制行，不需要重复填写上述内置信息
  friendsInfo: {
    enabled: true,
    extraInfo: [] as { label: string; value: string }[],
    apply: '请在这里输入申请友链事项',
  },

  // 友情链接（名称/链接/描述/头像）
  friends: [
    { name: 'Astro 文档', url: 'https://docs.astro.build', desc: '本站使用的框架', avatar: 'https://picsum.photos/seed/astro/100/100' },
    { name: 'GitHub', url: 'https://github.com', desc: '代码托管与开源社区', avatar: 'https://picsum.photos/seed/github/100/100' },
    { name: 'Unsplash', url: 'https://unsplash.com', desc: '免费高质量图片', avatar: 'https://picsum.photos/seed/unsplash/100/100' },
  ],
};

export type SiteConfig = typeof site;
