"use strict";
const paths={tree:"m12 2-5 7h3l-6 7h6v5h4v-5h6l-6-7h3z",stars:"m9 3 1.6 5.4L16 10l-5.4 1.6L9 17l-1.6-5.4L2 10l5.4-1.6z M18 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z",mail:"M3 5h18v14H3z M3 6l9 7 9-7",snow:"M12 2v20 M3.3 7l17.4 10 M3.3 17 20.7 7 M9 4l3 3 3-3 M9 20l3-3 3 3 M4 10l4-1-1-4 M17 19l-1-4 4-1 M7 19l1-4-4-1 M20 10l-4-1 1-4",hand:"M7 13V6a1.4 1.4 0 0 1 2.8 0v5-7a1.4 1.4 0 0 1 2.8 0v7-6a1.4 1.4 0 0 1 2.8 0v7-4a1.4 1.4 0 0 1 2.8 0v7c0 5-2.4 7-6 7-2.5 0-4-1.3-6-4l-3-4c-1-2 1-3 2.2-2z"};
document.querySelectorAll("[data-icon]").forEach(i=>{i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i.dataset.icon]+'"/></svg>'});
const guide=$("guide"),card=$("postcard"),msg=$("feedback");
const cardPhotos = ["photos/card-1.jpg", "photos/card-2.jpg", "photos/card-3.jpg"];
const localPhotos = [null, null, null];
let cardIndex=-1, stream=null,model=null,run=0,live=false;
const wishes=[["平安夜的星光","愿这一年的好风景，都有人和你一起看。"],["把温暖寄给你","愿你推开家门，总有一盏灯为你亮着。"],["一起等初雪","愿我们年年都能围在一起，说声圣诞快乐。"]];
function cardContent(){cardIndex=(cardIndex+1)%wishes.length;[$("wish").textContent,$("verse").textContent]=wishes[cardIndex];showCardArt()}
function showCardArt(){
 const c=$("mini"), photo=$("photo");
 c.width=720;c.height=340;
 landscape(c.getContext("2d"),720,340,98+cardIndex*138);
 const src=localPhotos[cardIndex]||cardPhotos[cardIndex];
 c.hidden=!!src;photo.hidden=!src;
 if(src)photo.src=src;
 else photo.removeAttribute("src");
}

function mode(value){window.treeMode=value;for(let b of document.querySelectorAll("[aria-pressed][data-action]"))b.setAttribute("aria-pressed",String(b.dataset.action===value))}
function act(value){if(value==="card"){if(card.open){card.close();return}cardContent();card.showModal()}else if(value==="snow"){snowUntil=performance.now()+6500;msg.textContent="初雪来了";}else{mode(value);msg.textContent=value==="tree"?"星光已聚成圣诞树":"愿星光与礼物常伴左右"}}
document.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>act(b.dataset.action));$("help").onclick=()=>guide.showModal();
document.querySelectorAll(".close").forEach(b=>b.onclick=()=>b.closest("dialog").close());$("next").onclick=cardContent;
$("upload").onchange=e=>{
 const file=e.target.files[0];
 if(!file)return;
 if(localPhotos[cardIndex])URL.revokeObjectURL(localPhotos[cardIndex]);
 localPhotos[cardIndex]=URL.createObjectURL(file);
 e.target.value="";showCardArt();
};
$("photo").onerror=()=>{
 $("photo").hidden=true;$("mini").hidden=false;
 $("verse").textContent="这张图片无法显示，请选择 JPG 或 PNG 照片。";
};
let dragging=null,hold=0,previousMode="tree",held=false;
scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);dragging=e.clientX;previousMode=window.treeMode||"tree";hold=setTimeout(()=>{held=true;mode("stars")},420)};
scene.onpointermove=e=>{if(dragging!==null){let dx=e.clientX-dragging;if(Math.abs(dx)>1)clearTimeout(hold);rotation+=dx*.009;dragging=e.clientX}};
scene.onlostpointercapture=()=>{dragging=null;clearTimeout(hold);if(held)mode(previousMode);held=false};
let spaceMode=null;addEventListener("keydown",e=>{if(e.code==="Space"&&!card.open&&!guide.open&&!e.target.closest("button,input,label")){e.preventDefault();if(spaceMode===null){spaceMode=window.treeMode||"tree";mode("stars")}}});function endSpace(){if(spaceMode!==null){mode(spaceMode);spaceMode=null}}addEventListener("keyup",e=>{if(e.code==="Space")endSpace()});addEventListener("blur",endSpace);
function classify(p){const d=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);const open=[8,12,16,20].map(t=>d(t,0)>d(t-2,0)*1.17);if(d(4,8)<d(5,17)*.31 && (open[1]||open[2]||open[3]||d(8,0)>d(5,0)*1.12))return "card";if(open[0]&&open[1]&&!open[2]&&!open[3])return "snow";let count=open.filter(Boolean).length;return count>=3?"stars":count===0?"tree":""}
let candidate="",since=0,confirmed="",lastPalm=null;
function handsResult(result){let p=result.multiHandLandmarks?.[0],t=performance.now();if(!p){lastPalm=null;if(candidate!=="away"){candidate="away";since=t}if(t-since>350)confirmed="";return}
 if(lastPalm!==null&&!card.open&&!guide.open)rotation+=(lastPalm-p[9].x)*5;lastPalm=p[9].x;
 let input=classify(p);if(input!==candidate){candidate=input;since=t;return}if(t-since<190||input===confirmed)return;confirmed=input;if(input&&!guide.open&&(!card.open||input==="card"))act(input)}
