export const categories=['数码电子','书籍教材','宿舍生活','运动户外','服饰箱包','兴趣爱好']
export const places=['图书馆','北苑餐厅','科教楼','艺术楼','风雨球馆','大学生服务中心','学校北门']
export const conditions=['全新','几乎全新','九成新','有使用痕迹']
export const permissions={review:'商品审核',items:'商品管理',reports:'举报处理',users:'用户管理',roles:'角色配置',logs:'操作日志'}
export const statusLabels={draft:'草稿',pending:'待审核',active:'在售',rejected:'已退回',reserved:'已预约',sold:'已成交',hidden:'已下架',offered:'待卖家回复',scheduled:'待面交',completed:'已完成',closed:'已关闭',open:'待处理',removed:'已下架处理',dismissed:'已关闭举报',approved:'审核通过',superseded:'已撤回'}
export const photo = name => name ? `${import.meta.env?.BASE_URL ?? '/'}photos/${name}.jpg` : ''

const initialHashes={
  lin:'90cf30fcfc1a023c7cc8ce2f6b7647dac5408231eb5050b865b232304cb9ade7',
  qiu:'327f258e7ad74611b6b7ab93257eebaab4c88b36b45e8e6ec7b2bbd217b32444',
  mo:'6997e1b4c37fa33d9672e6a3f2d5f9693fdadc77fc580bd4e9d45764c7374547',
  he:'420c676eb428aa20bed673c1a0449cf578ebf3f0d5bf6066af30ad1ad3ccce82',
  an:'1a37e367256f6f8e34a39653bc2ed5aef987b68b9ae7b5c806894942ee57ab02',
  admin:'42d7a1a1831e75fae2a77bffd30baf6aa439e4f251edc5c2e9a4c9cfbc1d49e9',
}
export function upgradeLogin(state){
  for(const user of state.users){
    if(user.demo&&Object.hasOwn(initialHashes,user.id)&&!user.credential){
      user.salt=`campustrade/account/${user.id}`
      user.credential=initialHashes[user.id]
    }
  }
  state.version=2;state.actor=null
  return state
}

export function seed(){
  const people=[['lin','林同学','设计学院'],['qiu','秋秋','摄影社'],['mo','小墨','计算机学院'],['he','何同学','经管学院'],['an','阿南','骑行社'],['admin','市集管理员','运营中心']]
  const rows=[
    ['复古胶片相机',168,0,'camera','qiu',0,'九成新','快门及过片正常，机身有轻微磨痕。可以在图书馆门口当面试机，附腕带。'],
    ['周末阅读书单 · 4 本',45,1,'books','mo',1,'几乎全新','四本一起出，书页干净。适合放在宿舍慢慢读。'],
    ['城市通勤自行车',320,3,'bike','an',6,'九成新','日常通勤轻便，刹车和轮胎状态良好，送车锁。'],
    ['头戴式无线耳机',129,0,'headphones','he',2,'几乎全新','耳罩洁净，连接稳定，充电线随附。欢迎现场试听。'],
    ['白色机械键盘',145,0,'keyboard','mo',5,'九成新','日常写代码用，按键都正常，保留原装线。'],
    ['暖光阅读台灯',38,2,'lamp','he',4,'九成新','暖色光，桌面阅读刚好，搬宿舍所以转出。'],
    ['轻量通勤双肩包',69,4,'bag','qiu',1,'九成新','可装 14 英寸电脑，拉链顺畅，内胆无破损。'],
    ['窗边小绿植',18,2,'plant','he',4,'几乎全新','附盆，适合宿舍窗台，易养护。'],
    ['轻量跑鞋 · 42 码',95,3,'shoes','an',4,'有使用痕迹','鞋底轻微磨损，试跑过几次，见面可试穿。'],
    ['蓝牙游戏手柄',88,5,'controller','mo',5,'几乎全新','摇杆无漂移，蓝牙和有线模式均可用。'],
    ['便携学习笔记本',980,0,'laptop','lin',0,'有使用痕迹','正常学习办公，配电源。见面可检验屏幕和接口。'],
    ['民谣吉他入门套装',230,5,'guitar','qiu',3,'九成新','附琴包和拨片，适合社团新人练习。'],
    ['毕业清仓教材一套',52,1,'books','lin',0,'九成新','附少量课堂笔记，转给春季选课的同学。'],
    ['宿舍备用小台灯',26,2,'lamp','he',4,'有使用痕迹','灯光稳定，底座有轻微使用划痕。'],
    ['摄影社备用机身',220,0,'camera','qiu',5,'九成新','社团换设备后闲置，见面验机。'],
    ['桌面绿植与花盆',22,2,'plant','he',4,'几乎全新','带花盆和营养土。'],
  ]
  const now=Date.now(), at=i=>new Date(now-i*3600000).toISOString()
  const items=rows.map(([title,price,cat,image,seller,place,condition,description],i)=>({id:`p${i+1}`,title,price,category:categories[cat],image:photo(image),seller,location:places[place],condition,description,created:at(i*3),status:i===12?'draft':i===13||i===14?'pending':i===15?'sold':'active'}))
  return upgradeLogin({items,roles:[{id:'student',name:'学生',permissions:[]},{id:'operator',name:'超级管理员',permissions:Object.keys(permissions)}],users:people.map(([id,name,school])=>({id,name,school,handle:id,roles:[id==='admin'?'operator':'student'],active:true,demo:true})),favorites:{lin:['p3']},reviews:[{id:'r1',itemId:'p14',title:items[13].title,status:'pending',time:at(4)},{id:'r2',itemId:'p15',title:items[14].title,status:'pending',time:at(2)},{id:'r3',itemId:'p1',title:items[0].title,status:'approved',time:at(8),by:'admin',note:'信息完整'}],trades:[{id:'t1',itemId:'p16',title:items[15].title,buyer:'lin',seller:'he',price:22,place:places[4],status:'completed',time:at(29),events:[{status:'offered',time:at(29)},{status:'scheduled',time:at(28)},{status:'completed',time:at(26)}]}],reports:[{id:'v1',itemId:'p12',title:items[11].title,by:'mo',reason:'希望卖家补充琴颈的细节照片。',status:'open',time:at(1)}],logs:[{id:'l1',by:'admin',action:'通过商品审核',title:items[0].title,time:at(8)}],notices:[]})
}
