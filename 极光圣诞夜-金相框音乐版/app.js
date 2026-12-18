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
const loadedScripts = new Map();
function loadScript(name) {
  if (!loadedScripts.has(name)) {
    const request = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("hands/" + name, document.baseURI).href;
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => {
        loadedScripts.delete(name);
        script.remove();
        reject(new Error("无法读取 " + name));
      };
      document.head.append(script);
    });
    loadedScripts.set(name, request);
  }
  return loadedScripts.get(name);
}

let initializing;
async function createDetector() {
  await loadScript("vision18.js");
  const simd = await handVision.FilesetResolver.isSimdSupported();
  const variant = simd ? "fast18.js" : "basic18.js";
  await Promise.all([loadScript(variant), loadScript("landmarks18.js")]);
  const wasmUrl = URL.createObjectURL(new Blob([handAssets.wasm], {type:"application/wasm"}));
  const loaderUrl = URL.createObjectURL(new Blob([handAssets.loader], {type:"text/javascript"}));
  try {
    return await handVision.HandLandmarker.createFromOptions({
      wasmLoaderPath: loaderUrl, wasmBinaryPath: wasmUrl
    }, {
      baseOptions: {modelAssetBuffer: handAssets.weights.slice(), delegate:"CPU"},
      runningMode: "VIDEO", numHands: 1,
      minHandDetectionConfidence: .5, minTrackingConfidence: .5
    });
  } finally {
    URL.revokeObjectURL(wasmUrl);
    URL.revokeObjectURL(loaderUrl);
  }
}
function loadHands() {
  if (!initializing) initializing = createDetector().finally(() => { initializing = null; });
  return initializing;
}
const cam = $("camera"), video = $("video");
const cameraLabel = cam.querySelector("span");
const inWeChat = /MicroMessenger/i.test(navigator.userAgent);
const browserName = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "Safari" : "Chrome";
const browserHint = inWeChat ? "微信右上角「…」→ 在浏览器打开，使用 " + browserName : "请用 " + browserName + " 打开链接";
let pending = false;
let timer;
function stopCamera(text) {
  run++;
  clearTimeout(timer);
  live = pending = false;
  if (stream) stream.getTracks().forEach(track => track.stop());
  stream = null;
  video.pause();
  video.srcObject = null;
  video.hidden = true;
  cameraLabel.textContent = "开启隔空手势";
  msg.textContent = text;
  candidate = confirmed = "";
  lastPalm = null;
  const previous = model;
  model = null;
  if (previous) Promise.resolve().then(() => previous.close()).catch(() => {});
}
function cameraError(error, phase) {
  console.error("手势识别", phase, error);
  if (phase === "model" && error.message?.startsWith("无法读取")) return error.message + "，请检查网站文件是否上传完整";
  if (phase === "model" && /WebGL|context/i.test(error.message)) return "图形加速不可用。" + browserHint;
  if (phase === "model") return "镜头已授权，手势识别加载失败。请换网络重试，或" + browserHint;
  if (error.name === "NotAllowedError" || error.name === "SecurityError")
    return "请允许相机权限后重试。" + browserHint;
  if (error.name === "NotReadableError") return "请关闭正在使用相机的应用，再试一次";
  if (error.name === "NotFoundError") return "没有找到可用摄像头。" + browserHint;
  return "摄像头未能启动。" + browserHint;
}
cam.onclick = async () => {
  if (live || pending) return stopCamera("已关闭摄像头");
  if (!window.isSecureContext) {
    msg.textContent = "请用 HTTPS 网址打开后再开启相机";
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    msg.textContent = "当前浏览器未提供相机接口。" + browserHint;
    return;
  }
  const session = ++run;
  pending = true;
  cameraLabel.textContent = "取消开启";
  msg.textContent = "请允许使用前置摄像头";
  let phase = "camera";
  try {
    const capture = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {facingMode:{ideal:"user"},width:{ideal:480},height:{ideal:360},frameRate:{ideal:20}}
    });
    if (session !== run) {
      capture.getTracks().forEach(track => track.stop());
      return;
    }
    stream = capture;
    capture.getVideoTracks()[0].onended = () => {
      if (session === run) stopCamera("摄像头连接中断，请重新开启");
    };
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x5-playsinline", "true");
    video.hidden = false;
    video.srcObject = capture;
    msg.textContent = "正在打开镜头…";
    timer = setTimeout(() => {
      if (session === run) stopCamera("未收到镜头画面。" + browserHint);
    }, 15000);
    await video.play();
    if (session !== run) return;
    clearTimeout(timer);
    phase = "model";
    cameraLabel.textContent = "关闭隔空手势";
    msg.textContent = "镜头已开启，正在加载手势识别（首次约 10 MB）";
    timer = setTimeout(() => {
      if (session !== run) return;
      msg.textContent = "识别文件加载较慢，可继续等待或换网络重试";
      timer = setTimeout(() => {
        if (session === run) stopCamera("识别文件加载超时，请换网络再试");
      }, 105000);
    }, 15000);
    const hands = await loadHands();
    if (session !== run) {
      if (!pending && model !== hands) hands.close();
      return;
    }
    model = hands;
    // Use a small canvas to normalize portrait camera frames on mobile.
    const input = document.createElement("canvas");
    const context = input.getContext("2d");
    async function track() {
      if (session !== run) return;
      try {
        if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
          const scale = Math.min(1, 480 / Math.max(video.videoWidth, video.videoHeight));
          const w = Math.round(video.videoWidth * scale), h = Math.round(video.videoHeight * scale);
          if (input.width !== w || input.height !== h) {
            input.width = w;
            input.height = h;
          }
          context.drawImage(video, 0, 0, w, h);
          const result = hands.detectForVideo(input, performance.now());
          handsResult({multiHandLandmarks:result.landmarks});
          if (session !== run) return;
          if (!live) {
            clearTimeout(timer);
            live = true;
            pending = false;
            msg.textContent = "识别已就绪，请张开手掌或握拳";
          }
        }
        if (session === run) setTimeout(track, 75);
      } catch (error) {
        if (session === run) stopCamera(cameraError(error, phase));
      }
    }
    track();
  } catch (error) {
    if (session === run) stopCamera(cameraError(error, phase));
  }
};
addEventListener("pagehide", () => stopCamera(""));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && stream) stopCamera("已暂停，请重新开启手势");
});
mode("tree");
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
