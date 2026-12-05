import fs from 'node:fs';
import { POP_PALETTE as P, CLAWD_TERRACOTTA } from '../../apps/mv/src/styles/palette.ts';
import { CLAWD_MODEL as M } from '../../apps/mv/src/components/clawd/model.ts';

// Static composition studies, not runtime art or screenshots of completed scenes.
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const rect=(x,y,w,h,fill,stroke='none',sw=0,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const tx=(x,y,s,size=18,fill=P.cream,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const path=(d,fill,stroke=P.ink,sw=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const line=(x1,y1,x2,y2,c=P.cream,w=2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
function actor(x,y,k=6,eyes='normal',hat='',rot=0){
 const torso=M.torso;
 let s=rect(torso.x,0,torso.width,torso.height,CLAWD_TERRACOTTA)+rect(0,4,2.2,2,CLAWD_TERRACOTTA)+rect(13.8,4,2.2,2,CLAWD_TERRACOTTA);
 for(const bx of M.joints.legBaseX)s+=rect(bx,7.8,1,2.2,CLAWD_TERRACOTTA);
 for(const ex of [M.eyes.leftX,M.eyes.rightX])s+=eyes==='shock'?`<circle cx="${ex+.5}" cy="2.9" r=".28" fill="#000"/>`:eyes==='happy'?path(`M${ex-.3} 3.1l.8-.9.8.9`,'none','#000',.6):eyes==='closed'?path(`M${ex-.3} 2.7q.8.6 1.6 0`,'none','#000',.45):rect(ex,2,1,2,'#000');
 if(hat){s+=path('M2 -.4Q4 -2.7 10 -1.9L13 -.5Z',hat,P.ink,.2)+rect(2,-.5,12,.6,hat);s+=rect(11,5.6,1.9,1.1,P.cream);}
 return `<g transform="translate(${x} ${y}) rotate(${rot} ${8*k} ${5*k}) scale(${k})">${s}</g>`;
}
const card=(x,y,w,h,content,fill=P.cream)=>rect(x+5,y+6,w,h,P.ink,'none',0,9)+rect(x,y,w,h,fill,P.ink,4,9)+content;
function base(){return rect(0,0,720,405,'#15131F')+`<ellipse cx="360" cy="270" rx="270" ry="145" fill="#211C27"/>`+rect(50,320,620,5,'#5B5367')+rect(50,325,620,72,'#090D14')+tx(65,350,'> research / work in progress',12,'#9990A3')+actor(54,280,4,'closed',P.mint)+actor(604,280,4,'closed',P.cream)+rect(55,300,55,12,P.cream,P.ink,2)+[0,1,2,3].map(i=>rect(59+i*12,300,5,7,P.ink)).join('')+path('M637 298l22 -8v18Z',P.yellow,P.ink,2);}
const panels=[];
panels.push({title:'S004–S005 · 先撑住，箱扣却卡住',caption:['预期：装好了，就能得意。','打断：19 卡在扣边；助手翻出大小检查页。'],art:base()+actor(270,228,8,'happy')+actor(150,280,4,'shock',P.yellow)+actor(498,280,4,'normal',P.pink)+card(175,145,370,72,tx(360,190,'11   13   17   19',32,P.ink,'middle'))+path('M190 217L550 228L535 242L180 233Z',P.mint)+rect(470,211,60,35,P.yellow,P.ink,3,5)+tx(500,238,'19',24,P.ink,'middle')+line(520,250,535,267,P.cream,3)+tx(555,245,'…',27,P.cream)});
let roots=card(160,87,400,125,tx(360,115,'toy model · 3 × 2 = 6',23,P.ink,'middle'));
for(let i=0;i<3;i++){const x=220+i*120; roots+=rect(x-15,134,25,45,P.mint,P.ink,3,4)+rect(x-29,149,25,45,P.yellow,P.ink,3,4)+tx(x,205,['a','b','c'][i],17,P.ink,'middle');}
let chips='';for(let i=0;i<6;i++)chips+=rect(345+i*11,264-i*3,30,9,i%2?P.mint:P.cream,P.ink,2,2);
panels.push({title:'S006 · 只看见三个位置，却要接六份',caption:['揭示：每个位置背后，再翻出第二层。','反应：主角沉腕接住六片，低头再看一眼。'],art:base()+roots+actor(275,238,8,'shock')+actor(145,280,4,'normal',P.yellow)+actor(500,280,4,'normal',P.pink)+chips+path('M402 274q15 4 11 18','none',P.cream,3)});
let steps='';for(let i=0;i<4;i++)steps+=rect(220+i*58,302-i*24,60,22,P.cream,P.ink,3,3);
panels.push({title:'S008–S010 · 多加一块，代价先过来',caption:['预期：再垫高一点，就能继续。','打断：大小代价挡板逼近，主角缩脖子。'],art:base()+steps+rect(530,90,16,190,'#8794A2',P.ink,3)+Array.from({length:8},(_,i)=>line(530,110+i*20,540,110+i*20,P.ink)).join('')+rect(330,168,215,18,P.yellow,P.ink,4,3)+actor(338,196,6.8,'shock')+actor(208,262,4,'shock',P.yellow)+actor(478,245,4,'normal',P.pink)+card(170,185,72,48,tx(206,218,'Θ',30,P.ink,'middle'),P.mint)+tx(540,76,'size / cost',17,P.cream,'middle')+path('M397 188l-10 -11M426 188l10 -11','none',P.cream,3)});
panels.push({title:'S012 · 巨大主项，把主角夹在中间',caption:['突破：两页对齐，相同 h 消去。','尾巴：纸卷一收，人晃一下，还得接住余项。'],art:base()+actor(300,238,8,'shock')+card(160,90,165,220,tx(242,210,'h',92,P.ink,'middle'))+card(395,90,165,220,tx(477,210,'h',92,P.ink,'middle'))+line(199,216,286,158,P.mint,7)+line(434,216,521,158,P.mint,7)+actor(130,280,4,'normal',P.yellow)+actor(530,280,4,'normal',P.pink)+card(313,294,94,25,tx(360,312,'remainder',12,P.ink,'middle'),P.yellow)+path('M190 78q-28 -25 -48 3M530 78q28 -25 48 3','none',P.cream,3)});
panels.push({title:'S014 · 公式逼近，助手也不敢打扰',caption:['铺垫：前面玩具道具，收束为真正的推演。','反应：助手递模块的手伸到一半，又轻轻收回。'],art:base()+actor(292,240,8,'closed')+actor(160,280,4,'normal',P.yellow)+actor(500,280,4,'normal',P.pink)+tx(360,85,'*  m ≍ √x',32,P.cream,'middle')+tx(175,163,'*  R_d(y) ≤ …',23,P.mint)+tx(480,180,'*  Re(ρ) > ½ → ⊥',21,P.cream,'middle')+rect(203,257,45,22,P.mint,P.ink,3,3)+line(234,240,252,233,P.cream,2)+tx(360,211,'formula spinner · conditions in script',12,'#A59DAE','middle')});
panels.push({title:'S015 · 前两格亮了，还不能先庆祝',caption:['等待：助手刚举爪，又自己慢慢放下。','释放：最后一格锁定，才 Lean verified → Q.E.D.。'],art:base()+actor(292,240,8,'normal')+actor(165,280,4,'happy',P.yellow)+actor(498,280,4,'normal',P.pink)+rect(150,95,420,103,'#11121B','#7B6E82',2,3)+tx(178,126,'[✓] statement   [✓] axioms',21,P.lime)+tx(178,166,'[ * ] kernels',25,P.cream)+line(206,273,219,256,P.cream,3)});
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1520" height="1710" viewBox="0 0 1520 1710"><title>黎曼猜想研究段：喜剧动作与道具构图草稿</title><desc>六幅静态分镜，延续现有副歌角色表演；非已实现动画。每幅下方写明预期、打断与反应。</desc><g font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif">${rect(0,0,1520,1710,'#F2E6CE')}${tx(30,48,'黎曼研究段 · 喜剧动作与画面元素',30,P.ink)}${tx(30,78,'D045 · 六幅关键构图 / 静态草图，姿态非最终绑定 · 保留已实现的举牌、砸牌、碰头、叹气',16,P.ink)}`;
panels.forEach((p,i)=>{
 const x=30+(i%2)*760,y=105+Math.floor(i/2)*530;
 svg+=`<g transform="translate(${x},${y})">${tx(0,25,p.title,21,P.ink)}<defs><clipPath id="panel-${i}">${rect(0,0,720,405,'white')}</clipPath></defs><g transform="translate(0,40)" clip-path="url(#panel-${i})">${p.art}</g>${tx(8,475,p.caption[0],17,P.ink)}${tx(8,502,p.caption[1],17,P.ink)}</g>`;
});
svg+=tx(30,1690,'角色几何参考 CLAWD_MODEL；颜色引用 POP_PALETTE。动作节奏与完整公式条件见连续分镜稿。',14,P.ink)+'</g></svg>';
fs.writeFileSync('docs/storyboard/riemann-comedy-board.svg',svg);
