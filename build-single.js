/* 把 index.html + css + js 打成单文件，便于直接双击打开 */
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css', 'style.css'), 'utf8');

// 注意：replacement 必须用函数，字符串形式会把 $& / $$ / $' 当成替换模式，
// 上一版就是因此把源码里的 $$ 辅助函数改坏，导致页面报 appendChild is not a function。
html = html.replace('<link rel="stylesheet" href="css/style.css" />', function () {
  return '<style>\n' + css + '\n</style>';
});

const inlined = [];
for (const name of ['data', 'videos', 'engine', 'ui']) {
  const js = fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8');
  inlined.push(js);
  const tag = '<script src="js/' + name + '.js"></script>';
  if (!html.includes(tag)) throw new Error('找不到脚本标签: ' + tag);
  html = html.replace(tag, function () {
    // 单文件版不带 assets/ 图片，置一个开关让界面隐藏图片位
    var flag = name === 'data' ? '<script>window.FB_NO_IMAGES = true;<\/script>\n' : '';
    return flag + '<script>\n' + js + '\n</script>';
  });
}

// 自检：内联内容必须与源文件逐字一致，否则说明被替换模式改写了
for (const js of inlined) {
  if (!html.includes(js)) throw new Error('内联内容与源文件不一致（很可能又被 $ 替换模式改写）');
}

if (html.includes('src="js/') || html.includes('href="css/')) {
  throw new Error('还有没内联的外链资源');
}

const out = path.join(root, 'lianji.html');
fs.writeFileSync(out, html, 'utf8');
console.log('已生成 ' + out + ' (' + Math.round(html.length / 1024) + ' KB)');
