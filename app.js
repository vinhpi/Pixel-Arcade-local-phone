const $=s=>document.querySelector(s);
const gameScreen=$('#gameScreen'), canvas=$('#board'), ctx=canvas.getContext('2d');
const CELL=18, SIZE=20;
let snake, food, dir, nextDir, score, timer=null, running=false, paused=false, games=Number(localStorage.gamesPlayed||0);
let best=Number(localStorage.bestScore||0);
$('#bestScore').textContent=String(best).padStart(3,'0');$('#gameBest').textContent=String(best).padStart(3,'0');
$('#gamesPlayed').textContent=String(games).padStart(2,'0');
$('#connection').textContent=navigator.onLine?'ONLINE':'OFFLINE';
window.addEventListener('online',()=>$('#connection').textContent='ONLINE');
window.addEventListener('offline',()=>$('#connection').textContent='OFFLINE');

function showGame(){gameScreen.classList.remove('hidden');resetGame();draw();}
function hideGame(){stop();gameScreen.classList.add('hidden');}
$('#openSnake').addEventListener('click',showGame);$('#backBtn').addEventListener('click',hideGame);
function randomFood(){let p;do{p={x:Math.floor(Math.random()*SIZE),y:Math.floor(Math.random()*SIZE)}}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p}
function resetGame(){stop();snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10}];dir={x:1,y:0};nextDir={x:1,y:0};score=0;food=randomFood();paused=false;running=false;$('#score').textContent='000';$('#overlayTitle').textContent='READY?';$('#overlayText').textContent='Ăn các điểm sáng để tăng điểm.';$('#startBtn').textContent='START GAME →';$('#overlay').classList.remove('hidden');$('#pauseBtn').textContent='Ⅱ PAUSE';draw()}
function stop(){if(timer)clearInterval(timer);timer=null;running=false}
function start(){if(running)return;$('#overlay').classList.add('hidden');running=true;paused=false;$('#pauseBtn').textContent='Ⅱ PAUSE';timer=setInterval(tick,125)}
function end(){stop();if(score>best){best=score;localStorage.bestScore=best;$('#gameBest').textContent=String(best).padStart(3,'0');$('#bestScore').textContent=String(best).padStart(3,'0')}$('#overlayTitle').textContent='GAME OVER';$('#overlayText').textContent=`Bạn đạt ${score} điểm. Thử lại nhé!` ;$('#startBtn').textContent='PLAY AGAIN →';$('#overlay').classList.remove('hidden')}
function tick(){dir=nextDir;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.x>=SIZE||head.y<0||head.y>=SIZE||snake.some((s,i)=>i<snake.length-1&&s.x===head.x&&s.y===head.y)){end();return}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score+=10;$('#score').textContent=String(score).padStart(3,'0');food=randomFood()}else snake.pop();draw()}
function draw(){ctx.fillStyle='#0c1221';ctx.fillRect(0,0,360,360);ctx.strokeStyle='#1c2740';ctx.lineWidth=1;for(let i=0;i<=SIZE;i++){ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,360);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*CELL);ctx.lineTo(360,i*CELL);ctx.stroke()}ctx.fillStyle='#f4d36a';ctx.shadowColor='#f4d36a';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(food.x*CELL+9,food.y*CELL+9,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;snake.forEach((s,i)=>{ctx.fillStyle=i===0?'#b7fff0':'#58dcbf';ctx.shadowColor='#58f0d1';ctx.shadowBlur=i===0?12:4;ctx.beginPath();ctx.roundRect(s.x*CELL+2,s.y*CELL+2,CELL-4,CELL-4,5);ctx.fill()});ctx.shadowBlur=0}
$('#startBtn').addEventListener('click',()=>{const state=$('#overlayTitle').textContent;if(state==='GAME OVER'){resetGame();start();games++;localStorage.gamesPlayed=games;$('#gamesPlayed').textContent=String(games).padStart(2,'0')}else if(state==='PAUSED'){start()}else{start();games++;localStorage.gamesPlayed=games;$('#gamesPlayed').textContent=String(games).padStart(2,'0')}});
$('#pauseBtn').addEventListener('click',()=>{if(!running){if(paused)start();return}stop();paused=true;$('#overlayTitle').textContent='PAUSED';$('#overlayText').textContent='Trò chơi đang tạm dừng.';$('#startBtn').textContent='RESUME →';$('#overlay').classList.remove('hidden');$('#pauseBtn').textContent='▶ RESUME'});
$('#restartBtn').addEventListener('click',()=>resetGame());
function setDirection(d){const map={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};const n=map[d];if(n&&!(n.x===-dir.x&&n.y===-dir.y))nextDir=n}
document.querySelectorAll('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();setDirection(b.dataset.dir)})});
window.addEventListener('keydown',e=>{const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};if(m[e.key]){e.preventDefault();setDirection(m[e.key])}});
let touchX=0,touchY=0;canvas.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY},{passive:true});
canvas.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.max(Math.abs(dx),Math.abs(dy))>18)setDirection(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},{passive:true});
if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
