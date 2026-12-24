const KEY = "kpop-card-maze-save";
const frames = [...document.querySelectorAll("iframe")];
const open = (change) => {
  const save = JSON.parse(localStorage.getItem(KEY));
  change(save);
  for (const frame of frames) frame.src = "about:blank";
  setTimeout(() => {
    // The game cuts this down to 10 seconds from the moment it loads.
    if (save.due) save.due = Date.now() + 1e9;
    localStorage.setItem(KEY, JSON.stringify(save));
    for (const frame of frames) frame.src = "/";
  }, 500);
};
const show = (round) => () =>
  open((save) => {
    save.category = "songs";
    save.now.songs = "Which group's \"Up & Down\" became a hit months late, after a fan's video went viral?";
    save.round = round;
    save.due = 1;
  });
document.querySelector("#long").onclick = show({ right: 3, wrong: 1, skips: 2 });
document.querySelector("#last").onclick = show({ right: 12, wrong: 2, skips: 0 });

// Some cards of each kind, to look at the crops, and then the real ones again.
const SOME =
  "Apink,INFINITE,EXO,exo-kai,exo-sehun,BTS,bts-rm,bts-jin,GOT7,TWICE,twice-tzuyu,twice-nayeon,iKON,SEVENTEEN,seventeen-dk,seventeen-vernon,BLACKPINK,blackpink-jisoo,blackpink-rose,KARD,TAEYEON,HyunA,AKMU,Stray Kids,stray-kids-felix,aespa,aespa-winter,IVE,ive-yujin,NewJeans,newjeans-hanni,LE SSERAFIM,le-sserafim-kazuha,BABYMONSTER,CORTIS".split(",");
document.querySelector("#all").onclick = () =>
  open((save) => {
    const kept = localStorage.getItem("size-check-kept");
    if (kept) {
      save.cards = JSON.parse(kept);
      localStorage.removeItem("size-check-kept");
    } else {
      localStorage.setItem("size-check-kept", JSON.stringify(save.cards));
      save.cards = SOME;
    }
    save.due = null;
  });
