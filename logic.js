export function validAnswers(answers, count) {
  return Array.isArray(answers) && answers.length === count && answers.every(answer => answer === 0 || answer === 1);
}
export function questionsFor(content, route) {
  if (route === "legacy") return content.questions;
  if (typeof route !== "string") return null;
  return Object.hasOwn(content.routes, route) ? content.routes[route].questions : null;
}

export function validRouteAnswers(answers, questions) {
  return Array.isArray(answers) && Array.isArray(questions) && answers.length === questions.length &&
    answers.every((answer,index) => Number.isInteger(answer) && answer >= 0 && answer < questions[index][3].length);
}

export function routeTitle(answers, questions) {
  const scores = [0,0,0,0];
  const weights = [-2,-1,1,2];
  questions.forEach(([axis],index) => {scores[axis] += weights[answers[index]];});
  return scores.reduce((title,score) => title * 2 + Number(score > 0), 0);
}

export function validNickname(nickname) {
  return typeof nickname === "string" && nickname.trim() === nickname &&
    [...nickname].length >= 1 && [...nickname].length <= 12 &&
    !/[\p{Cc}\p{Cf}]/u.test(nickname) && !/@|(?:\d[\s-]*){7,}/u.test(nickname);
}

export function titleFor(answers, questions) {
  const scores = [0, 0, 0, 0];
  questions.forEach(([axis], index) => { scores[axis] += answers[index]; });
  return scores.reduce((title, value) => title * 2 + Number(value >= 2), 0);
}
export function bitsFor(title) {
  return [3, 2, 1, 0].map(bit => (title >> bit) & 1);
}
export function comparePair(yours, theirs) {
  const y = bitsFor(yours);
  const t = bitsFor(theirs);
  const same = y.filter((bit, index) => bit === t[index]).length;
  if (same >= 3) return {same, role:"最佳同桌", line:"同桌互看一眼就懂。老师刚转身，俩人已经同时把桌上的纸条藏起来。"};
  if (y[1] && !t[1] && !y[2]) return {same, role:"他的晚自习老师", line:"他临场发挥，你习惯把步骤讲清楚。下课铃响了，你还有半道题要讲。"};
  if (y[2] && t[2]) return {same, role:"他的饭堂抢饭搭子", line:"你看队伍，他占位置。平时从从容容，一听到食堂开饭就谁也追不上。"};
  if (y[0] && !t[0]) return {same, role:"他的前桌传纸条员", line:"你会主动开口，他会先听一耳朵。把你安排在他前桌，消息刚好传得过去。"};
  if (y[3] && !t[3]) return {same, role:"他的毕业照摄影搭子", line:"他负责把大家拉回来，你负责按下快门。散场好几年了，这张图还能叫醒班群。"};
  if (!y[1] && t[1]) return {same, role:"他的运动会救场搭子", line:"他盯赛程，你盯场上突然冒出来的状况。接力棒快掉了，第一个反应过来的是你。"};
  if (y[2] && !t[2]) return {same, role:"他的课间小卖部先遣队", line:"你先去看看有没有货，他负责守住预备铃。三分钟的课间被你们过成了双人副本。"};
  return {same, role:"他的黑板报搭子", line:"你们习惯不大一样，刚好一个画轮廓，一个补旁白。放学前最后一笔，留给一起签名。"};
}
export function inviterFor(value) {
  return /^(?:[0-9]|1[0-5])$/.test(value ?? "") ? Number(value) : null;
}
