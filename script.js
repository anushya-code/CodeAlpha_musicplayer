// VYBE uses royalty-free demo instrumentals that can be replaced from assets/audio.
const tracks = [
  { id:1,title:"Midnight Ezhil",artist:"VYBE Originals",src:"assets/audio/song-1.mp3",cover:"assets/covers/vybe-1.svg",mood:["chill","melody"],category:"Tamil Lo-fi" },
  { id:2,title:"Chennai Blue",artist:"Lunar Raaga",src:"assets/audio/song-2.mp3",cover:"assets/covers/vybe-2.svg",mood:["chill","focus"],category:"Tamil Instrumental" },
  { id:3,title:"Velicham",artist:"Nova Strings",src:"assets/audio/song-3.mp3",cover:"assets/covers/vybe-3.svg",mood:["happy","energy"],category:"Tamil Melody" },
  { id:4,title:"Rain in Madurai",artist:"VYBE Originals",src:"assets/audio/song-1.mp3",cover:"assets/covers/vybe-4.svg",mood:["chill","melody"],category:"Relaxing Tamil Beats" },
  { id:5,title:"Night Transit",artist:"Loft 3",src:"assets/audio/song-2.mp3",cover:"assets/covers/vybe-5.svg",mood:["focus","chill"],category:"Tamil Lo-fi" },
  { id:6,title:"Sunrise Veena",artist:"Sana Waves",src:"assets/audio/song-3.mp3",cover:"assets/covers/vybe-6.svg",mood:["happy","melody"],category:"Tamil Instrumental" },
  { id:7,title:"Marina Afterglow",artist:"Coastline",src:"assets/audio/song-1.mp3",cover:"assets/covers/vybe-2.svg",mood:["chill","happy"],category:"Relaxing Tamil Beats" },
  { id:8,title:"Focus Ezhuthani",artist:"Study Rhythms",src:"assets/audio/song-2.mp3",cover:"assets/covers/vybe-4.svg",mood:["focus"],category:"Tamil Background Music" },
  { id:9,title:"Electric Utsav",artist:"Pulse Assembly",src:"assets/audio/song-3.mp3",cover:"assets/covers/vybe-5.svg",mood:["energy","happy"],category:"Tamil Instrumental" },
  { id:10,title:"Moonlit Yaal",artist:"Velvet Strings",src:"assets/audio/song-1.mp3",cover:"assets/covers/vybe-6.svg",mood:["melody","chill"],category:"Tamil Melody" },
  { id:11,title:"Monsoon Study",artist:"Paper Sky",src:"assets/audio/song-2.mp3",cover:"assets/covers/vybe-1.svg",mood:["focus","chill"],category:"Tamil Background Music" },
  { id:12,title:"Neon Kuthu Beat",artist:"VYBE Beats",src:"assets/audio/song-3.mp3",cover:"assets/covers/vybe-3.svg",mood:["energy","happy"],category:"Relaxing Tamil Beats" }
];

const moods = [
  { id:"happy",icon:"😊",label:"Happy Vibes" },
  { id:"chill",icon:"🌙",label:"Chill & Relax" },
  { id:"focus",icon:"📚",label:"Focus Mode" },
  { id:"energy",icon:"⚡",label:"Energy Boost" },
  { id:"melody",icon:"💜",label:"Melodies" }
];

const audio=document.getElementById("audioPlayer");
const playButton=document.getElementById("playButton");
const previousButton=document.getElementById("previousButton");
const nextButton=document.getElementById("nextButton");
const shuffleButton=document.getElementById("shuffleButton");
const repeatButton=document.getElementById("repeatButton");
const muteButton=document.getElementById("muteButton");
const progressBar=document.getElementById("progressBar");
const volumeBar=document.getElementById("volumeBar");
const playerCover=document.getElementById("playerCover");
const playerTitle=document.getElementById("playerTitle");
const playerArtist=document.getElementById("playerArtist");
const panelFavourite=document.getElementById("panelFavourite");
const toast=document.getElementById("toast");
const dashboard=document.getElementById("dashboard");
const libraryView=document.getElementById("libraryView");
const searchInput=document.getElementById("searchInput");

let currentIndex=0,shuffle=false,repeat=false,previousVolume=.75,queue=[...tracks.slice(1)],queueCleared=false;
let favourites=JSON.parse(localStorage.getItem("vybe_favourites")||"[]");
let recent=JSON.parse(localStorage.getItem("vybe_recent")||"[]");

function formatTime(value){if(!Number.isFinite(value))return "0:00";const m=Math.floor(value/60),s=Math.floor(value%60);return `${m}:${String(s).padStart(2,"0")}`}
function setFill(input,percent){input.style.setProperty("--fill",`${percent}%`)}
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2200)}

function trackCard(track){
  const card=document.createElement("article");
  card.className=`music-card${track.id===tracks[currentIndex]?.id?" active":""}`;
  card.innerHTML=`<button class="cover-button" type="button" aria-label="Play ${track.title}"><img src="${track.cover}" alt="${track.title} cover"><span class="cover-play"><svg viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"/></svg></span></button><h3>${track.title}</h3><p>${track.artist}</p>`;
  card.querySelector(".cover-button").addEventListener("click",()=>loadTrack(track.id,true));
  return card;
}

