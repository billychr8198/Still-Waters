// Static translations are applied before loading the selected reading library.
(() => {
  const picker = document.getElementById('site-language');
  const url = new URL(location.href);
  const supported = ['en','id','nl'];
  let saved;
  try { saved = localStorage.getItem('sw-language'); } catch {}
  const requested = url.searchParams.get('lang') || saved;
  const lang = supported.includes(requested) ? requested : 'en';
  window.swLang = lang;
  document.documentElement.lang = picker.value = lang;
  picker.setAttribute('aria-label', {en:'Language',id:'Bahasa',nl:'Taal'}[lang]);
  const remember = value => { try { localStorage.setItem('sw-language',value); } catch {} };
  remember(lang);
  picker.onchange = () => {
    const target = picker.value;
    const url = new URL(location.href);
    url.hash = '';
    for (const key of ['section','day','read']) url.searchParams.delete(key);
    if (!supported.includes(target) || target === lang) return;
    remember(target);
    const tab = document.querySelector('.tab.is-active');
    url.searchParams.set('lang',target);
    if (tab) url.searchParams.set('section',tab.dataset.nav);
    const verse = document.querySelector('#verse-stage [data-current]');
    if (tab?.dataset.nav === 'devotional' && verse) {
      url.searchParams.set('day',verse.dataset.current);
      if (verse.classList.contains('revealed')) url.searchParams.set('read','1');
    }
    location.assign(url);
  };
  const strings = [
 [
  "Still Waters — A Quiet Place of Faith",
  "Still Waters — Tempat Teduh untuk Beriman",
  "Still Waters — Een plek voor stilte en geloof"
 ],
 [
  "A peaceful, reflective space of Christian faith: 365 miracles, 18 holy sites, the Rosary, and a prayer list and calendar of your own.",
  "Ruang hening untuk merenungkan iman Kristiani dengan 365 mukjizat, 18 tempat suci, Rosario, daftar doa, dan kalender pribadi.",
  "Een rustige plek om stil te staan bij je christelijk geloof, met 365 wonderen, 18 heilige plaatsen, de rozenkrans en je eigen gebedslijst en kalender."
 ],
 [
  "Still Waters",
  "Still Waters",
  "Still Waters"
 ],
 [
  "Site sections",
  "Bagian situs",
  "Onderdelen van de website"
 ],
 [
  "Sanctuary",
  "Ruang Teduh",
  "Stilteplek"
 ],
 [
  "365 Miracles",
  "365 Mukjizat",
  "365 wonderen"
 ],
 [
  "Daily Verse",
  "Ayat Harian",
  "Dagtekst"
 ],
 [
  "Holy Sites",
  "Tempat Suci",
  "Heilige plaatsen"
 ],
 [
  "Rosary",
  "Rosario",
  "Rozenkrans"
 ],
 [
  "Three Hail Marys",
  "Tiga Salam Maria",
  "Drie weesgegroeten"
 ],
 [
  "Talks",
  "Ceramah",
  "Lezingen"
 ],
 [
  "Prayers",
  "Doa",
  "Gebeden"
 ],
 [
  "Calendar",
  "Kalender",
  "Kalender"
 ],
 [
  "Sign in",
  "Masuk",
  "Inloggen"
 ],
 [
  "A quiet corner of the internet",
  "Sudut hening di dunia maya",
  "Een stille plek op internet"
 ],
 [
  "Be still, and know.",
  "Diamlah dan ketahuilah.",
  "Wees stil en weet."
 ],
 [
  "“He leadeth me beside the still waters. He restoreth my soul.”",
  "“Ia membimbing aku ke air yang tenang. Ia menyegarkan jiwaku.”",
  "‘Hij leidt mij naar rustig water. Hij geeft mij nieuwe kracht.’"
 ],
 [
  "Psalm 23:2–3",
  "Mazmur 23:2–3",
  "Psalm 23:2–3"
 ],
 [
  "A quiet place to slow down with Christ: a verse and a miracle for every day of the year, the Rosary prayed bead by bead, a pilgrimage through eighteen holy sites, and talks worth sitting still for.",
  "Luangkan waktu sejenak bersama Kristus. Setiap hari ada satu ayat dan satu kisah mukjizat untuk direnungkan. Daraskan Rosario manik demi manik, berziarahlah ke delapan belas tempat suci, atau simak ceramah dalam keheningan.",
  "Neem de tijd om stil te worden bij Christus. Lees elke dag een Bijbelvers en een wonderverhaal, bid de rozenkrans kraal voor kraal, bezoek achttien heilige plaatsen of luister in alle rust naar een lezing."
 ],
 [
  "Read today’s miracle",
  "Baca mukjizat hari ini",
  "Lees het wonder van vandaag"
 ],
 [
  "Pray the Rosary",
  "Berdoa Rosario",
  "Bid de rozenkrans"
 ],
 [
  "Daily devotional",
  "Renungan harian",
  "Dagelijkse bezinning"
 ],
 [
  "365 Christian Miracles",
  "365 Mukjizat dalam Iman Kristiani",
  "365 christelijke wonderen"
 ],
 [
  "From the empty tomb to the modern day — one well-documented wonder for every day of the year, each with a reflection on how it touches the heart in Christ.",
  "Dari makam kosong hingga zaman modern, bacalah satu kisah mukjizat yang tercatat setiap hari. Renungkan bagaimana Kristus menyentuh hati kita melalui kisah itu.",
  "Van het lege graf tot nu. Lees elke dag over een opgetekend wonder en sta stil bij de manier waarop Christus ons hart erdoor raakt."
 ],
 [
  "Open the devotional",
  "Buka renungan",
  "Naar de overdenking"
 ],
 [
  "A year in Scripture",
  "Setahun bersama Kitab Suci",
  "Een jaar met de Bijbel"
 ],
 [
  "Daily Bible Verse",
  "Ayat Kitab Suci Harian",
  "Elke dag een Bijbelvers"
 ],
 [
  "One verse and one teaching reflection for every day of the year, drawn from Genesis to Revelation — with a verse of the day, a reveal-and-reflect flow, and verses you can keep.",
  "Dari Kejadian hingga Wahyu, ada satu ayat dan satu renungan untuk setiap hari. Resapi ayatnya sebelum membuka renungan dan simpan ayat yang menyentuh hati.",
  "Van Genesis tot Openbaring, elke dag een vers met uitleg. Laat de woorden eerst op je inwerken, open daarna de overdenking en bewaar de verzen die je raken."
 ],
 [
  "Open today’s verse",
  "Buka ayat hari ini",
  "Naar de tekst van vandaag"
 ],
 [
  "Pilgrimage",
  "Ziarah",
  "Bedevaart"
 ],
 [
  "18 Holy Sites",
  "18 Tempat Suci",
  "18 heilige plaatsen"
 ],
 [
  "Walk the pages of the Gospels — Nazareth, Bethlehem, Galilee, Jerusalem — then follow the apostles to Rome. Photographs, stories, and a little quiz for the road.",
  "Telusuri kisah Injil dari Nazaret, Betlehem, Galilea, hingga Yerusalem. Lalu ikuti jejak para rasul ke Roma. Nikmati foto, kisah, dan kuis singkat sepanjang perjalanan.",
  "Reis door de evangeliën langs Nazaret, Betlehem, Galilea en Jeruzalem. Volg daarna de apostelen naar Rome. Onderweg vind je foto’s, verhalen en een korte quiz."
 ],
 [
  "Begin the journey",
  "Mulai berziarah",
  "Ga op weg"
 ],
 [
  "Guided prayer",
  "Panduan doa",
  "Samen bidden"
 ],
 [
  "A gentle, step-by-step guide through all twenty-one steps — beads you can tap, the Mysteries with reflections, prayers in English, Indonesian, Dutch and Latin, and the Fifteen Promises.",
  "Ikuti 21 langkah doa Rosario. Ketuk setiap manik sambil berdoa, renungkan setiap peristiwa, dan bacalah Lima Belas Janji Bunda Maria. Doa tersedia dalam bahasa Indonesia, Inggris, Belanda, dan Latin.",
  "Bid in 21 stappen de rozenkrans. Tik de kralen aan, overweeg de geheimen en lees de vijftien beloften. De gebeden zijn beschikbaar in het Nederlands, Indonesisch, Engels en Latijn."
 ],
 [
  "Begin praying",
  "Mulai berdoa",
  "Begin met bidden"
 ],
 [
  "A minute with Mary",
  "Sejenak bersama Maria",
  "Een moment met Maria"
 ],
 [
  "The Three Hail Marys",
  "Tiga Salam Maria",
  "De drie weesgegroeten"
 ],
 [
  "Morning and evening, three Hail Marys honoring Our Lady's Power, Wisdom, and Mercy — with the daily novena prayers and the graces the saints attached to it.",
  "Daraskan tiga kali Salam Maria setiap pagi dan malam untuk menghormati kuasa, kebijaksanaan, dan belas kasih Bunda Maria. Temukan doa novena harian dan rahmat yang dikisahkan para kudus.",
  "Bid elke ochtend en avond drie weesgegroeten ter ere van de macht, wijsheid en barmhartigheid van Maria. Lees de dagelijkse noveengebeden en ontdek welke genaden de heiligen aan deze devotie verbonden."
 ],
 [
  "Learn the devotion",
  "Kenali devosi ini",
  "Ontdek deze devotie"
 ],
 [
  "Prayers to keep",
  "Kumpulan doa",
  "Gebeden om te bewaren"
 ],
 [
  "Prayers for Every Day",
  "Doa Sehari-hari",
  "Gebeden voor elke dag"
 ],
 [
  "The Rosary, the Three Hail Marys, and twelve prayers for work, study, health, family and peace of heart — a list you can make your own by adding and removing prayers.",
  "Rosario, Tiga Salam Maria, dan dua belas doa untuk pekerjaan, studi, kesehatan, keluarga, serta ketenangan hati. Susun daftar pribadi dengan menambah atau menghapus doa.",
  "De rozenkrans, de drie weesgegroeten en twaalf gebeden voor werk, studie, gezondheid, familie en innerlijke rust. Stel je eigen lijst samen door gebeden toe te voegen of weg te halen."
 ],
 [
  "Open the prayers",
  "Buka daftar doa",
  "Naar de gebeden"
 ],
 [
  "Day by day",
  "Hari demi hari",
  "Dag na dag"
 ],
 [
  "Prayer Calendar",
  "Kalender Doa",
  "Gebedskalender"
 ],
 [
  "Mark the prayers you recite each day and watch the month fill in. Sign in, and your calendar follows you to every device.",
  "Tandai doa yang didaraskan setiap hari dan lihat kalendermu terisi sepanjang bulan. Masuk untuk membuka kalender yang sama di semua perangkat.",
  "Vink elke dag aan welke gebeden je hebt gebeden en zie hoe de maand zich vult. Log in om je kalender op al je apparaten te bekijken."
 ],
 [
  "Open the calendar",
  "Buka kalender",
  "Naar de kalender"
 ],
 [
  "Educational devotional · 365 days",
  "Belajar dan merenung · 365 hari",
  "Leren en bezinnen · 365 dagen"
 ],
 [
  "Miracles & the Heart of Christ",
  "Mukjizat dan Hati Kristus",
  "Wonderen en het hart van Christus"
 ],
 [
  "Every miracle in Scripture and history points back to one person. These accounts — from the Resurrection itself to healings, rescues, and provisions across twenty centuries — testify that <em>Jesus Christ is the same yesterday, today, and forever</em> (Hebrews 13:8). Each entry tells <strong>what happened</strong>, then reflects on <strong>how it touches the heart in Christ</strong>.",
  "Setiap mukjizat dalam Kitab Suci dan sejarah mengarahkan kita kepada Kristus. Dari kebangkitan-Nya hingga kisah penyembuhan, pertolongan, dan pemeliharaan selama dua puluh abad, semuanya bersaksi bahwa <em>Yesus Kristus tetap sama, kemarin, hari ini, dan selama-lamanya</em> (Ibrani 13:8). Bacalah <strong>apa yang terjadi</strong>, lalu renungkan <strong>bagaimana Kristus menyentuh hati kita</strong>.",
  "Elk wonder in de Bijbel en de geschiedenis wijst naar Christus. Zijn verrijzenis en de verhalen over genezing, redding en zorg door twintig eeuwen heen getuigen ervan dat <em>Jezus Christus dezelfde is, gisteren, vandaag en tot in eeuwigheid</em> (Hebreeën 13:8). Lees <strong>wat er gebeurde</strong> en overweeg <strong>hoe Christus ons hart raakt</strong>."
 ],
 [
  "Search miracles",
  "Cari mukjizat",
  "Wonderen zoeken"
 ],
 [
  "Search 365 miracles… (e.g. “healing”, “storm”, “Peter”)",
  "Cari di antara 365 mukjizat… misalnya “Petrus”",
  "Zoek in 365 wonderen… bijvoorbeeld ‘Petrus’"
 ],
 [
  "Show more days",
  "Tampilkan hari lainnya",
  "Meer dagen tonen"
 ],
 [
  "365 Days in Scripture · King James Version",
  "365 hari bersama Kitab Suci · Terjemahan dari KJV",
  "365 dagen met de Bijbel · Vertaald uit de KJV"
 ],
 [
  "A Verse for Every Day",
  "Satu Ayat Setiap Hari",
  "Een vers voor elke dag"
 ],
 [
  "Read the verse slowly — out loud, if you can. Sit with it a moment and ask, <em>what is this asking me to believe, or to do, today?</em> Then reveal the reflection: a piece of history, the meaning of a Hebrew or Greek word, or a way to live it out. One verse understood beats twenty skimmed.",
  "Bacalah ayat ini perlahan, bila mungkin dengan suara lantang. Heninglah sejenak dan tanyakan dalam hati, <em>apa yang diminta ayat ini untuk kuimani atau kulakukan hari ini?</em> Lalu buka renungannya. Mungkin kamu akan menemukan latar sejarah, arti kata Ibrani atau Yunani, atau cara menghayatinya. Lebih baik memahami satu ayat daripada membaca dua puluh ayat sepintas lalu.",
  "Lees het vers langzaam, zo mogelijk hardop. Laat het even op je inwerken en vraag je af <em>wat dit vers je vandaag vraagt te geloven of te doen.</em> Open dan de overdenking. Je leest iets over de geschiedenis, de betekenis van een Hebreeuws of Grieks woord of de toepassing in je eigen leven. Eén vers goed begrijpen is meer waard dan twintig verzen vluchtig lezen."
 ],
 [
  "Yesterday",
  "Kemarin",
  "Gisteren"
 ],
 [
  "Today’s verse",
  "Ayat hari ini",
  "Tekst van vandaag"
 ],
 [
  "Tomorrow",
  "Besok",
  "Morgen"
 ],
 [
  "Surprise me",
  "Ayat acak",
  "Verras me"
 ],
 [
  "Search verses",
  "Cari ayat",
  "Verzen zoeken"
 ],
 [
  "Search 365 verses… (a book, a word, a theme — “light”, “Psalm”, “fear”)",
  "Cari kitab, kata, atau tema… misalnya “Mazmur”",
  "Zoek op boek, woord of thema… bijvoorbeeld ‘Psalm’"
 ],
 [
  "Saved verses",
  "Ayat tersimpan",
  "Bewaarde verzen"
 ],
 [
  "Interactive pilgrimage · 18 places",
  "Ziarah interaktif · 18 tempat",
  "Interactieve bedevaart · 18 plaatsen"
 ],
 [
  "Where the Story Touched the Earth",
  "Menyusuri Jejak Kisah Injil",
  "Waar het verhaal tot leven komt"
 ],
 [
  "All 18 sites",
  "Semua 18 tempat",
  "Alle 18 plaatsen"
 ],
 [
  "The Holy Land",
  "Tanah Suci",
  "Het Heilige Land"
 ],
 [
  "Italy & the Vatican",
  "Italia dan Vatikan",
  "Italië en het Vaticaan"
 ],
 [
  "Play the Pilgrim Quiz",
  "Ikuti kuis ziarah",
  "Speel de pelgrimsquiz"
 ],
 [
  "Guidance · Pray the Rosary",
  "Panduan · Doa Rosario",
  "Handleiding · De rozenkrans"
 ],
 [
  "How to Pray the Rosary",
  "Cara Berdoa Rosario",
  "Zo bid je de rozenkrans"
 ],
 [
  "The Rosary is twenty-one simple steps around a circle of beads — a walk through the life of Jesus with His Mother beside you. Since 2002, when St. John Paul II added the Luminous Mysteries in <em>Rosarium Virginis Mariae</em>, there have been <strong>four sets of Mysteries</strong>. Choose the set for today and let the guide carry you bead by bead: <strong>Joyful</strong> (Mondays &amp; Saturdays), <strong>Sorrowful</strong> (Tuesdays &amp; Fridays), <strong>Glorious</strong> (Wednesdays &amp; Sundays), and <strong>Luminous</strong> (Thursdays) — the Mysteries of Light, which shine on Christ's public ministry from His Baptism to the Eucharist.",
  "Dalam 21 langkah sederhana, kita menelusuri kehidupan Yesus bersama Bunda Maria, manik demi manik. Sejak Santo Yohanes Paulus II menambahkan Peristiwa Terang dalam <em>Rosarium Virginis Mariae</em> pada 2002, ada <strong>empat rangkaian peristiwa</strong>. Pilih sesuai hari ini. Renungkan Peristiwa <strong>Gembira</strong> pada Senin dan Sabtu, <strong>Sedih</strong> pada Selasa dan Jumat, <strong>Mulia</strong> pada Rabu dan Minggu, serta <strong>Terang</strong> pada Kamis. Peristiwa Terang mengajak kita merenungkan pelayanan Yesus di hadapan umum, dari pembaptisan-Nya hingga penetapan Ekaristi.",
  "In 21 eenvoudige stappen volg je samen met Maria het leven van Jezus, kraal voor kraal. Sinds paus Johannes Paulus II in 2002 de geheimen van het licht toevoegde in <em>Rosarium Virginis Mariae</em>, zijn er <strong>vier reeksen geheimen</strong>. Kies de reeks van vandaag. De <strong>blijde</strong> geheimen bid je op maandag en zaterdag, de <strong>droevige</strong> op dinsdag en vrijdag, de <strong>glorievolle</strong> op woensdag en zondag en de <strong>geheimen van het licht</strong> op donderdag. Die laatste belichten het openbare leven van Christus, van zijn doop tot de instelling van de eucharistie."
 ],
 [
  "Joyful",
  "Gembira",
  "Blijde geheimen"
 ],
 [
  "Sorrowful",
  "Sedih",
  "Droevige geheimen"
 ],
 [
  "Glorious",
  "Mulia",
  "Glorievolle geheimen"
 ],
 [
  "Luminous",
  "Terang",
  "Geheimen van het licht"
 ],
 [
  "English",
  "Inggris",
  "Engels"
 ],
 [
  "Latin",
  "Latin",
  "Latijn"
 ],
 [
  "The 21 Steps at a Glance",
  "Sekilas tentang 21 Langkah Doa Rosario",
  "De 21 stappen in het kort"
 ],
 [
  "Prayer Before Beginning the Rosary",
  "Doa Sebelum Memulai Rosario",
  "Gebed vóór de rozenkrans"
 ],
 [
  "Fifteen Promises to Those Who Pray the Rosary",
  "Lima Belas Janji bagi Mereka yang Berdoa Rosario",
  "Vijftien beloften voor wie de rozenkrans bidt"
 ],
 [
  "Given by the Blessed Virgin Mary to St. Dominic and Bl. Alan de la Roche.",
  "Disampaikan oleh Santa Perawan Maria kepada Santo Dominikus dan Beato Alanus de Rupe.",
  "Door de heilige Maagd Maria geschonken aan de heilige Dominicus en de zalige Alanus de Rupe."
 ],
 [
  "Words of Our Lady of Fatima",
  "Pesan Bunda Maria dari Fatima",
  "Woorden van Onze-Lieve-Vrouw van Fatima"
 ],
 [
  "The Seven Fatima Prayers",
  "Tujuh Doa Fatima",
  "De zeven gebeden van Fatima"
 ],
 [
  "The Miraculous 54-Day Rosary Novena",
  "Novena Rosario 54 Hari yang Ajaib",
  "De wonderbare rozenkransnoveen van 54 dagen"
 ],
 [
  "Devotion · morning & evening",
  "Devosi · Pagi dan malam",
  "Devotie · Ochtend en avond"
 ],
 [
  "How to pray it",
  "Cara berdoa",
  "Zo bid je"
 ],
 [
  "The graces attached to it",
  "Rahmat yang dijanjikan",
  "De genaden van deze devotie"
 ],
 [
  "Tap a candle as you pray each Hail Mary",
  "Ketuk satu lilin setiap kali mendaraskan Salam Maria",
  "Tik bij elk weesgegroet een kaars aan"
 ],
 [
  "First Hail Mary — Power",
  "Salam Maria pertama — Kuasa",
  "Eerste weesgegroet — Macht"
 ],
 [
  "Power",
  "Kuasa",
  "Macht"
 ],
 [
  "Second Hail Mary — Wisdom",
  "Salam Maria kedua — Kebijaksanaan",
  "Tweede weesgegroet — Wijsheid"
 ],
 [
  "Wisdom",
  "Kebijaksanaan",
  "Wijsheid"
 ],
 [
  "Third Hail Mary — Mercy",
  "Salam Maria ketiga — Belas kasih",
  "Derde weesgegroet — Barmhartigheid"
 ],
 [
  "Mercy",
  "Belas kasih",
  "Barmhartigheid"
 ],
 [
  "“O my Mother, preserve me this day from mortal sin.” Amen.",
  "“Ya Bundaku, lindungilah aku hari ini dari dosa berat.” Amin.",
  "‘O mijn Moeder, behoed mij vandaag voor doodzonde.’ Amen."
 ],
 [
  "Pray again",
  "Berdoa lagi",
  "Opnieuw bidden"
 ],
 [
  "Watch & be renewed",
  "Simak dan perbarui hati",
  "Kijk en laat je inspireren"
 ],
 [
  "Talks Worth Your Time",
  "Ceramah Pilihan",
  "Lezingen om bij stil te staan"
 ],
 [
  "Two shelves of hand-picked talks: words of faith to anchor the soul, and words of wisdom to sharpen the mind. Tap any card to watch right here — nothing plays until you choose it.",
  "Dua kumpulan ceramah pilihan untuk meneguhkan iman dan mengasah pikiran. Ketuk salah satu untuk menontonnya di sini. Video baru diputar setelah kamu memilihnya.",
  "Twee reeksen lezingen, met woorden van geloof die je sterken en wijsheid die je aan het denken zet. Tik een lezing aan om die hier te bekijken. De video begint pas als je er een kiest."
 ],
 [
  "Christianity Talks",
  "Iman Kristiani",
  "Christelijk geloof"
 ],
 [
  "Self-Improvement Talks",
  "Pengembangan Diri",
  "Persoonlijke groei"
 ],
 [
  "All",
  "Semua",
  "Alle"
 ],
 [
  "Not started",
  "Belum ditonton",
  "Nog niet bekeken"
 ],
 [
  "Still watching",
  "Belum selesai",
  "Deels bekeken"
 ],
 [
  "Watched",
  "Sudah ditonton",
  "Bekeken"
 ],
 [
  "Marked",
  "Ditandai",
  "Gemarkeerd"
 ],
 [
  "Mark this talk",
  "Tandai ceramah ini",
  "Markeer deze lezing"
 ],
 [
  "Done",
  "Selesai",
  "Klaar"
 ],
 [
  "Prayers to keep · recite & remember",
  "Kumpulan doa · Daraskan dan ingatlah",
  "Gebeden om te bidden en te onthouden"
 ],
 [
  "The Rosary, the Three Hail Marys, and twelve prayers for work, study, health, family and peace of heart. Open one to pray it, then mark it prayed and it appears on your calendar. The list is yours: add prayers of your own, and remove any you don’t need.",
  "Rosario, Tiga Salam Maria, dan dua belas doa untuk pekerjaan, studi, kesehatan, keluarga, serta ketenangan hati. Buka satu doa, daraskan, lalu tandai agar tercatat di kalender. Tambahkan doamu sendiri atau keluarkan doa yang tidak kamu perlukan.",
  "De rozenkrans, de drie weesgegroeten en twaalf gebeden voor werk, studie, gezondheid, familie en innerlijke rust. Open een gebed, bid het en vink het aan om het op je kalender te zetten. Voeg je eigen gebeden toe en haal weg wat je niet nodig hebt."
 ],
 [
  "Add a prayer of your own",
  "Tambahkan doa pribadi",
  "Voeg een eigen gebed toe"
 ],
 [
  "Removed prayers (",
  "Doa yang dikeluarkan (",
  "Verwijderde gebeden ("
 ],
 [
  "Prayer calendar · day by day",
  "Kalender doa · Hari demi hari",
  "Gebedskalender · Dag na dag"
 ],
 [
  "A Calendar of Prayer",
  "Kalender Doa",
  "Je gebedskalender"
 ],
 [
  "Choose a day and mark the prayers you recited. Each day you pray leaves a small gold light on the month. Forgot to mark yesterday? Choose it and fill it in.",
  "Pilih tanggal dan tandai doa yang kamu daraskan. Setiap hari kamu berdoa, titik keemasan akan muncul di kalender. Lupa menandai doa kemarin? Pilih tanggalnya dan lengkapi catatanmu.",
  "Kies een dag en vink de gebeden aan die je hebt gebeden. Bij elke gebedsdag verschijnt een gouden stipje. Gisteren iets vergeten aan te vinken? Kies die dag en vul hem aan."
 ],
 [
  "Previous month",
  "Bulan sebelumnya",
  "Vorige maand"
 ],
 [
  "Next month",
  "Bulan berikutnya",
  "Volgende maand"
 ],
 [
  "Today",
  "Hari ini",
  "Vandaag"
 ],
 [
  "Close",
  "Tutup",
  "Sluiten"
 ],
 [
  "Previous site",
  "Sebelumnya",
  "Vorige plaats"
 ],
 [
  "Next site",
  "Berikutnya",
  "Volgende plaats"
 ],
 [
  "Mark watched",
  "Tandai sudah ditonton",
  "Markeer als bekeken"
 ],
 [
  "Clear progress",
  "Hapus progres",
  "Voortgang wissen"
 ],
 [
  "Tag it",
  "Beri label",
  "Label toevoegen"
 ],
 [
  "Video not loading? Your device may be blocking YouTube’s servers.",
  "Video tidak muncul? Perangkatmu mungkin memblokir akses ke YouTube.",
  "Laadt de video niet? Mogelijk blokkeert je apparaat de verbinding met YouTube."
 ],
 [
  "Open it directly ↗",
  "Buka langsung ↗",
  "Rechtstreeks openen ↗"
 ],
 [
  "Your prayer list",
  "Daftar doamu",
  "Je gebedslijst"
 ],
 [
  "Add a prayer of your own",
  "Tambahkan doa pribadi",
  "Een eigen gebed toevoegen"
 ],
 [
  "Name of the prayer",
  "Judul doa",
  "Naam van het gebed"
 ],
 [
  "e.g. Morning Offering",
  "Misalnya, Doa Persembahan Pagi",
  "Bijvoorbeeld Ochtendgebed"
 ],
 [
  "The words",
  "Teks doa",
  "Gebedstekst"
 ],
 [
  "optional",
  "opsional",
  "optioneel"
 ],
 [
  "Type or paste the prayer here. Leave a blank line between paragraphs.",
  "Ketik atau tempel doamu di sini. Sisakan satu baris kosong di antara paragraf.",
  "Typ of plak je gebed hier. Laat een regel wit tussen alinea’s."
 ],
 [
  "Save prayer",
  "Simpan doa",
  "Gebed opslaan"
 ],
 [
  "Cancel",
  "Batal",
  "Annuleren"
 ],
 [
  "Christ and Mary",
  "Kristus dan Maria",
  "Christus en Maria"
 ],
 [
  "Show a verse of Scripture",
  "Tampilkan ayat Kitab Suci",
  "Toon een Bijbelvers"
 ],
 [
  "Preparing the figures",
  "Menyiapkan patung",
  "Beelden laden"
 ],
 [
  "Hide Christ and Mary",
  "Sembunyikan Kristus dan Maria",
  "Verberg Christus en Maria"
 ],
 [
  "Hide",
  "Sembunyikan",
  "Verbergen"
 ],
 [
  "Show Christ and Mary",
  "Tampilkan Kristus dan Maria",
  "Toon Christus en Maria"
 ],
 [
  "End with an Our Father, three Hail Marys and a Glory Be",
  "Akhiri dengan satu Bapa Kami, tiga Salam Maria, dan satu Kemuliaan",
  "Sluit af met een Onzevader, drie weesgegroeten en een Eer aan de Vader"
 ]
];
  if (lang !== 'en') {
    const col = lang === 'id' ? 1 : 2;
    const map = new Map(strings.map(row => [row[0],row[col]]));
    const nodes = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let n;
    while ((n=nodes.nextNode())) {
      if (n.parentElement.closest('script,select,.section-intro')) continue;
      const original = n.data.trim();
      if (map.has(original)) n.data=n.data.replace(original,map.get(original));
    }
    for (const el of document.querySelectorAll('[aria-label],[title],[placeholder]')) {
      for (const key of ['aria-label','title','placeholder']) {
        const original=el.getAttribute(key);
        if (map.has(original)) el.setAttribute(key,map.get(original));
      }
    }
    document.title = strings[0][col];
    document.querySelector('meta[name=description]').content=strings[1][col];
    document.querySelectorAll('.section-intro:not([id])').forEach((p,i) => {
      p.innerHTML = strings[[50,56,72,100,111,116][i]][col];
    });
  }
  document.querySelectorAll('#lang-chips [data-lang]').forEach(b=>b.classList.toggle('is-active',b.dataset.lang===lang));
})();