let library=null;
function loadHands(){if(!library)library=new Promise((resolve,reject)=>{let s=document.createElement("script");s.src="hands/hands.js";s.onload=resolve;s.onerror=()=>{library=null;s.remove();reject(Error("model"))};document.head.append(s)});return library}
const cam=$("camera"),video=$("video");
function stopCamera(text){run++;live=false;stream?.getTracks().forEach(track=>track.stop());stream=null;video.srcObject=null;video.hidden=true;cam.querySelector("span").textContent="开启隔空手势";msg.textContent=text;candidate=confirmed="";lastPalm=null}
cam.onclick=async()=>{if(live){stopCamera("已关闭摄像头");return}let session=++run;cam.disabled=true;try{
 if(!navigator.mediaDevices?.getUserMedia)throw Error("secure");msg.textContent="请允许使用前置摄像头";
 let capture=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"user",width:{ideal:480},height:{ideal:360}}});if(session!==run){capture.getTracks().forEach(t=>t.stop());return}stream=capture;video.srcObject=stream;await video.play();
 msg.textContent="正在准备手势识别…";await loadHands();if(!model){model=new Hands({locateFile:f=>"hands/"+f});model.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.65,minTrackingConfidence:.6});model.onResults(handsResult)}
 await model.send({image:video});if(session!==run)return;video.hidden=false;live=true;cam.querySelector("span").textContent="关闭隔空手势";msg.textContent="已开启 · 请将手掌放入预览框";
 async function track(){if(session!==run)return;try{await model.send({image:video});if(session===run)setTimeout(track,65)}catch{if(session===run)stopCamera("识别中断，可重新开启或点选下方互动")}}setTimeout(track,65);
 }catch(e){if(session===run)stopCamera(e.name==="NotAllowedError"?"摄像头权限未开启，可点选下方互动":e.message==="secure"?"请通过 HTTPS 或本机预览开启摄像头":"摄像头或模型未就绪，可重新开启或点选下方互动")}finally{cam.disabled=false}};
addEventListener("pagehide",()=>stopCamera(""));mode("tree");

const soundtrack = $("soundtrack");
const musicButtons = document.querySelectorAll(".music-toggle");
soundtrack.volume = 0.58;
function showMusicState() {
  for (const button of musicButtons) {
    button.setAttribute("aria-pressed", String(!soundtrack.paused));
    button.querySelector(".music-label").textContent = soundtrack.paused ? "播放音乐" : "暂停音乐";
  }
}
for (const button of musicButtons) {
  button.addEventListener("click", async () => {
    if (!soundtrack.paused) {
      soundtrack.pause();
      return;
    }
    try {
      await soundtrack.play();
    } catch {
      if (soundtrack.paused) button.querySelector(".music-label").textContent = "重试播放";
    }
  });
}
soundtrack.addEventListener("play", showMusicState);
soundtrack.addEventListener("pause", showMusicState);