function renderMoods(){
  const list=document.getElementById("moodList");
  list.innerHTML="";
  moods.forEach(mood=>{
    const button=document.createElement("button");
    button.type="button";button.className="mood-card";
    button.innerHTML=`<span>${mood.icon}</span><strong>${mood.label}</strong>`;
    button.addEventListener("click",()=>{
      document.querySelectorAll(".mood-card").forEach(el=>el.classList.remove("active"));
      button.classList.add("active");
      showLibrary(`${mood.label}`,tracks.filter(track=>track.mood.includes(mood.id)));
    });
    list.appendChild(button);
  });
}

function renderGrid(containerId,items){
  const grid=document.getElementById(containerId);grid.innerHTML="";
  items.forEach(track=>grid.appendChild(trackCard(track)));
}

function renderRecent(){
  const list=document.getElementById("recentList");list.innerHTML="";
  const recentTracks=recent.map(id=>tracks.find(track=>track.id===id)).filter(Boolean).slice(0,6);
  if(!recentTracks.length){list.innerHTML='<p class="muted-message">Play a track to build your recent history.</p>';return}
  recentTracks.forEach(track=>{
    const row=document.createElement("article");row.className="track-row";
    row.innerHTML=`<img src="${track.cover}" alt=""><div><strong>${track.title}</strong><span>${track.artist}</span></div><button type="button" aria-label="Play ${track.title}"><svg viewBox="0 0 24 24" style="width:14px;fill:currentColor"><path d="m8 5 11 7-11 7z"/></svg></button>`;
    row.querySelector("button").addEventListener("click",()=>loadTrack(track.id,true));
    row.addEventListener("dblclick",()=>loadTrack(track.id,true));
    list.appendChild(row);
  });
}

function renderQueue(){
  const list=document.getElementById("upNextList");list.innerHTML="";
  const visible=queue.slice(0,4);
  visible.forEach(track=>{
    const item=document.createElement("article");item.className="up-next-item";
    item.innerHTML=`<img src="${track.cover}" alt=""><div><strong>${track.title}</strong><small>${track.artist}</small></div><button type="button" aria-label="Play ${track.title}">▶</button>`;
    item.querySelector("button").addEventListener("click",()=>loadTrack(track.id,true));
    item.addEventListener("dblclick",()=>loadTrack(track.id,true));
    list.appendChild(item);
  });
  if(!visible.length)list.innerHTML='<p style="color:var(--muted);font-size:10px">Queue is empty</p>';
}

function addRecent(id){
  recent=[id,...recent.filter(value=>value!==id)].slice(0,12);
  localStorage.setItem("vybe_recent",JSON.stringify(recent));renderRecent();
}

function loadTrack(id,autoplay=false){
  const index=tracks.findIndex(track=>track.id===id);
  if(index<0)return;
  currentIndex=index;const track=tracks[index];
  if(queueCleared){
    queueCleared=false;
  }
  queue=[
    ...tracks.slice(index+1),
    ...tracks.slice(0,index)
  ];
  playerTitle.textContent=track.title;playerArtist.textContent=track.artist;playerCover.src=track.cover;playerCover.alt=`${track.title} cover`;
  audio.src=track.src;progressBar.value=0;setFill(progressBar,0);
  document.getElementById("currentTime").textContent="0:00";document.getElementById("duration").textContent="0:00";
  panelFavourite.classList.toggle("active",favourites.includes(track.id));
  addRecent(track.id);renderQueue();updateCardStates();
  if(autoplay){const promise=audio.play();if(promise)promise.catch(()=>showToast("Unable to play this audio track"))}
}

function updateCardStates(){
  document.querySelectorAll(".music-card").forEach(card=>{
    const title=card.querySelector("h3")?.textContent;
    card.classList.toggle("active",tracks[currentIndex]?.title===title);
  });
  document.querySelectorAll(".track-row").forEach(row=>{
    row.style.opacity=row.querySelector("strong")?.textContent===tracks[currentIndex]?.title?"1":"1";
  });
}

async function togglePlay(){
  if(!audio.src)loadTrack(tracks[0].id);
  if(audio.paused){try{await audio.play()}catch(error){showToast("Playback could not start")}}else audio.pause();
}

function nextIndex(){
  if(shuffle){let next=currentIndex;if(tracks.length>1){while(next===currentIndex)next=Math.floor(Math.random()*tracks.length)}return next}
  return (currentIndex+1)%tracks.length;
}

function showLibrary(title,items){
  dashboard.classList.add("hidden");libraryView.classList.remove("hidden");
  document.getElementById("viewTitle").textContent=title;document.getElementById("libraryTitle").textContent=title;
  renderGrid("libraryGrid",items);
  libraryView.scrollIntoView({behavior:"smooth",block:"start"});
}

function showHome(){
  libraryView.classList.add("hidden");dashboard.classList.remove("hidden");
  document.getElementById("viewTitle").textContent="Discover your vibe";
  dashboard.scrollIntoView({behavior:"smooth",block:"start"});
}

