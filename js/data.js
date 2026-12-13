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
    ['双手各持一只哑铃置于脑后', '下放到有拉伸感，肘朝前不散开'],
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

  /* ---------------- 器械细则（一台机器一条，供「器械指南」使用） ----------------
   * cat: cardio 有氧 / machine 力量器械 / free 自由重量 / tool 小工具
   * looks: 怎么认出它（新手最重要的字段）
   */
  var GEAR = [];
  function gear(id, cat, name, looks, usage, adjust, safety, ex, alt) {
    GEAR.push({ id: id, cat: cat, name: name, looks: looks, usage: usage, adjust: adjust, safety: safety, exercises: ex || [], alt: alt || '' });
  }

  // —— 有氧
  gear('treadmill', 'cardio', '跑步机',
    '长跑带 + 两侧扶手，面板上有速度、坡度键，扶手上有个红色安全夹。',
    ['先站到两侧踏板上，再按启动，速度从 4km/h 起', '坡度走比跑步更护膝：坡度 8～12%，速度 4～5km/h，20～40 分钟', '结束时先降速到 3km/h 再按停止，等跑带停稳再下机'],
    ['安全夹要夹在衣服下摆，摔倒时会自动停机', '坡度键和速度键分开按，别一次加太多'],
    ['不要从跑带侧面直接跨上去', '倒着走、跑带上看手机都是常见事故来源'],
    ['incline-walk'], '户外快走、爬楼梯、椭圆机');
  gear('elliptical', 'cardio', '椭圆机',
    '两个长长的踏板 + 可以推拉的手柄，脚踩上去不离地，轨迹像椭圆形。',
    ['双脚踩实踏板，手柄跟着推拉，手脚反向运动', '阻力档 5～8，保持能说短句的强度，20～40 分钟', '想练下肢多些就把阻力调高、用手柄少发力'],
    ['面板上通常有阻力 + / −，有的机型还能调坡度或步幅', '起步先蹬两下再开始计时'],
    ['别把整个上身重量压在手柄上', '膝盖别完全锁死'],
    [], '快走上坡、动感单车、划船机');
  gear('spin-bike', 'cardio', '动感单车',
    '一个大的飞轮 + 座垫 + 横梁上的阻力旋钮（有的用按键）。',
    ['座垫高度调到「踩到底时膝盖微屈」', '阻力旋钮先调松，热身 5 分钟再加重', '坐着骑 20～30 分钟，或 30 秒快 / 90 秒慢交替'],
    ['座垫只能调高度和前后，把手也能上下调', '旋钮顺时针加重、逆时针减轻'],
    ['座太低会磨膝盖，这是最常见的错误', '站起来骑时身体别左右甩'],
    ['bike'], '户外骑车、快走、椭圆机');
  gear('rower', 'cardio', '划船机',
    '一条滑轨 + 可滑动的座垫 + 前面的拉手，风阻或水阻机型有个阻力箱。',
    ['发力顺序：腿蹬 → 髋后伸 → 手臂拉，回程反过来', '阻力档 4～6 就够，档位大会伤腰', '20 分钟以上，或 500m 一组做 4～6 组'],
    ['阻尼/档位旋钮通常在侧面或前面', '脚带要绑紧脚背，别只放脚掌'],
    ['弓背拉是腰伤高发原因', '别只用手臂划，腿是主力'],
    ['rower'], '毛巾划船 + 徒手深蹲（仅热身）、弹力带划船');
  gear('stair-climber', 'cardio', '爬楼机 / 登山机',
    '两个上下交替运动的踏板，两侧有长扶手，看起来像在爬永远爬不完的楼梯。',
    ['身体直立站上去，别趴扶手', '从慢档开始，10～20 分钟', '想减脂就把手放开、身体稳住，心率会立刻上去'],
    ['档位按钮在面板上，部分机型能调步幅'],
    ['手扶太重会大幅降低消耗，还容易伤肩', '穿薄底鞋更稳'],
    [], '爬楼梯、坡度走、椭圆机');
  gear('jump-rope', 'cardio', '跳绳',
    '一根带轴承手柄的绳，健身房角落常备。',
    ['手腕摇绳，跳起 2～3cm 即可', '每组 60～90 秒，组间休息 30 秒，做 5～8 组', '减脂期放力量训练之后'],
    ['绳长：踩住中间，手柄到腋下差不多'],
    ['膝盖锁死落地最容易伤膝', '水泥地上跳记得垫层'],
    [], '原地高抬腿、开合跳');

  // —— 力量器械
  gear('leg-press', 'machine', '腿举机',
    '一个 45° 斜靠的椅背 + 大脚踏板 + 两侧配重插销，看起来像躺着的推车。',
    ['背和臀贴紧靠垫，脚与髋同宽踩踏板中部', '下放到膝盖约 90°，蹬起时膝盖留一点弯曲不锁死', '重量以能控制 10～12 次为准'],
    ['靠背角度可调，调到腰不悬空', '安全挡块决定起始位，新手一定先调好'],
    ['下放太深会让骨盆后倾、腰离开靠垫', '不要用手推膝盖借力'],
    ['leg-press'], '高脚杯深蹲、徒手深蹲 + 慢速离心');
  gear('leg-curl', 'machine', '腿弯举机',
    '俯卧或坐姿的垫子 + 一个可调的脚踝滚垫，动作是「勾小腿」。',
    ['脚踝垫贴紧跟腱上方，别压在脚背上', '勾到最大位置停 1 秒，再用 3 秒慢慢放', '12～15 次 × 3 组'],
    ['滚垫前后位置决定杠杆，调到脚踝正好卡住', '坐姿机型还要调靠背'],
    ['用惯性甩起来等于白练还伤膝', '重量过大时膝盖会代偿'],
    ['leg-curl'], '哑铃罗马尼亚硬拉、臀桥');
  gear('leg-extension', 'machine', '腿屈伸机',
    '坐姿 + 小腿前侧有一根挡垫，动作是「伸小腿」。',
    ['背贴靠垫，伸到接近伸直但别猛锁膝', '顶峰停 1 秒，慢放 3 秒', '10～12 次 × 3 组'],
    ['座椅前后要让膝关节对准机器的转轴', '挡垫高度调到小腿下段'],
    ['膝前侧疼痛时减重量、减幅度', '别靠甩腿完成'],
    [], '徒手靠墙静蹲、箭步蹲（幅度小）');
  gear('seated-row', 'machine', '坐姿划船机',
    '有个胸垫顶住身体 + 两个前拉把手，坐下膝盖微屈踩踏板。',
    ['胸口贴住胸垫，把手拉到腹部，肩胛骨向后夹', '慢放 2 秒，别让配重砸回去', '10～12 次 × 3 组'],
    ['座椅高度让把手与肚脐同高', '胸垫前后可调，让手臂能自然伸直'],
    ['身体前后大幅晃动就是重量过大', '耸肩会让斜方肌代偿'],
    ['cable-row'], '单臂哑铃划船、弹力带划船');
  gear('lat-pulldown', 'machine', '高位下拉',
    '头顶一根横杆，座椅前有个可调的大腿挡垫，防止人被拉起来。',
    ['握距略宽于肩，先沉肩再拉', '拉到锁骨附近，肘向腰的方向走', '慢放 3 秒，10～12 次 × 3 组'],
    ['挡腿垫压紧大腿，不然会浮起来', '有的机型可换窄握把手'],
    ['拉到颈后是伤肩动作，别做', '别靠身体后仰甩重量'],
    ['lat-pulldown'], '弹力带下拉、引体向上（助力）');
  gear('chest-press', 'machine', '推胸机',
    '坐姿，两个向前推的把手，座位可调高，轨迹是水平的。',
    ['把手调到与胸中部齐平，肩胛骨贴住靠垫', '推出时肘不锁死，回程慢放', '10～12 次 × 3 组'],
    ['座椅高度决定把手位置，这是唯一要调的', '部分机型有起始位挡块'],
    ['坐太靠后会让肩前顶', '别用爆发力推'],
    ['machine-press'], '哑铃卧推、俯卧撑（可用书包装书加压）');
  gear('shoulder-press', 'machine', '肩推机',
    '坐姿，两个向上推的把手，靠背通常较直。',
    ['把手调到耳朵高度，向上推到头顶上方', '肘别完全锁死，回程到耳朵高度', '10～12 次 × 3 组'],
    ['座椅高度是唯一关键调节'],
    ['别耸肩，别用腰后仰借力'],
    ['machine-shoulder'], '哑铃推举、水瓶推举');
  gear('pec-deck', 'machine', '蝴蝶机 / 夹胸机',
    '坐姿，两侧有可开合的大臂垫或把手，动作像抱大树。',
    ['大臂贴住臂垫，向中间夹，顶峰停 1 秒', '回程只到有轻微拉伸感，不要过深', '12～15 次 × 3 组'],
    ['座椅高度让把手与胸同高', '起始角度可调，肩不好就把起始位收窄'],
    ['过大幅度会拉扯肩前侧', '别用甩的方式合拢'],
    ['db-fly'], '哑铃飞鸟、弹力带夹胸');
  gear('hip-abduction', 'machine', '髋外展 / 内收机',
    '坐姿，两侧有可开合的腿垫；一个方向是向外打开（外展），有的是双向机型。',
    ['外展练臀中肌，内收练大腿内侧', '慢速 15～20 次，顶峰停 1 秒', '每组之间别省热身'],
    ['起始角度挡位决定幅度，第一次先用小幅度'],
    ['别用爆发力，髋部弹响时减幅度'],
    [], '侧卧抬腿、弹力带侧向走');
  gear('calf-machine', 'machine', '提踵机',
    '站姿机型有肩垫和脚踏板，坐姿机型有压膝的垫子。',
    ['脚跟下放到最低，顶到最高停 1 秒', '15～20 次 × 3 组，慢速做', '每周 8～12 组比较合适'],
    ['站姿机型的肩垫高度要能站稳', '脚掌前半部分踩在踏板边缘'],
    ['幅度太小等于没练', '弹震式提踵容易伤跟腱'],
    ['calf-raise', 'seated-calf'], '台阶提踵 + 书包负重');
  gear('smith-machine', 'machine', '史密斯机',
    '两根竖直导轨架着一根杠铃，杆上有可旋转的挂钩，能挂在任意高度。',
    ['先挂好挂钩再上片，转一下手腕就能解锁', '深蹲时脚可以比自由杠铃略前移', '卧推、肩推也能用'],
    ['安全卡位要设在低于动作最低点一格', '挂钩高度决定起始位'],
    ['固定轨迹会替你稳定，别只练史密斯而完全不碰自由重量', '别在没挂好钩时松手'],
    ['smith-squat'], '深蹲架 + 自由杠铃');
  gear('assisted-pullup', 'machine', '助力引体机',
    '有个膝盖跪的垫子或脚踏平台，配重片越大反而越省力。',
    ['膝跪或脚踩平台，配重从体重的 40% 起', '拉到下巴过杆，慢放 3 秒', '6～10 次 × 3 组'],
    ['配重插销在侧面，别插错方向', '把手有宽握和窄握两种'],
    ['配重不是越少越好，控制不了就是练不到', '耸肩拉不对'],
    ['pullup'], '弹力带辅助引体、高位下拉');
  gear('cable-station', 'machine', '龙门架 / 绳索站',
    '两侧立柱各有一组滑轮和配重片，高度可调，可换各种把手。',
    ['换把手前先卸力，避免配重块回落夹手', '滑轮高度决定发力方向：夹胸用平位或高位，面拉用高位', '站离器械一步到两步，让起始位就有张力'],
    ['滑轮高度通常每 10cm 一档', '配重插销要插到底'],
    ['别站在配重块正下方', '绳索磨损、起毛要及时换'],
    ['cable-fly', 'cable-row', 'face-pull', 'cable-pushdown', 'cable-curl', 'cable-lateral', 'straight-arm'], '弹力带代替大部分绳索动作');
  gear('squat-rack', 'machine', '深蹲架 / 力量架',
    '两根粗立柱 + 可调挂钩 + 横向安全销，是深蹲、肩推的底座。',
    ['挂钩高度设在略低于肩的位置，退一步就能起杆', '安全销设在动作最低点再低一格', '卧推时也可以用同一套架子'],
    ['挂钩和保险销都是插销式，两侧要对称'],
    ['大重量必须用安全销或找人保护', '起杆前确认两侧插销都到位'],
    ['bb-squat', 'ohp'], '史密斯机（轨迹固定，稳定性需求低）');

  // —— 自由重量
  gear('barbell', 'free', '杠铃 / 奥杆',
    '一根长杆 + 两端配重片和卡扣，健身房最常见的基础器械。',
    ['装片后左右对称，卡扣必须夹紧', '深蹲杆放在斜方肌上，不要压颈椎', '卧推时眼睛在杆正下方'],
    ['不同杆重：标准奥杆 20kg，短杆 10kg 左右，先问清'],
    ['不要单手拎着装好的杠铃走动', '大重量卧推必须有人保护'],
    ['bb-squat', 'rdl', 'deadlift', 'bb-row', 'ohp', 'bb-bench', 'cgbp', 'bb-curl', 'goodmorning'], '哑铃或壶铃做单侧替代');
  gear('dumbbell', 'free', '哑铃',
    '一根短杆两端固定配重，成对摆在架上，重量通常 2～40kg。',
    ['单侧动作支撑侧要稳，核心收紧不塌腰', '推举时手腕保持中立', '放下时先放膝盖再落地'],
    ['先看清哑铃上的标重是「单个」还是「一对」'],
    ['肩不适时卧推角度降到 15°～30°', '别从高处松手砸地'],
    ['goblet-squat', 'db-bench', 'db-rdl', 'db-ohp', 'lateral-raise', 'db-row', 'db-curl', 'overhead-ext', 'split-squat'], '水瓶、书包、油桶');
  gear('adjustable-dumbbell', 'free', '可调哑铃',
    '一个手柄 + 可拆卸配重片或旋钮式换重，常见于家用和部分健身房。',
    ['换重前把哑铃放回架托，别手持旋转', '确认锁扣/旋钮卡紧再举'],
    ['旋钮式要听到「咔」声才算锁好', '片式的卡扣要拧到底'],
    ['没锁紧时配重片会飞出', '别摔哑铃，内部结构容易坏'],
    ['db-bench', 'db-row', 'lateral-raise'], '固定哑铃、水瓶');
  gear('ez-bar', 'free', 'EZ 杆（曲杆）',
    '一根弯成波浪形的短杆，握上去手腕更自然。',
    ['弯举时握在中间两个斜段', '窄距卧推用它比直杆手腕舒服'],
    ['杆重通常 10kg，按实际问'],
    ['别用它做大重量深蹲/硬拉'],
    ['bb-curl', 'cgbp'], '直杆杠铃、哑铃');
  gear('hex-bar', 'free', '六角杠',
    '一个六边形的框，人站在框里握两侧把手，常见于硬拉。',
    ['站进框内，握两侧把手，蹲下起杆', '重心在身体中线，腰的压力比直杆小'],
    ['有的六角杠可以用高位把手（更容易）或低位把手'],
    ['仍然要保持背部中立，别弓背猛拉'],
    ['deadlift'], '直杆硬拉、壶铃摆荡');
  gear('kettlebell', 'free', '壶铃',
    '一个带提手的铁球，重心偏离握把。',
    ['摆荡是髋部驱动，不是深蹲，也不是用手臂甩', '高翻时让铃身翻到前臂外侧，别砸手腕'],
    ['从 8～12kg 起步', '把手上可能标有公斤数'],
    ['周围留出一臂半距离', '腰椎不适者用硬拉代替摆荡'],
    ['kb-swing'], '哑铃、水桶');

  // —— 小工具
  gear('pullup-bar', 'tool', '单杠 / 引体架',
    '固定在墙上或架上的横杆，距地约 2.2m，有的带吊环。',
    ['正握略宽于肩，起始先沉肩再拉', '拉不上去先用弹力带辅助或只做离心'],
    ['确认承重与安装，尤其门框式'],
    ['别摆荡借力', '肩部不适避免全程宽握'],
    ['pullup', 'hanging-leg-raise'], '门框引体杆、高位下拉');
  gear('resistance-band', 'tool', '弹力带',
    '一条或多条彩色胶带，阻力随拉伸长度变化。',
    ['挂点要低于胸口做划船，高于头做下拉', '阻力靠改变握距和预拉长度调节'],
    ['常见颜色对应阻力：黄/绿/蓝/黑依次更重'],
    ['挂点必须牢固，回弹会打脸', '不要踩在上面做爆发动作'],
    ['band-pulldown'], '毛巾做等长对抗');
  gear('trx', 'tool', 'TRX / 悬吊带',
    '两根从高处垂下的带子，末端有把手或脚套。',
    ['身体角度决定难度：越接近水平越难', '所有动作核心都要收紧，别塌腰'],
    ['调带子长度就能改变难度，短一点更稳'],
    ['先确认挂点牢靠', '下放速度快时会稳不住'],
    [], '自重动作 + 弹力带');
  gear('foam-roller', 'tool', '泡沫轴',
    '一根圆柱形泡沫柱，训练后放松用。',
    ['每个部位滚 30～60 秒，慢速来回', '在酸点上停 10～20 秒'],
    ['硬度选中等，太硬会很痛'],
    ['别滚腰椎，只滚背部肌肉', '关节处不要压'],
    [], '网球、水瓶（装温水）');

  /* ---------------- 居家替代：身边物品 ---------------- */  var HOUSEHOLD = [
    { item: '1.5L 矿泉水瓶', load: '≈1.5kg/个', use: '侧平举、弯举、推举、臂屈伸', note: '装满水，握瓶颈；瓶身滑，戴手套或缠毛巾' },
    { item: '5L 油桶 / 水桶', load: '≈5kg', use: '高脚杯深蹲、罗马尼亚硬拉、划船', note: '提手好握，但桶身晃，动作放慢' },
    { item: '书包塞书', load: '5～10kg', use: '深蹲、臀推、单腿蹲、负重行走', note: '双肩背好再蹲，别单肩挂着做' },
    { item: '米袋 / 面粉袋', load: '5kg / 10kg', use: '臀推压髋、硬拉、负重行走', note: '袋口先扎紧，外面再套一层' },
    { item: '椅子（实木/金属）', load: '支撑用', use: '保加利亚分腿蹲、上斜俯卧撑、坐姿推举', note: '先坐上去晃一晃，塑料折叠椅别用来蹬' },
    { item: '床沿 / 沙发边', load: '支撑用', use: '臀桥、靠墙俯卧撑、划船的支撑手', note: '床边要贴墙，别在软床上撑' },
    { item: '门框 / 门把手', load: '固定点', use: '毛巾下拉、毛巾划船、等长对抗', note: '毛巾绕在把手上要打死结；别用玻璃门' },
    { item: '毛巾', load: '阻力可调', use: '划船、面拉、三头下压、等长弯举', note: '双手各握一端，拉紧后才有阻力' },
    { item: '楼梯台阶', load: '自重 +', use: '提踵、登台阶、保加利亚蹲', note: '选有扶手的台阶，下来时慢' },
    { item: '桌沿', load: '固定点', use: '反向划船、上斜俯卧撑', note: '确认桌子不会被拉翻，别用玻璃桌面' }
  ];

  // 动作 → 居家替代方案
  var HOME = {
    'goblet-squat': [{ item: '5L 油桶', load: '≈5kg', note: '抱在胸前，手肘朝下' }, { item: '装书书包', load: '5～10kg', note: '双肩背好再蹲' }],
    'bw-squat': [{ item: '自重', load: '—', note: '想加难度就放慢下蹲 3 秒' }],
    'split-squat': [{ item: '椅子', load: '后脚搭上', note: '椅子要靠墙，别用带轮子的' }],
    'lunge': [{ item: '自重', load: '—', note: '手持水瓶可加难度' }],
    'db-bench': [{ item: '水瓶', load: '1.5～5kg', note: '躺地上做地板卧推，肘部触地即起' }],
    'pushup': [{ item: '书堆 / 台阶', load: '抬高脚', note: '脚抬高越多越难；手撑椅子则更简单' }],
    'db-ohp': [{ item: '水瓶', load: '1.5～5kg', note: '坐姿，背靠墙' }],
    'lateral-raise': [{ item: '小水瓶', load: '0.5～1.5kg', note: '重量小反而更容易做对' }],
    'db-rdl': [{ item: '油桶 / 水桶', load: '5～10kg', note: '桶贴腿下滑，别离身体太远' }],
    'hip-bridge': [{ item: '米袋', load: '5～10kg', note: '压在髋部，顶起时夹臀' }],
    'db-row': [{ item: '书包 / 水瓶', load: '5～10kg', note: '一手撑椅子或床沿' }],
    'db-curl': [{ item: '1.5L 水瓶', load: '≈1.5kg', note: '两手各一个，肘贴身体' }],
    'overhead-ext': [{ item: '水瓶', load: '1.5kg', note: '双手握住瓶身两端' }],
    'kb-swing': [{ item: '水桶', load: '5～10kg', note: '用髋部顶，手臂只当绳子' }],
    'band-pulldown': [{ item: '毛巾 + 门框', load: '阻力自调', note: '毛巾绕门把打死结，身体后倾制造阻力' }],
    'face-pull': [{ item: '毛巾', load: '阻力自调', note: '两端拉紧，向两侧分开' }],
    'cable-pushdown': [{ item: '毛巾', load: '阻力自调', note: '一端踩脚下，另一端下压' }],
    'calf-raise': [{ item: '台阶 + 书包', load: '5～10kg', note: '前脚掌踩边缘，慢慢下放' }],
    'pullup': [{ item: '门框引体杆', load: '自重', note: '先确认门框承重；也可做桌沿反向划船' }],
    'incline-walk': [{ item: '楼梯', load: '自重', note: '上楼 2 层当一组，下楼坐电梯保护膝盖' }],
    'bike': [{ item: '楼梯 / 快走', load: '自重', note: '没有单车就用快走替代，时间翻倍' }],
    'rower': [{ item: '毛巾划船 + 徒手深蹲', load: '自重', note: '只能热身，不能替代真正划船的强度' }],
    'plank': [{ item: '自重', load: '—', note: '地面不够硬就垫瑜伽垫或毯子' }],
    'dead-bug': [{ item: '自重', load: '—', note: '腰贴地是关键' }],
    'crunch': [{ item: '自重', load: '—', note: '地上垫毛巾' }],
    'hanging-leg-raise': [{ item: '门框杆 / 躺姿举腿', load: '自重', note: '没有单杠就躺地上做举腿' }],
    'goodmorning': [{ item: '书包', load: '5～10kg', note: '背在肩上，髋后推' }],
    'seated-calf': [{ item: '米袋 + 台阶', load: '5kg', note: '膝关节上压重物，慢速提踵' }]
  };
  E.forEach(function (ex) {
    if (HOME[ex.id]) ex.home = HOME[ex.id];
  });

  /* ---------------- 器械示意图（AI 生成，单视角） ---------------- */
  var GEAR_IMAGES = {
    'chest-press': 'assets/gear/chest-press-front.webp',
    'leg-press': 'assets/gear/leg-press-side.webp',
    'lat-pulldown': 'assets/gear/lat-pulldown-front.webp',
    'seated-row': 'assets/gear/seated-row-side.webp',
    'hip-abduction': 'assets/gear/hip-abduction-front.webp',
    'treadmill': 'assets/gear/treadmill-side.webp',
    'elliptical': 'assets/gear/elliptical-side.webp',
    'spin-bike': 'assets/gear/spin-bike-side.webp',
    'rower': 'assets/gear/rower-side.webp',
    'stair-climber': 'assets/gear/stair-climber-side.webp',
    'jump-rope': 'assets/gear/jump-rope-front.webp',
    'leg-curl': 'assets/gear/leg-curl-side.webp',
    'leg-extension': 'assets/gear/leg-extension-side.webp',
    'shoulder-press': 'assets/gear/shoulder-press-front.webp',
    'pec-deck': 'assets/gear/pec-deck-front.webp',
    'calf-machine': 'assets/gear/calf-machine-side.webp',
    'smith-machine': 'assets/gear/smith-machine-front.webp',
    'assisted-pullup': 'assets/gear/assisted-pullup-front.webp',
    'cable-station': 'assets/gear/cable-station-front.webp',
    'squat-rack': 'assets/gear/squat-rack-front.webp',
    'barbell': 'assets/gear/barbell-front.webp',
    'dumbbell': 'assets/gear/dumbbell-front.webp',
    'adjustable-dumbbell': 'assets/gear/adjustable-dumbbell-front.webp',
    'ez-bar': 'assets/gear/ez-bar-front.webp',
    'hex-bar': 'assets/gear/hex-bar-front.webp',
    'kettlebell': 'assets/gear/kettlebell-front.webp',
    'pullup-bar': 'assets/gear/pullup-bar-front.webp',
    'resistance-band': 'assets/gear/resistance-band-front.webp',
    'trx': 'assets/gear/trx-front.webp',
    'foam-roller': 'assets/gear/foam-roller-front.webp'
  };
  GEAR.forEach(function (g) {
    if (GEAR_IMAGES[g.id]) g.image = GEAR_IMAGES[g.id];
  });

  /* ---------------- 动作示范图（AI 生成，按需 1~2 视角） ---------------- */
  var ACTION_VIEWS = {
    'band-pulldown': ['front'],
    'bb-bench': ['side', 'front'],
    'bb-curl': ['front'],
    'bb-row': ['side', 'front'],
    'bike': ['side'],
    'bw-squat': ['side'],
    'cable-curl': ['front'],
    'cable-fly': ['front'],
    'cable-lateral': ['front'],
    'cable-row': ['side'],
    'calf-raise': ['side'],
    'cgbp': ['side'],
    'crunch': ['side'],
    'db-bench': ['side'],
    'db-curl': ['front'],
    'db-fly': ['front'],
    'db-ohp': ['front'],
    'db-rdl': ['side'],
    'db-row': ['side'],
    'dead-bug': ['side'],
    'deadlift': ['side', 'front'],
    'dip': ['side'],
    'face-pull': ['side'],
    'goblet-squat': ['side'],
    'goodmorning': ['side'],
    'hanging-leg-raise': ['side'],
    'hip-thrust': ['side'],
    'incline-db': ['side'],
    'incline-walk': ['side'],
    'jump-rope': ['front'],
    'kb-swing': ['side', 'front'],
    'lateral-raise': ['side', 'front'],
    'leg-curl': ['side'],
    'lunge': ['side'],
    'machine-shoulder': ['front'],
    'ohp': ['side', 'front'],
    'overhead-ext': ['side'],
    'plank': ['side'],
    'pullup': ['side', 'front'],
    'rdl': ['side', 'front'],
    'reverse-fly': ['front'],
    'rower': ['side'],
    'seated-calf': ['side'],
    'side-plank': ['front'],
    'smith-squat': ['front'],
    'split-squat': ['side', 'front'],
    'straight-arm': ['side'],
  };
  E.forEach(function (ex) {
    var vs = ACTION_VIEWS[ex.id];
    if (!vs) return;
    ex.images = {};
    vs.forEach(function (v) { ex.images[v] = 'assets/action/' + ex.id + '-' + v + '.webp'; });
  });

  /* ---------------- 热身与拉伸 ---------------- */
  // 依据当天动作的模式（蹲/髋铰链/推/拉/核心/小腿/有氧）匹配动态热身
  var WARMUP_GENERAL = { name: '低强度有氧', dose: '5 分钟（快走 / 椭圆 / 慢速跳绳），微微出汗即可' };

  var WARMUP_BY_PATTERN = {
    squat: [
      { name: '髋关节绕环', dose: '每侧 10 次' },
      { name: '臀桥激活', dose: '15 次，顶峰夹臀 1 秒' },
      { name: '徒手深蹲', dose: '10 次，慢速下蹲' }
    ],
    hinge: [
      { name: '髋铰链徒手练习', dose: '10 次，手扶髋向后推' },
      { name: '猫牛式', dose: '8 次，活动脊柱' },
      { name: '臀桥激活', dose: '15 次' }
    ],
    pushH: [
      { name: '肩关节绕环', dose: '前后各 10 次' },
      { name: '弹力带肩外旋', dose: '每侧 12 次' },
      { name: '跪姿俯卧撑', dose: '8 次，找肩胛发力' }
    ],
    pushV: [
      { name: '肩关节绕环', dose: '前后各 10 次' },
      { name: '弹力带外旋 + 上举', dose: '每侧 10 次' },
      { name: '空杆推举', dose: '10 次' }
    ],
    pullH: [
      { name: '肩胛骨俯卧撑', dose: '10 次' },
      { name: '弹力带下拉', dose: '15 次，先沉肩' }
    ],
    pullV: [
      { name: '肩胛骨俯卧撑', dose: '10 次' },
      { name: '悬垂放松', dose: '20 秒 × 2' }
    ],
    arms: [
      { name: '手腕绕环', dose: '各 10 次' },
      { name: '轻重量弯举', dose: '15 次，只求充血' }
    ],
    core: [
      { name: '猫牛式', dose: '8 次' },
      { name: '死虫式（轻）', dose: '每侧 6 次' }
    ],
    calves: [
      { name: '踝关节绕环', dose: '每侧 10 次' },
      { name: '扶墙提踵', dose: '15 次' }
    ],
    cardio: [
      { name: '动态腿部摆动', dose: '每侧 10 次' },
      { name: '踝关节绕环', dose: '每侧 10 次' }
    ]
  };

  // 训练后静态拉伸：按当天练到的肌群挑
  var STRETCH_BY_MUSCLE = {
    chest: { name: '门框胸肌拉伸', dose: '每侧 30 秒 × 2' },
    back: { name: '抱膝背部拉伸', dose: '30 秒 × 2' },
    lats: { name: '扶杆背阔肌拉伸', dose: '每侧 30 秒' },
    shoulders: { name: '交叉手臂肩后束拉伸', dose: '每侧 30 秒' },
    biceps: { name: '墙面二头肌拉伸', dose: '每侧 30 秒' },
    triceps: { name: '过头三头肌拉伸', dose: '每侧 30 秒' },
    quads: { name: '站姿股四头拉伸', dose: '每侧 30 秒' },
    hams: { name: '坐姿体前屈', dose: '30 秒 × 2' },
    glutes: { name: '仰卧四字拉伸', dose: '每侧 30 秒' },
    calves: { name: '推墙小腿拉伸', dose: '每侧 30 秒' },
    core: { name: '眼镜蛇式伸展', dose: '30 秒 × 2' }
  };

  /* ---------------- 热身 / 拉伸动作条目（进动作库，按类型筛选） ---------------- */
  var MOBILITY = [];
  function mob(id, kind, name, dose, muscles, cues, mistakes) {
    MOBILITY.push({ id: id, kind: kind, name: name, dose: dose, muscles: muscles || [], cues: cues, mistakes: mistakes || [] });
  }

  // —— 热身（动态）
  mob('mo-walk', 'warmup', '低强度有氧', '5 分钟', [], ['快走、椭圆或慢速跳绳都行', '目标是微微出汗、心率上来，不是练到累'], ['一上来就冲强度']);
  mob('mo-hip-circle', 'warmup', '髋关节绕环', '每侧 10 次', ['glutes'], ['手扶墙或架子站稳', '画大圆，正反各 10 次'], ['幅度太小，等于没热身']);
  mob('mo-bridge', 'warmup', '臀桥激活', '15 次', ['glutes'], ['仰卧屈膝，脚掌踩地', '顶起时夹臀 1 秒，感受臀部发力而不是腰'], ['用腰把身体顶起来']);
  mob('mo-hip-hinge', 'warmup', '髋铰链徒手练习', '10 次', ['hams', 'glutes'], ['双手扶髋，臀部向后推，膝盖微屈', '上身随髋前倾，背部保持中立'], ['做成深蹲（膝盖先弯）']);
  mob('mo-cat-cow', 'warmup', '猫牛式', '8 次', ['core'], ['四点支撑，吸气塌腰抬头，呼气拱背低头', '动作跟着呼吸走，慢速'], ['只动手臂不动脊柱']);
  mob('mo-shoulder-circle', 'warmup', '肩关节绕环', '前后各 10 次', ['shoulders'], ['手臂伸直画大圆', '正向、反向各 10 次'], ['幅度太小']);
  mob('mo-band-rotation', 'warmup', '弹力带肩外旋', '每侧 12 次', ['shoulders'], ['弹力带固定在肘部高度，上臂夹紧身体', '小臂向外转开，控制回程'], ['上臂跟着外展']);
  mob('mo-scap-pushup', 'warmup', '肩胛骨俯卧撑', '10 次', ['back'], ['俯卧撑起始位，手肘保持伸直', '只让肩胛骨下沉、后缩'], ['靠屈肘借力']);
  mob('mo-hang', 'warmup', '悬垂放松', '20 秒 × 2', ['lats'], ['双手握杠自然悬垂，肩膀放松', '感受脊柱被拉长'], ['甩动身体']);
  mob('mo-wrist', 'warmup', '手腕绕环', '各 10 次', [], ['双手向前伸直，手腕正反各绕 10 次', '顺便活动手指'], ['忽略这个环节，直接上重量']);
  mob('mo-ankle', 'warmup', '踝关节绕环', '每侧 10 次', ['calves'], ['脚尖点地画圈，正反各 10 次', '有旧伤的话幅度小一点'], ['直接跑跳']);
  mob('mo-leg-swing', 'warmup', '动态腿部摆动', '每侧 10 次', ['hams'], ['手扶墙，一条腿前后摆动', '再换成左右摆动，幅度逐渐加大'], ['一开始就甩到极限']);

  // —— 拉伸（静态）
  mob('st-chest', 'stretch', '门框胸肌拉伸', '每侧 30 秒 × 2', ['chest'], ['前臂贴门框，肘略高于肩', '身体向前转，胸肌有拉伸感即可'], ['拉到疼、耸肩']);
  mob('st-knee-back', 'stretch', '抱膝背部拉伸', '30 秒 × 2', ['back'], ['仰卧抱膝贴胸', '感受下背被拉开'], ['猛拉']);
  mob('st-lat', 'stretch', '扶杆背阔肌拉伸', '每侧 30 秒', ['lats'], ['双手扶杆，臀部向后坐', '头埋在两臂之间'], ['只弓背不坐髋']);
  mob('st-rear-delt', 'stretch', '交叉手臂肩后束拉伸', '每侧 30 秒', ['shoulders'], ['一只手臂横过胸前，另一只手压肘', '肩膀下沉不耸'], ['耸肩']);
  mob('st-biceps', 'stretch', '墙面二头肌拉伸', '每侧 30 秒', ['biceps'], ['手掌贴墙、手臂伸直，身体转开', '掌心贴墙才有效'], ['屈肘']);
  mob('st-triceps', 'stretch', '过头三头肌拉伸', '每侧 30 秒', ['triceps'], ['一只手肘朝上放在脑后，另一只手轻压', '腰不要后仰'], ['用力压到疼']);
  mob('st-quads', 'stretch', '站姿股四头拉伸', '每侧 30 秒', ['quads'], ['手抓脚踝贴向臀部，膝盖朝下', '可用墙保持平衡'], ['膝盖外翻、腰部前顶']);
  mob('st-hams', 'stretch', '坐姿体前屈', '30 秒 × 2', ['hams'], ['坐姿双腿伸直，从髋部前倾', '背尽量直，够到哪算哪'], ['弓背硬够']);
  mob('st-figure4', 'stretch', '仰卧四字拉伸', '每侧 30 秒', ['glutes'], ['仰卧，一侧脚踝搭在另一侧膝上', '抱住下方大腿向胸口拉'], ['腰部离地太多']);
  mob('st-calf-wall', 'stretch', '推墙小腿拉伸', '每侧 30 秒', ['calves'], ['双手推墙，后腿伸直、脚跟踩地', '前腿屈膝，重心前移'], ['后脚跟离地']);
  mob('st-cobra', 'stretch', '眼镜蛇式伸展', '30 秒 × 2', ['core'], ['俯卧，手掌撑地把上身推起', '髋部贴地，肩膀下沉'], ['手臂完全伸直、腰过度后仰']);

  /* 热身/拉伸里不常见的动作，配示意图（其余用文字即可） */
  var MOBILITY_IMAGES = {
    'mo-hip-hinge': 'assets/action/mo-hip-hinge.webp',
    'mo-band-rotation': 'assets/action/mo-band-rotation.webp',
    'mo-scap-pushup': 'assets/action/mo-scap-pushup.webp',
    'mo-cat-cow': 'assets/action/mo-cat-cow.webp',
    'st-chest': 'assets/action/st-chest.webp',
    'st-lat': 'assets/action/st-lat.webp',
    'st-figure4': 'assets/action/st-figure4.webp',
    'st-calf-wall': 'assets/action/st-calf-wall.webp',
    'st-cobra': 'assets/action/st-cobra.webp',
    'st-rear-delt': 'assets/action/st-rear-delt.webp',
    'st-triceps': 'assets/action/st-triceps.webp',
    'st-hams': 'assets/action/st-hams.webp'
  };
  MOBILITY.forEach(function (m) {
    if (MOBILITY_IMAGES[m.id]) m.image = MOBILITY_IMAGES[m.id];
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
    gear: GEAR,
    household: HOUSEHOLD,
    exercises: E,
    foods: FOODS,
    splits: SPLITS,
    warmupGeneral: WARMUP_GENERAL,
    warmupByPattern: WARMUP_BY_PATTERN,
    stretchByMuscle: STRETCH_BY_MUSCLE,
    mobility: MOBILITY
  };
})();
