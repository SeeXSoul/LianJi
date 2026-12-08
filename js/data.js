/* 练己 · 数据层
 * 动作库 / 器械库 / 食物库
 * 说明：数值均为常见参考值（每 100g 可食部，生熟按标注），用于估算，不作为医学依据。
 */
var FB_DATA = (function () {
  'use strict';

  var MUSCLES = {
    chest: '胸大肌',
    back: '上背',
    lats: '背阔肌',
    shoulders: '三角肌',
    biceps: '肱二头',
    triceps: '肱三头',
    quads: '股四头',
    hams: '腘绳肌',
    glutes: '臀大肌',
    calves: '小腿',
    core: '核心'
  };

  var MUSCLE_SHORT = {
    chest: '胸', back: '上背', lats: '背阔', shoulders: '肩', biceps: '二头',
    triceps: '三头', quads: '股四头', hams: '腘绳', glutes: '臀', calves: '小腿', core: '核心'
  };

  /* ---------------- 器械 ---------------- */
  var EQUIPMENT = [
    {
      id: 'barbell', name: '杠铃', icon: 'barbell',
      desc: '力量训练的核心器械，复合动作全靠它。配深蹲架或卧推凳使用。',
      usage: ['装片后左右对称夹紧卡扣，先确认杆上重量两边一致', '深蹲把杆放在斜方肌上沿（高杠）或肩胛骨下缘（低杠），不要压颈椎', '卧推时眼睛在杆正下方，肩胛骨后缩下沉贴凳'],
      adjust: ['安全销高度调到最低位略低于动作最低点', '卧推凳角度 0°（平板）或 30°（上斜）'],
      safety: ['大重量必须有人保护或使用安全销', '硬拉不要弓背，起杆前先"绷紧"再发力'],
      needs: ['barbell']
    },
    {
      id: 'dumbbell', name: '哑铃', icon: 'dumbbell',
      desc: '活动范围大、左右独立，适合新手学动作模式和补弱侧。',
      usage: ['单臂动作支撑侧要稳，核心收紧不塌腰', '推举时手腕保持中立，不要后折', '放回哑铃时先放到膝盖再落地，别从高处松手'],
      adjust: ['可调哑铃重量跨度大，注意确认锁扣已拧紧'],
      safety: ['肩关节不适时把卧推角度降到 15°～30°', '单臂划船避免身体旋转借力'],
      needs: ['dumbbell']
    },
    {
      id: 'machine', name: '固定器械', icon: 'machine',
      desc: '轨迹固定、上手快，适合把目标肌群练到力竭，也适合新手建立发力感。',
      usage: ['先调座椅高度，让关节轴心对齐器械转轴', '腿举脚踏板时膝盖不要完全锁死', '高位下拉握距略宽于肩，下拉到锁骨附近'],
      adjust: ['座椅、靠背、挡腿垫三处必须先调好再上重量', '插销确认插到底'],
      safety: ['不要用惯性甩重量', '腿举时腰臀不要离开靠垫'],
      needs: ['machine']
    },
    {
      id: 'cable', name: '龙门架 / 绳索', icon: 'cable',
      desc: '全程张力不断，适合夹胸、面拉、下压这类孤立与肩部健康动作。',
      usage: ['滑轮高度决定发力方向：夹胸用高位或平位，面拉用高位', '站位离器械一步到两步，让绳索在起始位就有张力'],
      adjust: ['换把手前先卸力，避免配重块回落夹手'],
      safety: ['不要站在配重块正下方拉', '绳索磨损要及时更换'],
      needs: ['cable']
    },
    {
      id: 'kettlebell', name: '壶铃', icon: 'kettlebell',
      desc: '重心偏离握把，摆荡类动作练髋部爆发与后链耐力。',
      usage: ['摆荡是"髋铰链"不是深蹲，髋部向前顶出、手臂只当绳子', '壶铃高翻时让铃身翻到前臂外侧，不要砸手腕'],
      adjust: ['从 8～12kg 起步，先练动作再加重'],
      safety: ['周围留出一臂半距离，防止脱手', '腰椎不适者用硬拉替代摆荡'],
      needs: ['kettlebell']
    },
    {
      id: 'band', name: '弹力带', icon: 'band',
      desc: '便携、阻力随长度变化，适合热身激活和居家训练。',
      usage: ['固定点要低于胸口时做划船，高于头时做下拉', '阻力大小靠改变握距和预拉长度调节'],
      safety: ['挂点要牢固，避免回弹打脸', '不要踩在带子上做爆发动作'],
      needs: ['band']
    },
    {
      id: 'bodyweight', name: '自重 / 地面', icon: 'body',
      desc: '零器械，俯卧撑、深蹲、平板这些动作能覆盖大部分基础模式。',
      usage: ['增加难度用"慢速离心 + 停顿"，而不是一味加次数', '俯卧撑手肘与身体约 45°，不要完全外展'],
      safety: ['手腕不适改用俯卧撑架或握拳撑', '平板支撑腰不要塌'],
      needs: []
    },
    {
      id: 'pullupbar', name: '单杠', icon: 'pullup',
      desc: '引体向上和悬垂举腿，练背和核心的高性价比器械。',
      usage: ['正握略宽于肩，起始位肩胛先下沉再拉', '拉不上去先用弹力带辅助或做离心'],
      safety: ['检查横杆承重与安装', '肩部不适避免全程宽握'],
      needs: ['pullupbar']
    },
    {
      id: 'bench', name: '训练凳', icon: 'bench',
      desc: '卧推、划船、分腿蹲都要它；可调角度能改变胸部分工。',
      usage: ['平板卧推脚踩实地面，臀背贴凳', '上斜 30° 左右最练上胸，角度过大会变成肩推'],
      safety: ['确认卡扣和凳面锁紧', '大重量卧推必须有人保护'],
      needs: ['bench']
    },
    {
      id: 'cardio', name: '有氧器械', icon: 'cardio',
      desc: '跑步机、划船机、单车。减脂期用它补足热量缺口，不靠它增肌。',
      usage: ['减脂有氧放在力量训练之后或另一时段', '坡度走比跑步对膝盖更友好'],
      safety: ['别把有氧当惩罚，控制在能说短句的强度', '跑台启动前先站稳再加速'],
      needs: ['cardio']
    },
    {
      id: 'smith', name: '史密斯机', icon: 'machine',
      desc: '轨迹被杆固定，适合独自训练时冲重量，也适合新手熟悉轨迹。',
      usage: ['调好安全卡位再开始', '深蹲时脚可以略前移，让膝盖轨迹更自然'],
      safety: ['不要把全身重量压给固定轨迹，稳定肌也要练'],
      needs: ['smith']
    }
  ];

  /* ---------------- 动作库 ---------------- */
  var E = [];

  // ex(id, 名称, 模式, 器械, 主动肌, 协同肌, 难度1-3, 要点, 常见错误, 替代动作)
  function ex(id, name, pattern, equip, primary, secondary, level, cues, mistakes, alts) {
    E.push({
      id: id, name: name, pattern: pattern, equip: equip,
      primary: primary, secondary: secondary || [], level: level,
      cues: cues, mistakes: mistakes || [], alts: alts || []
    });
  }

  // —— 深蹲类
  ex('bb-squat', '杠铃深蹲', 'squat', ['barbell'], ['quads', 'glutes'], ['hams', 'core'], 2,
    ['脚与肩同宽，脚尖略外 15°～30°', '吸气收紧核心，先屈髋再屈膝，膝盖顺脚尖方向', '到大腿平行或略低，脚跟离地前启动向上'],
    ['膝盖内扣', '起身时屁股先抬、上身过度前倾'],
    ['goblet-squat', 'leg-press']);
  ex('goblet-squat', '高脚杯深蹲', 'squat', ['dumbbell'], ['quads', 'glutes'], ['core'], 1,
    ['双手抱哑铃一端贴胸，肘部向下', '下蹲时肘在膝盖内侧，躯干保持直立'],
    ['哑铃离身体太远导致前倾', '脚跟离地'],
    ['bb-squat', 'bw-squat']);
  ex('leg-press', '腿举', 'squat', ['machine'], ['quads', 'glutes'], ['hams'], 1,
    ['脚踩踏板中部，与髋同宽或略宽', '下放到膝盖约 90°，腰臀贴住靠垫', '蹬起时膝盖保留微屈'],
    ['下放过深导致骨盆后倾', '膝盖完全锁死'],
    ['bb-squat', 'bw-squat']);
  ex('bw-squat', '徒手深蹲', 'squat', ['bodyweight'], ['quads', 'glutes'], ['core'], 1,
    ['双手前平举帮助平衡', '下蹲到大腿平行，起身时脚掌均匀发力'],
    ['下蹲太快失去控制', '只蹲一半'],
    ['goblet-squat']);
  ex('split-squat', '保加利亚分腿蹲', 'squat', ['dumbbell', 'bench'], ['quads', 'glutes'], ['core'], 2,
    ['后脚背放凳上，前脚离凳约一大步', '下蹲时躯干略前倾，前脚膝盖不超过脚尖太多'],
    ['前脚太近导致膝盖压力大', '身体左右晃动'],
    ['lunge', 'bb-squat']);
  ex('lunge', '行走箭步蹲', 'squat', ['bodyweight'], ['quads', 'glutes'], ['core'], 1,
    ['向前迈一大步，后膝接近地面不触地', '起身时用前脚脚跟发力'],
    ['步幅过小', '膝盖内扣'],
    ['split-squat']);
  ex('smith-squat', '史密斯深蹲', 'squat', ['smith'], ['quads', 'glutes'], ['core'], 1,
    ['杆放斜方肌，脚比常规深蹲略前移', '下放至平行，靠固定轨迹保证稳定'],
    ['安全带卡位没调好', '完全依赖器械导致核心不发力'],
    ['bb-squat']);

  // —— 髋铰链
  ex('rdl', '罗马尼亚硬拉', 'hinge', ['barbell'], ['hams', 'glutes'], ['back', 'core'], 2,
    ['膝微屈固定，髋部向后推，杆贴腿下滑', '到大腿后侧有拉伸感即起，不要触地', '起身靠髋部前顶，不要靠腰拉'],
    ['弓背', '把动作做成深蹲'],
    ['db-rdl', 'goodmorning']);
  ex('db-rdl', '哑铃罗马尼亚硬拉', 'hinge', ['dumbbell'], ['hams', 'glutes'], ['back'], 1,
    ['哑铃贴大腿前侧下滑', '肩胛骨收紧，不要圆肩'],
    ['哑铃离身体太远', '用腰代偿'],
    ['rdl']);
  ex('deadlift', '传统硬拉', 'hinge', ['barbell'], ['hams', 'glutes', 'back'], ['quads', 'core'], 3,
    ['杆在脚掌中部上方，胫骨几乎贴杆', '夹紧背阔肌再起，杆贴腿垂直上升', '站直时髋膝同时锁定，不要后仰'],
    ['起杆时屁股先翘', '弓背导致腰椎压力'],
    ['rdl', 'hip-thrust']);
  ex('hip-thrust', '杠铃臀推', 'hinge', ['barbell', 'bench'], ['glutes'], ['hams'], 1,
    ['上背靠凳沿，杆垫护垫放在髋部', '顶到躯干与大腿成一条线，臀肌主动收缩 1 秒'],
    ['用腰过度后仰', '顶起后膝盖外翻'],
    ['hip-bridge', 'rdl']);
  ex('kb-swing', '壶铃摆荡', 'hinge', ['kettlebell'], ['glutes', 'hams'], ['core'], 2,
    ['髋铰链蓄力，壶铃摆到胸口高度', '手臂放松，力量来自髋部爆发'],
    ['做成深蹲', '用手臂甩'],
    ['rdl']);
  ex('leg-curl', '腿弯举', 'hinge', ['machine'], ['hams'], [], 1,
    ['脚踝垫贴紧跟腱上方', '收缩时不要抬臀，离心放慢'],
    ['用惯性甩', '幅度不完整'],
    ['db-rdl']);
  ex('goodmorning', '杠铃早安式', 'hinge', ['barbell'], ['hams', 'glutes'], ['back'], 3,
    ['杆放斜方肌，膝微屈，髋后推至躯干近水平', '全程背部中立'],
    ['重量过大弓背', '膝盖过度弯曲'],
    ['rdl']);

  // —— 水平推
  ex('bb-bench', '杠铃卧推', 'pushH', ['barbell', 'bench'], ['chest'], ['triceps', 'shoulders'], 2,
    ['肩胛后缩下沉贴凳，脚踩实', '杆下放到胸骨中下段，肘约 45°～75°', '推起时保持肩胛不散'],
    ['肘部过度外展成 90°', '臀部离凳、弓腰起桥过度'],
    ['db-bench', 'machine-press']);
  ex('db-bench', '哑铃卧推', 'pushH', ['dumbbell', 'bench'], ['chest'], ['triceps', 'shoulders'], 1,
    ['两只哑铃在肩上方，掌心朝前', '下放到胸侧，肘低于肩不深于舒适范围'],
    ['左右不同步', '下放过深拉伤肩前侧'],
    ['bb-bench', 'pushup']);
  ex('incline-db', '上斜哑铃卧推', 'pushH', ['dumbbell', 'bench'], ['chest'], ['shoulders', 'triceps'], 1,
    ['凳角 30° 左右，最练上胸', '下放位置在上胸两侧'],
    ['角度过大变成肩推', '耸肩'],
    ['bb-bench']);
  ex('pushup', '俯卧撑', 'pushH', ['bodyweight'], ['chest'], ['triceps', 'core'], 1,
    ['手在肩下方略宽，身体一条直线', '下放至胸口离地一拳，肘约 45°'],
    ['塌腰', '只做半程'],
    ['db-bench', 'machine-press']);
  ex('dip', '双杠臂屈伸', 'pushH', ['bodyweight'], ['chest', 'triceps'], ['shoulders'], 2,
    ['身体略前倾练胸，垂直练三头', '下放到上臂平行地面即可'],
    ['下放过深压肩', '耸肩'],
    ['cable-pushdown', 'pushup']);
  ex('machine-press', '器械推胸', 'pushH', ['machine'], ['chest'], ['triceps'], 1,
    ['座椅高度让把手在胸中部', '推出时不要锁死肘'],
    ['坐太靠后导致肩前顶', '半程'],
    ['db-bench']);
  ex('cable-fly', '绳索夹胸', 'pushH', ['cable'], ['chest'], [], 1,
    ['站弓步，双臂划弧在胸前汇合', '肘保持微屈固定角度'],
    ['变成推举', '重量过大借力'],
    ['db-fly']);
  ex('db-fly', '哑铃飞鸟', 'pushH', ['dumbbell', 'bench'], ['chest'], [], 2,
    ['肘微屈，下放到胸侧有拉伸感', '用"抱大树"的轨迹'],
    ['下放过深', '肘部弯曲成推举'],
    ['cable-fly']);

  // —— 垂直推
  ex('ohp', '站姿杠铃推举', 'pushV', ['barbell'], ['shoulders'], ['triceps', 'core'], 2,
    ['杆在锁骨前，握距略宽于肩', '推起时头略后让杆过面部，锁定后收回'],
    ['腰部后仰代偿', '推过头顶时不耸肩'],
    ['db-ohp', 'machine-shoulder']);
  ex('db-ohp', '坐姿哑铃推举', 'pushV', ['dumbbell', 'bench'], ['shoulders'], ['triceps'], 1,
    ['背靠凳，哑铃在耳侧，掌心朝前', '推到头顶上方但不要相撞'],
    ['肘完全外展', '下放到肩以下'],
    ['ohp']);
  ex('machine-shoulder', '器械肩推', 'pushV', ['machine'], ['shoulders'], ['triceps'], 1,
    ['座椅调到把手与耳同高', '推起时肘不要完全锁死'],
    ['重量过大耸肩', '轨迹不完整'],
    ['db-ohp']);
  ex('lateral-raise', '哑铃侧平举', 'pushV', ['dumbbell'], ['shoulders'], [], 1,
    ['肘微屈，向侧前方抬起至与肩同高', '想象"倒水"让肘高于手腕'],
    ['耸肩借力', '甩起来'],
    ['cable-lateral']);
  ex('cable-lateral', '绳索侧平举', 'pushV', ['cable'], ['shoulders'], [], 1,
    ['绳索从身体后侧拉出，全程张力', '抬到肩高停 1 秒'],
    ['身体侧倾借力'],
    ['lateral-raise']);
  ex('face-pull', '面拉', 'pullH', ['cable'], ['back', 'shoulders'], [], 1,
    ['绳放高位，拉向眉眼高度，双手向两侧分开', '肩胛骨后缩，像"拉弓"'],
    ['重量过大变成划船', '耸肩'],
    ['reverse-fly']);

  // —— 垂直拉
  ex('pullup', '引体向上', 'pullV', ['pullupbar'], ['lats', 'back'], ['biceps', 'core'], 3,
    ['正握略宽于肩，起始先沉肩', '胸口向杆靠，肘向下向后拉'],
    ['摆荡借力', '只做下半程'],
    ['lat-pulldown', 'band-pulldown']);
  ex('lat-pulldown', '高位下拉', 'pullV', ['machine', 'cable'], ['lats'], ['biceps', 'back'], 1,
    ['握距略宽于肩，身体略后倾 10°', '拉到锁骨附近，肘往腰部方向'],
    ['用身体后仰甩', '拉到颈后（伤肩）'],
    ['pullup', 'cable-row']);
  ex('band-pulldown', '弹力带下拉', 'pullV', ['band'], ['lats'], ['biceps'], 1,
    ['弹力带固定在高处', '双手向两侧下方拉，肘贴身体'],
    ['带子松垮没张力'],
    ['lat-pulldown']);
  ex('straight-arm', '直臂下压', 'pullV', ['cable'], ['lats'], [], 1,
    ['手臂近乎伸直，从高向髋部下压', '感受背阔肌收缩'],
    ['变成三头下压'],
    ['lat-pulldown']);

  // —— 水平拉
  ex('bb-row', '杠铃划船', 'pullH', ['barbell'], ['back', 'lats'], ['biceps', 'core'], 2,
    ['髋铰链姿势，躯干约 45°', '把杆拉向肚脐，肘贴身体'],
    ['身体上下起伏借力', '弓背'],
    ['db-row', 'cable-row']);
  ex('db-row', '单臂哑铃划船', 'pullH', ['dumbbell', 'bench'], ['back'], ['lats', 'biceps'], 1,
    ['一手一膝撑凳，背保持水平', '肘向髋部方向拉，肩胛后缩'],
    ['身体旋转', '只用手臂拉'],
    ['bb-row']);
  ex('cable-row', '坐姿绳索划船', 'pullH', ['machine', 'cable'], ['back'], ['lats', 'biceps'], 1,
    ['胸口挺起，膝盖微屈', '拉到手把接近腹部，肩胛后缩'],
    ['身体前后大幅晃动', '耸肩'],
    ['db-row']);
  ex('reverse-fly', '反向飞鸟', 'pullH', ['dumbbell', 'bench'], ['shoulders', 'back'], [], 1,
    ['俯身或坐姿前倾，肘微屈', '向两侧打开到与肩同高'],
    ['重量过大变划船'],
    ['face-pull']);

  // —— 手臂
  ex('bb-curl', '杠铃弯举', 'arms', ['barbell'], ['biceps'], [], 1,
    ['肘固定在体侧，不前后摆', '顶峰收缩 1 秒，离心放慢'],
    ['用腰甩', '幅度不完整'],
    ['db-curl', 'cable-curl']);
  ex('db-curl', '哑铃锤式弯举', 'arms', ['dumbbell'], ['biceps'], [], 1,
    ['拇指朝上握，肘贴身体', '不要耸肩'],
    ['借力甩'],
    ['bb-curl']);
  ex('cable-curl', '绳索弯举', 'arms', ['cable'], ['biceps'], [], 1,
    ['滑轮放低位，全程张力', '肘部稳定不移动'],
    ['重量过大身体后仰'],
    ['db-curl']);
  ex('cgbp', '窄距卧推', 'arms', ['barbell', 'bench'], ['triceps'], ['chest', 'shoulders'], 2,
    ['握距与肩同宽，肘贴身体', '下放到胸下段'],
    ['握太窄手腕痛', '肘外展'],
    ['cable-pushdown']);
  ex('cable-pushdown', '绳索下压', 'arms', ['cable'], ['triceps'], [], 1,
    ['肘固定在体侧，只动小臂', '底部伸直并挤压三头'],
    ['身体前倾借力', '肘部前后移动'],
    ['cgbp']);
  ex('overhead-ext', '过头臂屈伸', 'arms', ['dumbbell'], ['triceps'], [], 1,
    ['双手握哑铃置于脑后', '下放到有拉伸感，肘朝前不散开'],
    ['肘部外扩', '腰部后仰'],
    ['cable-pushdown']);

  // —— 核心
  ex('plank', '平板支撑', 'core', ['bodyweight'], ['core'], ['shoulders'], 1,
    ['肘在肩正下方，身体一条直线', '收臀夹紧，保持 30～60 秒'],
    ['塌腰翘臀', '憋气'],
    ['dead-bug']);
  ex('dead-bug', '死虫式', 'core', ['bodyweight'], ['core'], [], 1,
    ['腰贴地，对侧手脚同时伸展', '呼气时伸，吸气收回'],
    ['腰部离地'],
    ['plank']);
  ex('hanging-leg-raise', '悬垂举腿', 'core', ['pullupbar'], ['core'], ['lats'], 2,
    ['先沉肩，再卷骨盆把腿抬起', '控制下放，不摆荡'],
    ['用摆荡借力'],
    ['crunch']);
  ex('crunch', '卷腹', 'core', ['bodyweight'], ['core'], [], 1,
    ['下巴微收，卷起上背而不是抬头', '下放时肩胛不落地'],
    ['用手拉脖子'],
    ['dead-bug']);
  ex('side-plank', '侧平板', 'core', ['bodyweight'], ['core'], [], 1,
    ['肘在肩下，髋部抬起成一条线', '两侧各 30 秒'],
    ['髋部下沉'],
    ['plank']);

  // —— 小腿
  ex('calf-raise', '站姿提踵', 'calves', ['bodyweight'], ['calves'], [], 1,
    ['前脚掌踩实，脚跟下放到最低', '顶到最高点停 1 秒，有器械时手里拿哑铃或上器械加阻力'],
    ['幅度太小', '弹震'],
    ['seated-calf']);
  ex('seated-calf', '坐姿提踵', 'calves', ['machine'], ['calves'], [], 1,
    ['膝盖垫压住大腿下段', '全程慢速，20 次以上也不怕'],
    ['用惯性'],
    ['calf-raise']);

  // —— 有氧
  ex('incline-walk', '坡度走', 'cardio', ['cardio'], [], [], 1,
    ['坡度 8～12%，速度 4～5km/h', '能说短句的强度，20～40 分钟'],
    ['扶把手导致强度虚高'],
    []);
  ex('rower', '划船机', 'cardio', ['cardio'], [], ['back'], 1,
    ['腿—髋—手顺序发力，回程反过来', '阻力档位 4～6 就够'],
    ['只用手臂拉'],
    []);
  ex('bike', '动感单车', 'cardio', ['cardio'], [], [], 1,
    ['座高调到踩到底膝微屈', '阻力以能维持 20 分钟为准'],
    ['座太低伤膝'],
    []);
  ex('jump-rope', '跳绳', 'cardio', ['bodyweight'], [], ['calves'], 1,
    ['手腕摇绳，跳起 2～3cm 即可', '每组 60～90 秒'],
    ['跳太高', '膝盖锁死落地'],
    []);

  /* ---------------- 器械替代：满足其一即可 ---------------- */
  var ALT = {
    'lat-pulldown': ['machine', 'cable'],
    'cable-row': ['machine', 'cable'],
    'db-fly': ['bench'],
    'reverse-fly': ['bench'],
    'hip-thrust': ['bench'],
    'split-squat': ['bench'],
    'incline-db': ['bench'],
    'db-ohp': ['bench'],
    'db-row': ['bench'],
    'overhead-ext': ['bench']
  };
  E.forEach(function (ex) {
    if (ALT[ex.id]) ex.alt = ALT[ex.id];
  });

  /* ---------------- 食物库（每 100g） ---------------- */
  // [名称, 热量, 蛋白, 碳, 脂肪, 类别, 备注]
  var FOODS = [
    // 蛋白源
    ['鸡胸肉（生）', 120, 23, 0, 2.6, 'protein', '性价比最高，煎烤蒸都行'],
    ['鸡腿肉（去皮）', 145, 19, 0, 7, 'protein', '比鸡胸嫩，脂肪略高'],
    ['牛里脊', 143, 22, 0, 5, 'protein', '铁含量高，适合减脂期'],
    ['瘦猪里脊', 155, 21, 0, 7, 'protein', '中餐最容易买到的瘦蛋白'],
    ['三文鱼', 208, 20, 0, 13, 'protein', '富含 omega-3，脂肪已够，不用另加油'],
    ['虾仁', 99, 20, 0.9, 1.1, 'protein', '极低脂，适合减脂期加餐'],
    ['金枪鱼罐头（水浸）', 116, 26, 0, 1, 'protein', '开罐即食，注意钠含量'],
    ['北豆腐', 98, 12, 3, 5, 'protein', '植物蛋白，素食主力'],
    ['鸡蛋', 143, 13, 1.1, 9.5, 'protein', '一个约 50g，全蛋营养更全'],
    ['蛋白（蛋清）', 52, 11, 0.7, 0.2, 'protein', '要控脂时替换全蛋'],
    ['乳清蛋白粉', 380, 80, 6, 4, 'protein', '一勺 30g 约 24g 蛋白，方便补量'],
    ['无糖希腊酸奶', 59, 10, 3.6, 0.4, 'protein', '高蛋白零食，看配料表选无糖'],
    ['脱脂牛奶', 34, 3.4, 5, 0.1, 'protein', '补钙，热量低'],
    ['全脂牛奶', 61, 3.2, 4.8, 3.3, 'protein', '增肌期更香，热量也更高'],
    ['豆浆（无糖）', 31, 3, 1.2, 1.6, 'protein', '食堂最易得的植物蛋白'],
    ['豆干', 140, 16, 5, 7, 'protein', '凉拌或炒菜，蛋白密度不错'],

    // 碳水源
    ['米饭（熟）', 116, 2.6, 25.9, 0.3, 'carb', '食堂一碗约 200g'],
    ['生燕麦', 389, 16.9, 66, 6.9, 'carb', '早餐主力，40g 一份'],
    ['红薯', 86, 1.6, 20, 0.1, 'carb', '饱腹感强，蒸煮即可'],
    ['土豆', 77, 2, 17, 0.1, 'carb', '蒸土豆比薯条好一万倍'],
    ['全麦面包', 246, 9, 46, 3.5, 'carb', '两片约 60g'],
    ['馒头', 223, 7, 47, 1.1, 'carb', '食堂常见，注意配蛋白'],
    ['意大利面（熟）', 158, 5.8, 31, 0.9, 'carb', '低 GI，适合训练前后'],
    ['玉米', 106, 4, 22, 1.2, 'carb', '一根中等约 200g'],
    ['白粥', 46, 1.1, 9.9, 0.3, 'carb', '热量低但饱腹差，别只喝粥'],
    ['香蕉', 89, 1.1, 22.8, 0.3, 'carb', '训练前 30 分钟吃一根'],

    // 脂肪源
    ['橄榄油', 884, 0, 0, 100, 'fat', '10g 约 88kcal，够炒一份菜'],
    ['花生酱', 588, 25, 20, 50, 'fat', '选无糖无氢化的，一勺 15g'],
    ['杏仁', 579, 21, 22, 50, 'fat', '一小把 20g 约 116kcal'],
    ['核桃', 654, 15, 14, 65, 'fat', '富含 omega-3，2～3 个即一份'],
    ['牛油果', 160, 2, 9, 15, 'fat', '半个约 100g，配沙拉'],

    // 蔬果
    ['西兰花', 34, 2.8, 7, 0.4, 'veg', '水煮或清炒，2 分钟断生'],
    ['菠菜', 23, 2.9, 3.6, 0.4, 'veg', '焯水去草酸'],
    ['番茄', 18, 0.9, 3.9, 0.2, 'veg', '生吃或炒蛋'],
    ['黄瓜', 15, 0.7, 3.6, 0.1, 'veg', '加餐解馋'],
    ['生菜', 15, 1.4, 2.9, 0.2, 'veg', '沙拉基底'],
    ['蘑菇', 22, 3.1, 3.3, 0.3, 'veg', '鲜味来源，少放油'],
    ['青椒', 20, 0.9, 4.6, 0.2, 'veg', '配肉炒'],
    ['芦笋', 20, 2.2, 3.9, 0.1, 'veg', '清炒或烤'],
    ['紫甘蓝', 25, 1.4, 6, 0.1, 'veg', '切丝拌沙拉'],
    ['苹果', 52, 0.3, 14, 0.2, 'fruit', '加餐首选，一个约 200g'],
    ['蓝莓', 57, 0.7, 14, 0.3, 'fruit', '花青素高']
  ].map(function (f) {
    return { name: f[0], kcal: f[1], p: f[2], c: f[3], f: f[4], role: f[5], note: f[6] };
  });

  /* ---------------- 每个训练日练哪些肌群 ---------------- */
  var SPLITS = {
    full: {
      label: '全身（A/B 交替）',
      days: [
        { name: '全身 A', targets: ['quads', 'chest', 'back', 'shoulders', 'core'], patterns: ['squat', 'pushH', 'pullH', 'pullV', 'pushV', 'core'] },
        { name: '全身 B', targets: ['hams', 'glutes', 'lats', 'shoulders', 'core', 'triceps'], patterns: ['hinge', 'pullV', 'pullH', 'pushV', 'arms', 'core', 'squat'] }
      ]
    },
    upperLower: {
      label: '上下肢分化',
      days: [
        { name: '上肢 A', targets: ['chest', 'back', 'shoulders', 'biceps', 'triceps'], patterns: ['pushH', 'pushV', 'pullH', 'pullV', 'arms', 'core'] },
        { name: '下肢 A', targets: ['quads', 'hams', 'glutes', 'calves', 'core'], patterns: ['squat', 'hinge', 'calves', 'core'] },
        { name: '上肢 B', targets: ['back', 'lats', 'chest', 'shoulders', 'biceps'], patterns: ['pullH', 'pullV', 'pushH', 'pushV', 'arms', 'core'] },
        { name: '下肢 B', targets: ['hams', 'glutes', 'quads', 'calves', 'core'], patterns: ['hinge', 'squat', 'calves', 'core'] }
      ]
    },
    ppl: {
      label: '推 / 拉 / 腿',
      days: [
        { name: '推（胸肩三头）', targets: ['chest', 'shoulders', 'triceps'], patterns: ['pushH', 'pushV', 'arms'] },
        { name: '拉（背二头）', targets: ['lats', 'back', 'biceps'], patterns: ['pullH', 'pullV', 'arms'] },
        { name: '腿（股四臀腘绳）', targets: ['quads', 'glutes', 'hams', 'calves'], patterns: ['squat', 'hinge', 'calves'] },
        { name: '推 · 肩主导', targets: ['shoulders', 'chest', 'triceps'], patterns: ['pushV', 'pushH', 'arms'] },
        { name: '拉 · 背阔主导', targets: ['lats', 'back', 'biceps'], patterns: ['pullV', 'pullH', 'arms'] },
        { name: '腿 · 后链主导', targets: ['hams', 'glutes', 'quads', 'core'], patterns: ['hinge', 'squat', 'core'] }
      ]
    }
  };

  return {
    muscles: MUSCLES,
    muscleShort: MUSCLE_SHORT,
    equipment: EQUIPMENT,
    exercises: E,
    foods: FOODS,
    splits: SPLITS
  };
})();