playButton.addEventListener("click",togglePlay);
previousButton.addEventListener("click",()=>{if(audio.currentTime>4)audio.currentTime=0;else loadTrack(tracks[(currentIndex-1+tracks.length)%tracks.length].id,true)});
nextButton.addEventListener("click",()=>loadTrack(tracks[nextIndex()].id,true));
document.getElementById("heroPlay").addEventListener("click",()=>loadTrack(tracks[currentIndex].id,true));
shuffleButton.addEventListener("click",()=>{shuffle=!shuffle;shuffleButton.classList.toggle("active",shuffle);shuffleButton.setAttribute("aria-pressed",String(shuffle));showToast(shuffle?"Shuffle on":"Shuffle off")});
repeatButton.addEventListener("click",()=>{repeat=!repeat;repeatButton.classList.toggle("active",repeat);repeatButton.setAttribute("aria-pressed",String(repeat));showToast(repeat?"Repeat on":"Repeat off")});
progressBar.addEventListener("input",()=>{if(Number.isFinite(audio.duration)){audio.currentTime=audio.duration*Number(progressBar.value)/100}setFill(progressBar,Number(progressBar.value))});
volumeBar.addEventListener("input",()=>{audio.volume=Number(volumeBar.value);if(audio.volume)previousVolume=audio.volume;setFill(volumeBar,audio.volume*100)});
muteButton.addEventListener("click",()=>{if(audio.volume>0){previousVolume=audio.volume;audio.volume=0;volumeBar.value=0}else{audio.volume=previousVolume||.75;volumeBar.value=audio.volume}setFill(volumeBar,audio.volume*100)});
panelFavourite.addEventListener("click",()=>{const id=tracks[currentIndex].id;favourites=favourites.includes(id)?favourites.filter(value=>value!==id):[...favourites,id];localStorage.setItem("vybe_favourites",JSON.stringify(favourites));panelFavourite.classList.toggle("active",favourites.includes(id));showToast(favourites.includes(id)?"Added to favourites":"Removed from favourites")});
document.getElementById("topFavourite").addEventListener("click",()=>showLibrary("Favourites",tracks.filter(track=>favourites.includes(track.id))));
document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>{const view=button.dataset.view;document.querySelectorAll(".nav-item").forEach(item=>item.classList.remove("active"));button.classList.add("active");if(view==="home")showHome();else if(view==="library")showLibrary("All music",tracks);else if(view==="favourites")showLibrary("Favourites",tracks.filter(track=>favourites.includes(track.id)));else if(view==="search"){searchInput.focus();showLibrary("Search music",tracks)}else showToast("All VYBE settings are ready")}));
searchInput.addEventListener("input",()=>{const query=searchInput.value.trim().toLowerCase();const results=tracks.filter(track=>`${track.title} ${track.artist} ${track.category}`.toLowerCase().includes(query));showLibrary(query?"Search results":"All music",results)});
document.getElementById("clearRecent").addEventListener("click",()=>{recent=[];localStorage.removeItem("vybe_recent");renderRecent();showToast("Recently played cleared")});
document.getElementById("clearQueue").addEventListener("click",()=>{queue=[];queueCleared=true;renderQueue();showToast("Up next cleared")});
audio.addEventListener("play",()=>{playButton.classList.add("playing");playButton.setAttribute("aria-label","Pause");document.querySelector(".player-panel").classList.add("playing");updateCardStates()});
audio.addEventListener("pause",()=>{playButton.classList.remove("playing");playButton.setAttribute("aria-label","Play");document.querySelector(".player-panel").classList.remove("playing");updateCardStates()});
audio.addEventListener("loadedmetadata",()=>document.getElementById("duration").textContent=formatTime(audio.duration));
audio.addEventListener("timeupdate",()=>{if(!Number.isFinite(audio.duration)||!audio.duration)return;const percent=audio.currentTime/audio.duration*100;progressBar.value=percent;setFill(progressBar,percent);document.getElementById("currentTime").textContent=formatTime(audio.currentTime)});
audio.addEventListener("ended",()=>{if(repeat){audio.currentTime=0;audio.play()}else loadTrack(tracks[nextIndex()].id,true)});
audio.addEventListener("error",()=>showToast("Audio unavailable. Check the file in assets/audio."));
document.addEventListener("keydown",event=>{if(event.target.matches("input"))return;if(event.code==="Space"){event.preventDefault();togglePlay()}else if(event.code==="ArrowRight")audio.currentTime=Math.min(audio.currentTime+5,audio.duration||0);else if(event.code==="ArrowLeft")audio.currentTime=Math.max(audio.currentTime-5,0)});

audio.volume=.75;setFill(volumeBar,75);
const hour=new Date().getHours();document.getElementById("greeting").textContent=hour<12?"Good morning":hour<18?"Good afternoon":"Good evening";
const trendingTracks=[tracks[2],tracks[5],tracks[8],tracks[9],tracks[11]];
renderMoods();renderGrid("trendingGrid",trendingTracks);renderRecent();renderQueue();loadTrack(1,false);
