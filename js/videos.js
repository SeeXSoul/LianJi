/* 练己 · 动作视频登记表
 *
 * 这里登记过的动作，卡片上会出现「在页面内看示范」，点了直接弹层播放；
 * 没登记的，退回「去 B 站搜索」的外链。
 *
 * 两种写法：
 *   1) 站外播放（B 站播放器 iframe，需要联网）
 *      'bb-squat': 'BV1xxxxxxxxx',
 *   2) 本地文件播放（把 mp4 放进 videos/ 目录，完全离线）
 *      'bb-squat': { kind: 'file', src: 'videos/bb-squat.mp4' },
 *
 * 动作 id 可以在「动作库」卡片的地址里看到（#ex-动作id），或在 js/data.js 里搜。
 * B 站播放器要求视频允许站外播放；遇到白屏多半是对方关闭了外链，换一个视频即可。
 */
var FB_VIDEOS = {
  // 示例（取消注释并填真实 BVID 即可生效）：
  // 'bb-squat': 'BV1g5411L7Y5',
  // 'pushup': { kind: 'file', src: 'videos/pushup.mp4' },
};
