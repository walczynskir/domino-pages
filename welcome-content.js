document.addEventListener('DOMContentLoaded', () => {
  const introduction = {
    "pl": "Naciśnij „+”, aby zacząć grę. Dokładaj kości tak, by stykające się połówki miały tyle samo oczek. Gdy nic nie pasuje, dotknij puli, aby dobrać kość. Zdobądź 150 punktów przed komputerem.",
    "en": "Press “+” to start. Match the pips on your tile to an open end. If no tile fits, tap the pool to draw one. Reach 150 points before the computer.",
    "de": "Starte mit „+“. Lege einen Stein mit der passenden Augenzahl an ein offenes Ende. Passt keiner, tippe auf den Vorrat, um einen Stein zu ziehen. Erreiche vor dem Computer 150 Punkte.",
    "es": "Pulsa «+» para empezar. Une extremos con el mismo número de puntos. Si no encaja ninguna ficha, toca el montón para robar una. Llega a 150 puntos antes que el ordenador.",
    "fr": "Appuyez sur « + » pour commencer. Reliez les extrémités portant le même nombre de points. Si aucun domino ne convient, touchez la pioche pour en prendre un. Atteignez 150 points avant l’ordinateur.",
    "it": "Premi «+» per iniziare. Accosta le estremità con lo stesso numero di punti. Se nessuna tessera va bene, tocca la riserva per pescarne una. Raggiungi 150 punti prima del computer.",
    "uk": "Натисніть «+», щоб почати. З’єднуйте половинки з однаковою кількістю крапок. Якщо жодна кісточка не підходить, торкніться запасу, щоб узяти одну. Наберіть 150 очок раніше за комп’ютер.",
    "ar": "اضغط على «+» للبدء. صِل الأطراف التي تحمل العدد نفسه من النقاط. إذا لم تجد قطعة مناسبة فالمس المخزون لسحب قطعة. احصل على 150 نقطة قبل الكمبيوتر.",
    "hi": "खेल शुरू करने के लिए «+» दबाएँ। समान बिंदुओं वाले सिरे मिलाएँ। कोई गोटी न मिले तो एक उठाने के लिए ढेर पर टैप करें। कंप्यूटर से पहले 150 अंक पाएँ।",
    "zh-Hans": "点击“+”开始游戏。将点数相同的两端相接。没有合适的骨牌时，点击牌堆摸一张。抢在电脑之前获得 150 分。",
  };

  window.GamesChestWelcome.mount({
    game: "domino",
    destination: document.querySelector("dialog.shared-settings .settings-body"),
    getContent: language => introduction[language] ?? introduction.en,
  });
});
