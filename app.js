import content from "./content.js?v=5";
import {bitsFor, comparePair, inviterFor, routeTitle, validNickname} from "./logic.js?v=5";
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const inviter = inviterFor(params.get("with"));
let route = "";
let nickname = "";
const memeKeys = Object.keys(content.memes);
const answers = [];
let question = 0;
let result = 0;
let completed = false;
function text(id, value) { $(id).textContent = value; }
function show(id) { $(id).hidden = false; }
function hide(id) { $(id).hidden = true; }
function goTop() { window.scrollTo(0, 0); }
function setMeme(imageId, captionId, key) {
  const meme = content.memes[key];
  $(imageId).src = "./" + meme.file;
  $(imageId).alt = meme.alt;
  if (captionId) text(captionId,meme.caption);
}
for (const [key, data] of Object.entries(content.routes)) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "route-choice";
  button.setAttribute("aria-pressed","false");
  const title = document.createElement("strong");
  const subtitle = document.createElement("span");
  title.textContent = data.name;
  subtitle.textContent = data.description;
  button.append(title,subtitle);
  button.onclick = () => {
    route = key;
    for (const sibling of $("route-options").children) sibling.setAttribute("aria-pressed",String(sibling === button));
    setMeme("home-meme","home-caption",data.meme);
    text("quiz-length",data.questions.length + " 题");
    $("start").disabled = false;
  };
  $("route-options").append(button);
}
$("start").disabled = true;

function showInvitation() {
  if (inviter === null) return;
  const host = "一位「" + content.titles[inviter][0] + "」";
  text("intro-kicker","同桌挑战邀请");
  text("invite",host + " 问你：你适合当我的谁？");
  show("invite");
  text("start","接受同桌挑战");
}
showInvitation();

$("start").onclick = () => {
  if (!route) return;
  nickname = $("nickname").value.trim() || "课间同学";
  if (!validNickname(nickname)) {
    text("nickname-error","请填写 1 到 12 个可见字符，不要填写联系方式。");
    $("nickname").focus();
    return;
  }
  text("nickname-error","");
  hide("home"); show("quiz"); goTop(); renderQuestion();
};
function renderQuestion() {
  const questions = content.routes[route].questions;
  const [, scene, prompt, options] = questions[question];
  const sticker = question === 0 ? content.routes[route].meme : memeKeys[(question + memeKeys.indexOf(content.routes[route].meme)) % memeKeys.length];
  setMeme("quiz-meme","quiz-caption",sticker);
  text("scene", scene); text("question", prompt);
  text("count", "第 " + (question + 1) + " / " + questions.length + " 题");
  $("progress").value = question + 1;
  $("progress").max = questions.length;
  $("back").disabled = question === 0;
  $("options").replaceChildren();
  options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.setAttribute("aria-pressed", String(answers[question] === index));
    const marker = document.createElement("b");
    marker.textContent = String.fromCharCode(65 + index);
    marker.setAttribute("aria-hidden","true");
    button.append(marker, document.createTextNode(option));
    button.onclick = () => {
      answers[question] = index;
      if (question + 1 === questions.length) finish();
      else { question += 1; renderQuestion(); }
    };
    $("options").append(button);
  });
  $("question").focus({preventScroll:true});
}
$("back").onclick = () => { if (question > 0) { question -= 1; renderQuestion(); } };
function finish() {
  if (completed) return;
  completed = true;
  result = routeTitle(answers, content.routes[route].questions);
  text("result-nickname",nickname);
  setMeme("result-meme",null,memeKeys[result % memeKeys.length]);
  const [name, description, quote] = content.titles[result];
  text("result-title",name); text("result-desc",description); text("result-quote","「" + quote + "」");
  $("traits").replaceChildren(...bitsFor(result).map((bit, index) => {
    const chip = document.createElement("span");
    chip.textContent = content.axes[index][bit];
    return chip;
  }));
  renderPair();
  hide("quiz"); show("result"); goTop(); $("result-title").focus({preventScroll:true});

}
function renderPair() {
  if (inviter === null) return;
  const pair = comparePair(result, inviter);
  text("social-title","你和同学是什么搭子？");
  const host = content.titles[inviter][0];
  text("social-desc","你和「" + host + "」有 " + pair.same + " / 4 项校园习惯相同。");
  const name = document.createElement("strong");
  const description = document.createElement("p");
  name.textContent = pair.role;
  description.textContent = pair.line;
  $("match").replaceChildren(name,description);
  show("match");
}

