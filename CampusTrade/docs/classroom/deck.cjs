// Run with NODE_PATH pointing to the isolated slide toolchain.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const PptxGenJS = require('pptxgenjs');
const sharp = require('sharp');
const work = path.resolve(process.argv[2]);
const output = path.resolve(process.argv[3]);
// Adapt the temporary converter copy for installed Chrome and Windows file URLs.
const converter = path.join(work, 'html2pptx.cjs');
fs.writeFileSync(converter, fs.readFileSync('C:/.claude/skills/pptx/scripts/html2pptx.js', 'utf8')
  .replace('chromium.launch(launchOptions)', "chromium.launch({...launchOptions, channel:'chrome'})")
  .replace('`file://${filePath}`', "require('node:url').pathToFileURL(filePath).href")
  .replace("el.src.replace('file://', '')", "require('node:url').fileURLToPath(el.src)"));
const html2pptx = require(converter);
const pptx = new PptxGenJS();
pptx.defineLayout({name:'Classroom',width:10,height:5.625});
pptx.layout = 'Classroom';
pptx.title = '广西科技师范学院校园二手商品管理系统';
pptx.subject = '课堂项目演示';
pptx.author = 'CampusTrade';
pptx.lang = 'zh-CN';
const C = {bg:'#f6f7f0', dark:'#133b31', green:'#176750', muted:'#4d6259', pale:'#e5efe7', white:'#ffffff', lime:'#d9f476', line:'#cbdacf'};
const xy = (x,y,w) => `left:${x}pt;top:${y}pt;width:${w}pt;`;
const t = (text,x,y,w,size,color=C.dark,bold=false) => `<p style="${xy(x,y,w)}font-size:${size}pt;color:${color};font-weight:${bold?700:400}">${text}</p>`;
const r = (x,y,w,h,bg) => `<div style="${xy(x,y,w)}height:${h}pt;background-color:${bg}"></div>`;
const wrap = (body,bg=C.bg) => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{position:relative;width:720pt;height:405pt;margin:0;background:${bg};font-family:Arial,'Microsoft YaHei',sans-serif}p,div,img{position:absolute;margin:0}p{line-height:1.22}</style></head><body>${body}</body></html>`;
const head = (n,section,title,sub) => t(`${String(n).padStart(2,'0')}  /  ${section}`,33,22,650,11,C.green,true)+t(title,33,45,654,30,C.dark,true)+t(sub,33,91,654,13,C.muted)+r(33,116,654,1,C.line);
const foot = n => r(33,373,654,1,C.line)+t('CAMPUS TRADE  /  课堂项目演示',33,382,400,9,C.muted,true)+t(`${String(n).padStart(2,'0')} / 10`,641,382,60,9,C.muted);
const block = (index,title,lines,x,y,w=202) => r(x,y,w,129,C.white)+r(x,y,w,3,C.green)+t(index,x+15,y+15,w-30,12,C.green,true)+t(title,x+15,y+40,w-30,21,C.dark,true)+lines.map((s,i)=>t(s,x+15,y+77+i*22,w-24,13,C.muted)).join('');
const step = (title,detail,x,y,w) => t(title,x,y,w,17,C.dark,true)+t(detail,x,y+25,w,12,C.muted);
const strip = (text,y=321) => r(33,y,654,33,C.pale)+t(text,45,y+8,630,13,C.green,true);
async function img(name,x,y,w,h) {
  const file = path.join(work,'shots',`${name}.png`);
  const {width,height} = await sharp(file).metadata();
  const ratio = Math.min(w/width,h/height);
  const [iw,ih] = [width*ratio,height*ratio];
  return `<img alt="${name}" src="${pathToFileURL(file).href}" style="${xy(x+(w-iw)/2,y+(h-ih)/2,iw)}height:${ih}pt">`;
}
const notes = [
  '约 25 秒｜老师好，我今天介绍的是广西科技师范学院校园二手商品管理系统。这个项目针对同学之间转让闲置物品的场景。我会先讲为什么要做，再通过实际界面演示找商品、发商品、审核和确认面交，最后说明当前版本的实现和限制。',
  '约 35 秒｜举个例子：学期结束，有同学想转让教材，也有同学正在找同一本书。群里消息一多，帖子很快就被刷走；即使找到了，也要追问价格、成色和在哪里见面。我把商品信息集中在市集上，用审核控制公开上架，再用报价和面交状态记录双方约定。',
  '约 35 秒｜游客不用登录就能浏览市集。学生登录后可以发布自己的闲置，也可以作为买家发报价；买卖双方在个人中心看交易进度。审核要切到有权限的管理员账号。接下来我会在同一浏览器切换这些角色，模拟不同人的操作。',
  '约 45 秒｜先看市集。我输入相机，系统筛出匹配的商品。除了关键词，这里还能用分类、面交地点和最高价缩小范围，或者按价格排序。我点开复古胶片相机，可以查看商品状态和卖家的描述。现在先切到发布场景，看看一件商品是怎么进入市集的。',
  '约 50 秒｜我用学生身份点发布闲置，填写校园演示相机，售价 150 元，地点选图书馆，描述里说明可以现场试机。没填完可以存草稿。我现在选择提交审核，商品会进入待审状态，还没有出现在公开市集里。',
  '约 45 秒｜进入运营工作台并切换到管理员，在商品审核里打开刚提交的校园演示相机。管理员可以批准或者退回，退回需要填写原因。这里点批准上架；随后回到市集搜索同名商品，能搜到就说明这个发布流程走通了。',
  '约 65 秒｜接下来换一件已上架的商品：秋秋的复古胶片相机。我用林同学账号报价 120 元，地点选图书馆；切换到秋秋同意后，订单变为待面交。回到林同学账号，线下验货后点确认面交，状态变为已完成。页面只记录报价、地点和状态，不发生扣款，也不需要双方都点确认。',
  '约 45 秒｜页面使用 Vue 3 和 Ant Design Vue，Vue Router 管理市集、个人中心和工作台等入口。发布、审核、报价等操作复用业务规则，数据由前端状态层写入浏览器 localStorage。所以同一个浏览器刷新后还能看到记录，换设备不能同步。账号和密码也只在本地验证，没有服务端认证。',
  '约 40 秒｜我用 Node 测试验证状态和权限规则，再用 Playwright 模拟用户点击。除了正常操作，还检查了普通学生不能进入工作台、刷新后仍能找到刚上架的商品，以及切换账号时不会把旧编辑内容存到新账号名下。这些测试证明的是本地演示路径，不是生产环境安全。',
  '约 30 秒｜总结一下，这个版本把校园二手交易从寻找商品，串到了审核、议价和面交确认。它尚未部署上线，也没有真实支付。如果要给多个同学实际使用，下一步我会接入后端和数据库，再做服务端身份认证、权限校验和部署。谢谢老师。'
];

async function main() {
  const slides = [
    wrap(r(33,26,32,4,C.lime)+t('课程项目汇报  /  CAMPUS TRADE',75,19,500,11,C.lime,true)+
      t('广西科技师范学院',33,87,650,30,C.white,true)+t('校园二手商品管理系统',33,131,654,41,C.white,true)+
      t('从寻找闲置好物，到线下确认面交',35,198,640,19,C.lime)+r(34,273,652,1,'#699182')+
      t('姓名：________',35,302,190,15,C.white)+t('学号：________',252,302,190,15,C.white)+t('班级：________',469,302,216,15,C.white)+
      t('项目背景  /  实际操作  /  技术实现',35,366,600,11,'#c5ddd3'),C.dark),
    wrap(head(2,'项目背景','为什么做校园二手市集？','群聊能发消息，但找商品、核对信息和约面交往往要反复沟通。')+
      block('01','找不到',['帖子被新消息刷走','把闲置集中到市集'],33,158)+block('02','信息不全',['价格、成色需要追问','用统一表单填写商品信息'],259,158)+block('03','约定难查',['地点和报价散在聊天里','在个人中心查看交易状态'],485,158)+strip('按关键词找到商品，确认信息后再约校内面交。')+foot(2)),
    wrap(head(3,'角色分工','三种身份，操作权限不同','课堂演示在同一浏览器中切换身份，模拟买家、卖家与管理人员。')+
      block('01','游客',['不登录也能浏览市集','查看商品与面交地点'],33,151)+block('02','学生',['登录后发布、收藏、报价','在个人中心跟进交易'],259,151)+block('03','管理员',['在运营工作台审核商品','处理举报，查看操作记录'],485,151)+strip('游客看商品 → 学生发商品 → 管理员审核 → 买卖双方约面交')+foot(3)),
    wrap(head(4,'操作演示 01','先在市集里找相机','输入关键词，也可按分类、校内地点和最高价筛选。')+
      r(33,135,176,215,C.pale)+step('输入“相机”','用关键词缩小范围。',46,159,150)+step('查看匹配商品','打开详情，核对价格、成色和面交地点。',46,238,150)+
      await img('browse',222,130,465,219)+t('实际界面  /  市集搜索结果',222,351,460,10,C.muted)+foot(4)),
    wrap(head(5,'操作演示 02','发布一件闲置：先提交审核','学生登录后填写商品信息，可保存草稿，也可直接提交审核。')+
      r(33,135,259,219,C.pale)+step('填写商品信息','校园演示相机 · 150 元',48,157,227)+step('约定默认地点','选择图书馆，描述中注明可现场试机。',48,221,224)+step('提交审核','进入待审，暂不在市集公开。',48,295,227)+
      await img('publish',312,126,375,238)+foot(5)),
    wrap(head(6,'操作演示 03','管理员批准后，商品才上架','切换到管理员，在运营工作台审核刚才提交的商品。')+
      await img('review',33,139,366,200)+r(417,135,270,219,C.pale)+step('审核商品','核对名称、分类、价格和描述。',432,158,237)+step('批准或退回','批准后公开；退回须填写说明。',432,221,237)+step('回市集验证','搜索“校园演示相机”，确认已可见。',432,284,237)+foot(6)),
    wrap(head(7,'操作演示 04','议价后，在校内确认面交','以已上架的“复古胶片相机”为例：买家报价 120 元，约在图书馆。')+
      t('买家报价   →   卖家同意   →   买家确认面交',33,128,654,17,C.green,true)+
      t('待面交',33,160,650,13,C.dark,true)+await img('handover',33,179,654,42)+
      t('已完成',33,230,650,13,C.dark,true)+await img('completed',33,249,654,42)+
      r(33,303,654,54,C.pale)+t('7 个校内面交点',45,310,620,13,C.green,true)+
      t('图书馆、北苑餐厅、科教楼、艺术楼、风雨球馆、大学生服务中心、学校北门',45,331,625,12,C.dark)+foot(7)),
    wrap(head(8,'技术实现','页面、业务规则与本地存储','用“批准上架”举例：管理员点击按钮，规则检查权限和状态，通过后保存。')+
      block('01  /  界面','页面与路由',['Vue 3 · Vue Router','Ant Design Vue · Vite'],33,154)+
      block('02  /  规则','权限与状态',['domain.js 校验操作','审核通过才转为在售'],259,154)+
      block('03  /  数据','浏览器存储',['store.js 保存状态','localStorage 刷新后保留'],485,154)+
      strip('PBKDF2 用于本地密码校验；没有服务端认证，也不跨设备同步。')+foot(8)),
    wrap(head(9,'测试验证','不仅测正常操作，也测权限边界','Node 验证业务规则；Playwright 在浏览器中执行实际操作。')+
      r(33,143,312,158,C.white)+r(365,143,322,158,C.white)+
      t('14 项',48,153,280,31,C.green,true)+t('业务规则测试',48,200,280,18,C.dark,true)+t('校验地点、账号、权限及状态变更。',48,241,275,13,C.muted)+
      t('8 项',381,153,280,31,C.green,true)+t('浏览器端到端测试',381,200,290,18,C.dark,true)+t('覆盖发布审核、面交流程和刷新后数据保留。',381,241,283,13,C.muted)+
      strip('回归用例：学生进不了工作台；换账号时关闭未提交的发布表单。')+foot(9)),
    wrap(head(10,'总结与展望','本地演示已跑通，正式上线还需要什么？','项目覆盖了从浏览、发布、审核到议价、线下面交确认的过程。')+
      r(33,143,316,151,C.dark)+t('当前版本',50,159,280,18,C.lime,true)+t('可以在本机演示完整流程',50,201,280,17,C.white,true)+t('未部署上线，不处理真实支付。',50,244,281,13,C.white)+
      r(369,143,318,151,C.pale)+t('上线前',386,159,284,18,C.green,true)+t('接入后端 API 和共享数据库',386,198,282,16,C.dark,true)+t('实现服务端认证和权限校验，再部署。',386,242,283,13,C.muted)+
      t('谢谢老师，欢迎提问。',33,321,640,24,C.green,true)+foot(10))
  ];
  for (const [i, html] of slides.entries()) {
    const file = path.join(work, `slide-${i+1}.html`);
    fs.writeFileSync(file,html);
    const {slide} = await html2pptx(file,pptx,{tmpDir:work});
    slide.addNotes(notes[i]);
  }
  await pptx.writeFile({fileName:output});
  console.log(output);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
