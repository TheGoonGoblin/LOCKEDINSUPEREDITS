/* =====================================================================
   LOCKED IN SUPER EDITS — SITE CONTENT
   This is the only file you need to edit to add clips or contact info.
   The layout reads everything from here. Save, refresh, done.
   ===================================================================== */

window.SITE = {

  /* "preview" = private check mode: shows missing clips as marked
     placeholder cards and flags anything not set up yet.
     "public"  = what customers see: placeholders and unfinished
     pieces are hidden. Switch to "public" before you deploy. */
  mode: "public",

  /* ---------------- CONTACT (all contact details live here) ---------------- */
  contact: {
    // A public inquiry email you're OK showing on the site (NOT your personal Gmail).
    email: "lockedinsuperedits@gmail.com",
    // Set to true only after you've confirmed this email is OK to publish.
    emailConfirmed: true,

    // Optional: a form service URL (e.g. https://formspree.io/f/xxxxxxx).
    // When this is set AND endpointTested is true, the real form appears.
    formEndpoint: "https://formsubmit.co/ajax/lockedinsuperedits@gmail.com",
    // Set to true only after you've sent a test inquiry and received it.
    endpointTested: false
  },

  /* Real social links only. Leave url empty to hide one. */
  socials: [
    { label: "Instagram", url: "" },
    { label: "TikTok",    url: "" },
    { label: "YouTube",   url: "" }
  ],

  /* Which clip id plays in the hero. Leave "" to show the timeline graphic. */
  heroClip: "",

  /* ---------------- CLIPS ----------------
     One block per video. Order on the page = order here (strongest first).

     id        short unique name, no spaces
     title     short card title
     category  e.g. "Barbers & Local Shops", "Streetwear & Vintage",
               "Cars & Wraps", "Motion Graphics"
     label     "Concept edit", "Portfolio sample", or "Client work"
               (use "Client work" ONLY if it was paid work and you confirmed it)
     did       what you actually did — only things that are true for this clip,
               e.g. ["Pacing", "Masking", "Motion graphics", "Sound design"]
     src       path to the web MP4 (e.g. "media/barber-fade.mp4")
               or a full https:// URL from a video host
     poster    lightweight JPG/WebP still (e.g. "media/posters/barber-fade.jpg")
     aspect    "9:16" for vertical, "16:9", "1:1", "4:5" — match the real file
     cleared   true only after you've confirmed the clip (footage + music)
               is OK to show publicly. Uncleared clips never show in public mode.
     need      (placeholders only) note for yourself about what's missing
  */
  clips: [
    {
      id: "barber-edit",
      title: "Barber edit",
      category: "Barbers & Local Shops",
      label: "Portfolio sample",
      did: [],                       // fill in what you actually did, e.g. ["3D phone mockup", "Pacing", "Sound design"]
      src: "media/barber-edit.mp4",
      poster: "media/posters/barber-edit.webp",
      aspect: "16:9",
      cleared: true,                 // Caleb confirmed cleared for public use
      need: "Confirm clearance + what you did on it."
    },
    {
      id: "retro-tv-motion",
      title: "Retro TV motion graphics",
      category: "Motion Graphics",
      label: "Concept edit",
      did: [],                       // e.g. ["Kinetic type", "Motion graphics", "Pacing"]
      src: "media/retro-tv-motion.mp4",
      poster: "media/posters/retro-tv-motion.webp",
      aspect: "16:9",
      cleared: true,                 // Caleb confirmed cleared for public use
      need: "Confirm clearance + what you did on it."
    },
    {
      id: "streetwear-rack",
      title: "Rack-to-fit reveal",
      category: "Streetwear & Vintage",
      label: "Concept edit",
      did: [],
      src: "",
      poster: "",
      aspect: "9:16",
      cleared: false,
      need: "Optional: a vertical streetwear / vintage edit would land fastest with shop owners."
    },
    {
      id: "wrap-reveal",
      title: "Squeegee-to-full-car reveal",
      category: "Cars & Wraps",
      label: "Concept edit",
      did: [],
      src: "",
      poster: "",
      aspect: "9:16",
      cleared: false,
      need: "Optional: a vertical car / wrap edit (your own or cleared footage only)."
    }
  ]
};
