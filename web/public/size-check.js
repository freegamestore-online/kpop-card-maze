document.querySelector("#long").onclick = () => {
  const key = "kpop-card-maze-save";
  const save = JSON.parse(localStorage.getItem(key));
  const frames = [...document.querySelectorAll("iframe")];
  save.category = "songs";
  save.now.songs = "Which 2PM song from 2015 climbed back up the charts years later thanks to online videos?";
  for (const frame of frames) frame.src = "about:blank";
  setTimeout(() => {
    localStorage.setItem(key, JSON.stringify(save));
    for (const frame of frames) frame.src = "/";
  }, 500);
};
