# Digital Wedding Card — Achoy & Bobiah (front-end prototype)

Walimatul Urus · Sunday, 10 October 2027 · Dewan Serbaguna, Shah Alam

## What's inside (all files sit together, no folders)

```
index.html      ← the invitation card guests open
dashboard.html  ← private dashboard for the bride & groom
style.css       ← animations (opening, flowers, petals, music button)
store.js        ← wedding date + where RSVPs are saved
main.js         ← opening button, music, RSVP form
dashboard.js    ← dashboard numbers, lists, CSV download
lagu.mp3        ← (add this yourself) background music
```

## 1. Open it on your computer

The easiest way is VS Code with the **Live Server** extension:

1. Open the `kad-web` folder in VS Code.
2. Right-click `index.html` → **Open with Live Server**.
3. The card opens in your browser. Tap **Buka Jemputan**.
4. For the dashboard, change the address to `.../dashboard.html`.

(Double-clicking `index.html` also works, but music and saved RSVPs behave best with Live Server.)

## 2. Add the background music

1. Get an MP3 you're allowed to use (a song you bought, or a royalty-free track).
2. Rename it to **`lagu.mp3`**.
3. Put it next to `index.html` (same place as the other files).

The music starts when a guest taps **Buka Jemputan** (phones don't allow music before a tap),
fades in gently, and there's a round button at the top-right to mute it.
It also pauses automatically when the guest switches to another app.

## 3. Change details

Search the files for **`TUKAR`** and **`[`** — those are the spots to fill in:

| What | Where |
|---|---|
| Parents' names `[Nama Bapa] & [Nama Ibu]` | `index.html` |
| Dress code `[TEMA WARNA]` | `index.html` |
| RSVP deadline `[5 Oktober 2027]` | `index.html` |
| Bank name / account holder, QR code | `index.html` (Salam Kaut section) |
| Phone & WhatsApp number | `index.html` (bottom bar, marked `TUKAR`) |
| Wedding date & time (for the countdown) | `store.js` → `WEDDING.date` |
| Sample guests shown in the dashboard | `store.js` → set `SHOW_SAMPLE = false` to hide them |

To show real photos, replace a grey box (e.g. "Gambar 1") with
`<img src="foto1.jpg" alt="" style="width:100%;height:100%;object-fit:cover">`.

## 4. Put it online (free)

1. Go to **app.netlify.com/drop**.
2. Drag the whole `kad-web` folder onto the page.
3. Netlify gives you a link — that's your invitation link to share on WhatsApp.

## Important: this is a prototype

RSVPs are saved **in each person's own browser** (localStorage), not on a server.
So a guest's RSVP shows on *their* phone's dashboard, not on yours yet.

To collect everyone's RSVPs in one place, the next step is a backend
(e.g. Supabase). Only two functions in `store.js` need to change:

`addRsvp()` and `getRsvps()`.

Guest photo upload also needs the backend — the dashboard's photo page
currently shows sample tiles.
