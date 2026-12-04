// The calendar: one entry per day, 1–25 December, in story order (Luke 1–2 and Matthew 1–2), ending on the manger.
// `scene` is the folder under scenes/ once the day is built, or null while it's only planned.
// Adding a day = make its folder under scenes/ and set `scene` on its line here. SCENES.md has the details.
// The list is a suggestion; Caleb edits DAYS.md, and the titles and references here follow it.
window.ADVENT = {
  year: 2026,      // door N opens on N December of this year, at midnight in the viewer's time zone
  preview: false,  // true opens every door, for building; or add ?preview=1 to the address
  translation: 'Berean Standard Bible',
  days: [
    { day: 1, scene: 'zechariah-temple', title: 'Zechariah in the temple', ref: 'Luke 1:8–13' },
    { day: 2, scene: 'zechariah-question', title: 'Zechariah’s question', ref: 'Luke 1:14–20' },
    { day: 3, scene: 'people-waiting', title: 'The people waiting outside', ref: 'Luke 1:21–23' },
    { day: 4, scene: 'elizabeth-hides', title: 'Elizabeth hides herself', ref: 'Luke 1:24–25' },
    { day: 5, scene: 'gabriel-nazareth', title: 'Gabriel comes to Nazareth', ref: 'Luke 1:26–29' },
    { day: 6, scene: 'name-jesus', title: 'The name Jesus', ref: 'Luke 1:30–33' },
    { day: 7, scene: 'marys-question', title: 'Mary’s question', ref: 'Luke 1:34–37' },
    { day: 8, scene: 'handmaid', title: 'The Lord’s servant', ref: 'Luke 1:38' },
    { day: 9, scene: 'hill-country', title: 'Into the hill country', ref: 'Luke 1:39–40' },
    { day: 10, scene: 'elizabeths-greeting', title: 'Elizabeth’s greeting', ref: 'Luke 1:41–45' },
    { day: 11, scene: 'marys-song', title: 'Mary’s song', ref: 'Luke 1:46–55' },
    { day: 12, scene: 'three-months', title: 'Three months together', ref: 'Luke 1:56' },
    { day: 13, scene: 'john-is-born', title: 'John is born', ref: 'Luke 1:57–58' },
    { day: 14, scene: 'his-name-is-john', title: '“His name is John”', ref: 'Luke 1:59–66' },
    { day: 15, scene: 'zechariahs-song', title: 'Zechariah’s song', ref: 'Luke 1:67–80' },
    { day: 16, scene: 'joseph-considers', title: 'Joseph considers', ref: 'Matthew 1:18–19' },
    { day: 17, scene: 'josephs-dream', title: 'Joseph’s dream', ref: 'Matthew 1:20–21' },
    { day: 18, scene: 'emmanuel', title: 'Immanuel', ref: 'Matthew 1:22–25' },
    { day: 19, scene: 'decree', title: 'The decree of Caesar Augustus', ref: 'Luke 2:1–3' },
    { day: 20, scene: 'leaving-nazareth', title: 'Leaving Nazareth', ref: 'Luke 2:4–5' },
    { day: 21, scene: 'arriving-bethlehem', title: 'Arriving in Bethlehem', ref: 'Luke 2:6' },
    { day: 22, scene: 'no-room', title: 'No room in the inn', ref: 'Luke 2:7' },
    { day: 23, scene: 'keeping-watch', title: 'Keeping watch by night', ref: 'Luke 2:8' },
    { day: 24, scene: 'shepherds-field', title: 'The shepherds', ref: 'Luke 2:8–14' },
    { day: 25, scene: 'the-manger', title: 'The manger', ref: 'Luke 2:7, 16' },
  ],
};
