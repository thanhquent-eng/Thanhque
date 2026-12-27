"use strict";
const B=window.MATH_BANK, $=s=>document.getElementById(s), modes=["Bài giảng","Luyện tập","Làm bài","Trình chiếu"];
let tab="all";
let exam=null,mode=0,index=0,selectedTopic="",responses={},checked={},completed={},seconds=0,deadline=0,timer=null,submitted=false;
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(text,fn,cls="secondary"){const x=el("button",text,cls);x.type="button";x.onclick=fn;return x}
function format(n){return Number(n.toFixed(4)).toLocaleString("vi-VN")}
function norm(x){return String(x??"").trim().replace(/\s+/g,"").replace(/−/g,"-").replace(/,/g,".")}
function numeric(x){if(/^[+-]?\d+(?:\.\d+)?\/[+-]?\d+(?:\.\d+)?$/.test(x)){let[a,b]=x.split("/").map(Number);return b!==0?a/b:NaN}return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(x)?Number(x):NaN}
function matches(q,v){return q.answers.some(a=>{if(q.type==="choice")return a===v;let x=norm(v),y=norm(a);if(!x)return false;if(x===y)return true;let n=numeric(x),m=numeric(y);return Number.isFinite(n)&&Number.isFinite(m)&&Math.abs(n-m)<1e-9*Math.max(1,Math.abs(m))})}
function key(){return "math10-study:"+B.title+":"+exam.id}
function readProgress(){try{return JSON.parse(localStorage.getItem(key())||"{}")}catch{return {}}}
function saveProgress(){try{localStorage.setItem(key(),JSON.stringify(completed))}catch{}}
function typeset(){if(window.MathJax?.typesetPromise){window.MathJax.typesetPromise().catch(()=>{})}}
function list(){const query=$("search").value.toLocaleLowerCase("vi"),topic=$("topic").value;let target=$("exams");target.replaceChildren();for(const e of B.exams){if(tab==="exams"&&!e.id.startsWith("de-")||tab==="bank"&&!e.id.startsWith("chuyen-de"))continue;let hits=e.questions.filter(q=>!topic||q.topic===topic);if(!hits.length||!([e.title,e.source,...hits.map(q=>q.topic)].join(" ").toLocaleLowerCase("vi").includes(query)))continue;let c=el("article",undefined,"card");c.append(el("div",e.id.startsWith("de-")?"ĐỀ TỰ SOẠN":"CHUYÊN ĐỀ","card-tag"),el("h2",e.title),el("p",e.minutes+" phút · "+format(e.total)+" điểm · "+hits.length+" mục","meta"),el("p",e.source,"meta"));let b=el("div",undefined,"buttons");modes.forEach((m,i)=>b.append(button(m,()=>open(e,i,topic),i===1?"":"secondary")));c.append(b);target.append(c)}if(!target.children.length)target.append(el("p","Không tìm thấy đề phù hợp."))}
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function home(){stop();exam=null;$("study").hidden=true;$("library").hidden=false;window.scrollTo(0,0)}
function open(e,m,topic=""){stop();exam=e;mode=m;selectedTopic=m===1?topic:"";index=0;responses={};checked={};completed=readProgress();submitted=false;seconds=Math.round(exam.minutes*60);deadline=Date.now()+seconds*1000;$("library").hidden=true;$("study").hidden=false;$("examTitle").textContent=e.title;$("source").textContent=e.source;render();if(mode===2){timer=setInterval(()=>{seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));status();if(seconds===0)submit()},1000)}window.scrollTo(0,0)}
function all(){return mode===1&&selectedTopic?exam.questions.filter(q=>q.topic===selectedTopic):exam.questions}
function status(){if(!exam)return;const qs=all();if(mode===2&&!submitted){let min=Math.floor(seconds/60),sec=String(seconds%60).padStart(2,"0");$("status").textContent="Thời gian còn lại: "+min+":"+sec+" · Đã nhập "+qs.filter(q=>String(responses[q.id]??"").trim()).length+"/"+qs.length}
else if(mode===2){let points=0;for(const q of qs){if(q.type==="written")points+=(q.rubric||[]).reduce((s,r,i)=>s+(checked[q.id+":"+i]?r.points:0),0);else if(matches(q,responses[q.id]))points+=q.points}$("status").textContent="Điểm tự chấm: "+format(points)+"/"+format(exam.total)+" · Đối chiếu từng bước tự luận bên dưới."}
else if(mode===1){$("status").textContent="Tiến độ: "+qs.filter(q=>completed[q.id]).length+"/"+qs.length+" · Câu "+(index+1)+" / "+qs.length}
else $("status").textContent=mode===3?"Trình chiếu "+(index+1)+" / "+qs.length:qs.length+" mục · "+format(exam.total)+" điểm"}
function submit(){if(submitted)return;stop();submitted=true;render();window.scrollTo(0,0)}
function render(){if(!exam)return;const qs=all();const nav=$("modes");nav.replaceChildren();modes.forEach((m,i)=>nav.append(button(m,()=>{if(i===mode)return;if(mode===2&&!submitted&&!confirm("Rời bài làm sẽ mất bài chưa nộp. Tiếp tục?"))return;open(exam,i,selectedTopic)},mode===i?"active":"secondary")));
let box=$("questions"),actions=$("actions");box.replaceChildren();actions.replaceChildren();box.classList.toggle("presentation",mode===3);let visible=mode===1||mode===3?[qs[index]]:qs;
for(const q of visible){let c=el("article",undefined,"question");c.append(el("h2","Bài "+q.id+" · "+format(q.points)+" điểm"),el("p",q.topic+" · "+q.level,"meta"),el("p",q.prompt,"prompt"));if(q.image){let im=el("img");im.src=q.image;im.alt=q.alt;c.append(im)}
let interactive=mode===1||mode===2&&!submitted;if(interactive){let label=el("label","Bài làm");let input=q.type==="written"?el("textarea"):q.type==="choice"?el("select"):el("input");if(q.type==="choice"){let z=el("option","Chọn đáp án");z.value="";input.append(z);q.options.forEach(v=>{let o=el("option",v);o.value=v;input.append(o)})}else input.placeholder=q.type==="written"?"Trình bày lời giải...":"Nhập đáp số";input.value=responses[q.id]??"";input.oninput=()=>{responses[q.id]=input.value;status()};label.append(input);c.append(label)}
let reveal=mode!==2||submitted;if(reveal){let h=el("div",undefined,"buttons"),feedback=el("p","","feedback"),sol=el("div",undefined,"solution");sol.hidden=!(mode===2&&submitted);sol.append(el("strong","Lời giải"),el("p",q.solution));if(mode!==2){let hi=0;if(q.hints?.length)h.append(button("Gợi ý",()=>{let d=el("div",q.hints[hi++],"hint");c.insertBefore(d,sol);if(hi>=q.hints.length)h.firstChild.disabled=true;typeset()}));h.append(button("Lời giải",()=>{sol.hidden=!sol.hidden;typeset()}))}
if(mode===1){h.append(button(q.type==="written"?"Tự đối chiếu":"Kiểm tra",()=>{if(q.type==="written"){sol.hidden=false;feedback.textContent="Đối chiếu các bước bên dưới, rồi đánh dấu khi đã hiểu."}else if(matches(q,responses[q.id])){completed[q.id]=true;saveProgress();status();feedback.textContent="Đúng!";}else feedback.textContent="Chưa đúng. Thử lại hoặc xem gợi ý.";typeset()}));h.append(button("Đã hiểu",()=>{completed[q.id]=true;saveProgress();status();feedback.textContent="Đã ghi tiến độ trên thiết bị."}))}
if(mode===2&&submitted){const answer=el("p","Bài đã nộp: "+(responses[q.id]||"(bỏ trống)"),"meta");c.append(answer);if(q.type!=="written"){feedback.textContent=matches(q,responses[q.id])?"Đúng: "+format(q.points)+" điểm":"Chưa đúng: 0 điểm"}else feedback.textContent="Tự luận: tích các bước đã làm đúng."}
if(q.rubric){for(const [i,r] of q.rubric.entries()){let l=el("label",undefined,"rubric");if(mode===2&&submitted){let cb=el("input");cb.type="checkbox";cb.checked=!!checked[q.id+":"+i];cb.onchange=()=>{checked[q.id+":"+i]=cb.checked;status()};l.append(cb)}l.append(el("span",r.text+" ("+format(r.points)+" đ)"));sol.append(l)}}
c.append(h,feedback,sol)}box.append(c)}
if(mode===1||mode===3){let prev=button("Câu trước",()=>{index--;render()});prev.disabled=index===0;let next=button("Câu tiếp",()=>{index++;render()});next.disabled=index>=qs.length-1;actions.append(prev,next)}
if(mode===2&&!submitted)actions.append(button("Nộp bài",()=>{if(confirm("Nộp bài và xem lời giải?"))submit()},""));
if(mode===2&&submitted)actions.append(button("Làm lại",()=>open(exam,2)));status();typeset()}
$("title").textContent=B.title;$("description").textContent=B.description||"";document.title=B.title;
[...new Set(B.exams.flatMap(e=>e.questions.map(q=>q.topic)))].sort((a,b)=>a.localeCompare(b,"vi")).forEach(t=>{let o=el("option",t);o.value=t;$("topic").append(o)});
$("search").oninput=list;$("topic").onchange=list;$("back").onclick=()=>{if(mode!==2||submitted||confirm("Rời bài làm chưa nộp?"))home()};$("home").onclick=$("back").onclick;
document.addEventListener("keydown",e=>{if(!exam||mode!==3||["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName))return;if(e.key==="ArrowRight"&&index<all().length-1){index++;render()}else if(e.key==="ArrowLeft"&&index>0){index--;render()}});
list();

const labels=["Lữ Gia – Quận 11","Lê Quý Đôn – Quận 11","TT Quang Trí","TT Thăng Long","Lam Sơn – Quận 6","Bình Tây","Phạm Đình Hổ – Quận 6","NQH – lần 1","NQH – lần 2","TT 218 Lý Tự Trọng","TT Thăng Long – lần 2","Quận 4","NQH – lần 3","Khánh Hội – Quận 4","Kiến Thiết – Quận 3","Titan – lần 1","Titan – lần 2","TT Noname","Lê Anh Xuân – Tân Phú"];
const sourceSolutions=[
  [
    "Bài 1 — Parabol",
    "a) Bảng: x = −2; −1; 0; 1; 2 thì y = 4; 1; 0; 1; 4. Vẽ parabol mở lên, đỉnh O, trục Oy, đi qua các điểm tương ứng.\nb) Điều kiện x=y ⇒ x²=x ⇒ x(x−1)=0. Vậy O(0;0), A(1;1)."
  ],
  [
    "Bài 2 — Viète",
    "a) Δ=(−12)²−4·3·2=120>0, nên có hai nghiệm phân biệt.\nb) S=4, P=2/3≠0. Biểu thức B=S−S/P=4−6=−2."
  ],
  [
    "Bài 3 — Hình chữ nhật",
    "a) Điều kiện 0<x<3,5. Phần nuôi cá có diện tích (10−2x)(7−2x) m².\nb) Tổng diện tích 70 m²; phần trồng sen 30 m² và phần nuôi cá 40 m². Giải (10−2x)(7−2x)=40 ⇒ 2x²−17x+15=0 ⇒ x=1 hoặc 7,5. Chọn x=1. Kích thước 8 m × 5 m."
  ],
  [
    "Bài 4 — Biểu đồ và xác suất",
    "a) Theo các nhãn trên đồ thị, độ chênh lệch theo tháng là 50, 20, 15, 30, 29, 52. Ít nhất ở tháng ba.\nb) A thuận lợi ở tháng 3–6, P(A)=4/6=2/3. B thuận lợi ở tháng 4 và tháng 6, P(B)=2/6=1/3."
  ],
  [
    "Bài 5 — Hệ phương trình",
    "Gọi số nam là m và số nữ là n. Vì thi đấu đôi nam nữ, m/2=5n/8 ⇒ 4m=5n. Còn cổ động viên: m/2+3n/8=16. Đặt m=5k,n=4k, suy ra 4k=16, k=4. Lớp có 20 nam và 16 nữ, tổng 36 học sinh."
  ],
  [
    "Bài 6 — Thể tích và thời gian bơm",
    "a) Bán kính 3,5 dm; chiều cao 13 dm. V=3,14·3,5²·13=500,045 lít.\nb) Mực nước khi máy ngắt: 12 dm; thể tích khi đầy đến mức này 461,58 lít. Ban đầu có 20%·500,045=100,009 lít. Lượng cần bơm là 361,571 lít. Thời gian=361,571/1086 giờ≈19,98 phút, làm tròn 20 phút. Giả sử không đồng thời rút nước khi đang bơm; nếu có, cần biết lưu lượng sử dụng."
  ],
  [
    "Bài 7 — Hình học đường tròn",
    "a) MF⊥AC và ME⊥BC, nên ∠MFC=∠MEC=90°. E và F thuộc đường tròn đường kính MC. Với các điểm phân biệt, MFEC nội tiếp.\nb) Dùng hệ thức độ dài dây = đường kính · sin góc nội tiếp chắn dây. Trên đường tròn đường kính MC, EF=MC·sin∠ECF và EM=MC·sin∠ECM. Trên (O), BA=8·sin∠BCA, BM=8·sin∠BCM. Do E thuộc đường thẳng BC, F thuộc AC, các cặp sin tương ứng bằng nhau (kể cả khi góc bù). Suy ra EF/EM=BA/BM, tức BM·EF=BA·EM.\nc) M giữa cung nhỏ AC ⇒ ∠MBA=∠MBC=∠MCA=30°, do đó ∠ABC=60°. Dây AC=8·sin60°=4√3 cm. F trung điểm AC nên FC=2√3 cm; MF=FC·tan30°=2 cm. B,Q,M thẳng hàng, BM=(8/5)BQ ⇒ BQ/QM=5/3. Kẻ BH⊥AC. Vì BH∥MF, độ dài BH/MF=BQ/QM=5/3 (tam giác đồng dạng). BH=10/3 cm. Diện tích ABC=1/2·AC·BH=20√3/3 cm².\nLưu ý: nếu E trùng C thì BM là đường kính, tam giác MCB vuông tại C. Khi đó EF/EM=FC/MC=cos∠MCA=sin∠BCA=BA/BM, nên ý b vẫn đúng. Riêng phát biểu tứ giác ở ý a cần điều kiện E khác C để không suy biến."
  ]
];
function chooseTab(t,scroll=false){if(exam&&mode===2&&!submitted&&!confirm("Rời bài làm chưa nộp?"))return;tab=t;exam=null;stop();$("study").hidden=true;$("library").hidden=false;["All","Exams","Bank","Sources"].forEach((v,i)=>$("tab"+v).classList.toggle("active",["all","exams","bank","sources"][i]===t));let src=t==="sources";$("filterWrap").hidden=src;$("sourceCatalog").hidden=!src;$("exams").hidden=src;$("d01").hidden=true;if(!src)list();if(scroll)$("libraryHead").scrollIntoView({behavior:"smooth"})}
["All","Exams","Bank","Sources"].forEach((v,i)=>{$("tab"+v).onclick=()=>chooseTab(["all","exams","bank","sources"][i]);});
$("navExams").onclick=()=>chooseTab("exams",true);$("navBank").onclick=()=>chooseTab("bank",true);$("navSources").onclick=()=>chooseTab("sources",true);
$("startPractice").onclick=()=>open(B.exams.find(e=>e.id==="chuyen-de-viete"),1);$("startExam").onclick=()=>open(B.exams[0],2);
labels.forEach((name,i)=>{let row=el("div",undefined,"source-row"),main=el("div"),id=el("span","D"+String(i+1).padStart(2,"0"),"source-id");main.append(id,el("strong",name),el("small","2025–2026 · Bài 2"));row.append(main);if(i===0)row.append(button("Xem lời giải",()=>{$("d01").hidden=false;$("d01").scrollIntoView({behavior:"smooth"})}));$("sources").append(row)});
sourceSolutions.forEach(([heading,body])=>{let a=el("article",undefined,"question");a.append(el("h2",heading),el("p",body,"prompt"));$("d01Solutions").append(a)});$("closeD01").onclick=()=>{$("d01").hidden=true;$("sourceCatalog").scrollIntoView({behavior:"smooth"})};
