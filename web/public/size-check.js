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
/** Lends the game something to look at, and puts the player's own back on the second press. */
const lend = (button, name, loan) => {
  document.querySelector(button).onclick = () =>
    open((save) => {
      const kept = localStorage.getItem(name);
      if (kept) {
        Object.assign(save, JSON.parse(kept));
        localStorage.removeItem(name);
      } else {
        localStorage.setItem(name, JSON.stringify(Object.fromEntries(Object.keys(loan).map((key) => [key, save[key]]))));
        Object.assign(save, loan);
      }
      save.due = null;
    });
};
lend("#all", "size-check-cards", { cards: SOME });
lend("#coins", "size-check-coins", { points: 1255, coins: 40, items: ["comet", "penguin"] });
