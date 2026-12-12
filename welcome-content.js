document.addEventListener('DOMContentLoaded', () => {
  const introduction = {
    pl: "Naciśnij „+”, aby zacząć grę. Wybierz kostkę i dołóż ją do końca z taką samą liczbą oczek. Gdy nie masz pasującej kostki, dobierz ją. Staraj się opróżnić rękę.",
    en: "Press “+” to start. Choose a tile and match its pips to an open end. Draw when no tile fits. Try to empty your hand.",
    de: "Starte mit „+“. Wähle einen Stein und lege ihn an ein offenes Ende mit derselben Augenzahl. Ziehe einen Stein, wenn keiner passt. Versuche, alle deine Steine abzulegen.",
    es: "Pulsa «+» para empezar. Elige una ficha y colócala en un extremo con el mismo número de puntos. Roba si no tienes ninguna ficha que encaje. Intenta quedarte sin fichas.",
    fr: "Lancez une partie avec « + ». Choisissez un domino et posez-le à une extrémité portant le même nombre de points. Piochez si vous ne pouvez pas jouer. Essayez de poser tous vos dominos.",
    it: "Premi «+» per iniziare. Scegli una tessera e accostala a un’estremità con lo stesso numero di punti. Pesca quando nessuna tessera va bene. Cerca di finire le tessere.",
    uk: "Натисніть «+», щоб почати. Виберіть кісточку й додайте її до краю з такою самою кількістю крапок. Якщо відповідної кісточки немає, доберіть. Намагайтеся викласти всі свої кісточки.",
    ar: "اضغط على «+» للبدء. اختر قطعة وضعها عند طرف مفتوح يحمل العدد نفسه من النقاط. اسحب قطعة إذا لم تجد ما يناسب. حاول لعب كل قطعك.",
    hi: "खेल शुरू करने के लिए «+» दबाएँ। एक गोटी चुनें और उसे उतने ही बिंदुओं वाले खुले सिरे पर रखें। कोई गोटी न मिले तो नई गोटी उठाएँ। अपनी सारी गोटियाँ रखने की कोशिश करें।",
    "zh-Hans": "点击“+”开始游戏。选择骨牌，将相同点数的一端接到牌链末端。没有匹配的骨牌时摸牌。尽量把手里的骨牌打完。",
  };

  window.GamesChestWelcome.mount({
    game: "domino",
    destination: document.querySelector("dialog.shared-settings .settings-body"),
    getContent: language => introduction[language] ?? introduction.en,
  });
});