$("share").onclick = async () => {
  const url = new URL("./", location.href);
  url.searchParams.set("with", String(result));
  const title = content.titles[result][0];
  const message = "我测出了「" + title + "」。你来答一组，看看咱俩是什么搭子？\n" + url.href;
  try {
    await navigator.clipboard.writeText(message);
    hide("copy-fallback");
    text("share-status","已复制邀请。可以发给同学或班群。");
  } catch {
    $("share-input").value = message;
    show("copy-fallback");
    $("share-input").focus();
    $("share-input").select();
    text("share-status","长按复制邀请文案和链接。");
  }
};

function wrapCanvas(ctx, message, x, y, width, height) {
  let line = "";
  for (const char of message) {
    if (line && ctx.measureText(line + char).width > width) {
      ctx.fillText(line, x, y); y += height; line = char;
    } else { line += char; }
  }
  if (line) ctx.fillText(line, x, y);
  return y + height;
}
$("poster").onclick = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 756; canvas.height = 960;
  const ctx = canvas.getContext("2d");
  if (!ctx) {text("share-status","当前浏览器无法生成图片，可以截图分享称号卡。"); return;}
  ctx.fillStyle = "#164538"; ctx.fillRect(0,0,756,960);
  ctx.strokeStyle = "#e5cd94"; ctx.lineWidth = 2; ctx.strokeRect(30,30,696,900);
  const image = $("result-meme");
  if (image.complete && image.naturalWidth) {
    ctx.drawImage(image,58,77,268,268);
  }
  ctx.fillStyle = "#ffcf75"; ctx.font = "bold 26px sans-serif";
  ctx.fillText(nickname + " · 校园称号卡",58,398);
  ctx.font = "bold 56px sans-serif";
  let y = wrapCanvas(ctx,content.titles[result][0],58,477,640,65);
  ctx.fillStyle = "#fff7de"; ctx.font = "28px sans-serif";
  y = wrapCanvas(ctx,"「" + content.titles[result][2] + "」",58,y+17,640,43);
  if (inviter !== null) {
    ctx.font = "bold 32px sans-serif";
    y = wrapCanvas(ctx,"和同学配成了「" + comparePair(result,inviter).role + "」",58,y+20,640,45);
  }
  ctx.font = "24px sans-serif";
  wrapCanvas(ctx,bitsFor(result).map((bit,index) => content.axes[index][bit]).join(" · "),58,y+25,640,38);
  ctx.fillStyle = "#edce91"; ctx.font = "22px sans-serif";
  ctx.fillText("问问班群：谁适合当我的同桌？",58,849);
  ctx.font = "20px sans-serif"; ctx.fillText("校园回忆测试 · 我们那班",58,888);
  $("poster-image").src = canvas.toDataURL("image/png");
  show("poster-box");
};
const gameDisclosure = document.querySelector(".game-disclosure");
const gamePanel = document.querySelector(".game");
gameDisclosure.append(gamePanel);
gamePanel.hidden = false;
$("preview").onclick = () => {
  const open = $("game-preview").hidden;
  $("game-preview").hidden = !open;
  $("preview").setAttribute("aria-expanded", String(open));
};
$("restart").onclick = () => {
  answers.length = 0;
  question = 0;
  completed = false;
  gameDisclosure.open = false;
  text("social-title","叫上你的同桌");
  text("social-desc","把邀请链接发给同学。对方答完，就能看到你们是什么搭子。");
  text("share-status","");
  for (const id of ["result","match","game-preview","copy-fallback","poster-box"]) hide(id);
  $("preview").setAttribute("aria-expanded","false");
  show("home");
  goTop();
  $("start").focus({preventScroll:true});
};
