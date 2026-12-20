const API="https://api.audius.co/v1";
const APP="nova_sound_beyond";
const $=s=>document.querySelector(s);
const tracksEl=$("#tracks"), audio=$("#audio");
let tracks=[], current=-1, favorites=JSON.parse(localStorage.getItem("nova-favs")||"[]");
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cover(t){return t.artwork?.["480x480"]||t.artwork?.["150x150"]||""}
async function search(q="trending"){
 $("#sectionTitle").textContent=q==="trending"?"Trending now":`Results for “${q}”`;
 tracksEl.innerHTML='<div class="loading"><span class="spinner"></span> Tuning into the universe…</div>';
 try{
  let url=`${API}/tracks/${q==="trending"?"trending":"search"}?app_name=${APP}&limit=18`;
  if(q!=="trending")url+=`&query=${encodeURIComponent(q)}`;
  let r=await fetch(url);if(!r.ok)throw Error("Music service unavailable");
  let j=await r.json();tracks=j.data||[];
  render();$("#resultCount").textContent=`${tracks.length} TRACKS FOUND`;
  if(!tracks.length)tracksEl.innerHTML='<div class="loading">No tracks found. Try another search.</div>';
 }catch(e){tracksEl.innerHTML='<div class="loading">Could not connect to the music catalogue. Check your internet and try again.</div>';$("#resultCount").textContent="OFFLINE"}
}
function render(){tracksEl.innerHTML=tracks.map((t,i)=>`<article class="track"><div class="cover">${cover(t)?`<img src="${esc(cover(t))}" alt="">`:"✦"}</div><div class="track-info"><b>${esc(t.title||"Untitled")}</b><span>${esc(t.user?.name||"Unknown artist")}</span></div><div class="track-actions"><button class="icon-btn ${favorites.includes(t.id)?"saved":""}" data-fav="${i}" title="Favourite">♡</button><button class="icon-btn" data-play="${i}" title="Play">▶</button></div></article>`).join("")}
async function play(i){if(i<0||i>=tracks.length)return;current=i;let t=tracks[i];$("#nowTitle").textContent=t.title||"Untitled";$("#nowArtist").textContent=t.user?.name||"Unknown artist";$("#nowCover").innerHTML=cover(t)?`<img src="${esc(cover(t))}">`:"N";
 try{let u=`${API}/tracks/${t.id}/stream?app_name=${APP}`;audio.src=u;await audio.play();$("#playBtn").textContent="Ⅱ"}catch(e){toast("This track may not be streamable right now.");$("#playBtn").textContent="▶"}}
tracksEl.addEventListener("click",e=>{let p=e.target.closest("[data-play]"),f=e.target.closest("[data-fav]");if(p)play(+p.dataset.play);if(f){let t=tracks[+f.dataset.fav];favorites=favorites.includes(t.id)?favorites.filter(x=>x!==t.id):[...favorites,t.id];localStorage.setItem("nova-favs",JSON.stringify(favorites));render()}});
$("#searchBtn").onclick=()=>{let q=$("#search").value.trim();if(q)search(q)};
$("#search").addEventListener("keydown",e=>{if(e.key==="Enter")$("#searchBtn").click()});
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");search(b.dataset.q)});
$("#playBtn").onclick=()=>{if(!audio.src){if(tracks.length)play(0);return}if(audio.paused){audio.play();$("#playBtn").textContent="Ⅱ"}else{audio.pause();$("#playBtn").textContent="▶"}};
$("#nextBtn").onclick=()=>play((current+1)%tracks.length);$("#prevBtn").onclick=()=>play((current-1+tracks.length)%tracks.length);
audio.addEventListener("ended",()=>play((current+1)%tracks.length));
audio.addEventListener("timeupdate",()=>{if(audio.duration){$("#progress").value=audio.currentTime/audio.duration*100;$("#currentTime").textContent=fmt(audio.currentTime);$("#duration").textContent=fmt(audio.duration)}});
$("#progress").oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*(+e.target.value/100)};
function fmt(n){return `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`}
let deferred;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("#installBtn").classList.remove("hidden")});
$("#installBtn").onclick=async()=>{if(deferred){deferred.prompt();deferred=null}else toast("Use browser menu → Add to Home screen")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
search("trending");
