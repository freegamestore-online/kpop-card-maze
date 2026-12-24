const show = (round) => () => {
  const key = "kpop-card-maze-save";
  const save = JSON.parse(localStorage.getItem(key));
  const frames = [...document.querySelectorAll("iframe")];
  save.category = "songs";
  save.now.songs = "Which group's \"Up & Down\" became a hit months late, after a fan's video went viral?";
  save.round = round;
  for (const frame of frames) frame.src = "about:blank";
  setTimeout(() => {
    // The game cuts this down to 10 seconds from the moment it loads.
    save.due = Date.now() + 1e9;
    localStorage.setItem(key, JSON.stringify(save));
    for (const frame of frames) frame.src = "/";
  }, 500);
};
document.querySelector("#long").onclick = show({ right: 3, wrong: 1, skips: 2 });
document.querySelector("#last").onclick = show({ right: 12, wrong: 2, skips: 0 });
