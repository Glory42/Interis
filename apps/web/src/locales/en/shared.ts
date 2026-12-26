export const enShared = {
  rating: {
    ariaLabel: "Rating out of 10",
    notRated: "Not rated",
    valueOfTen: "{{value}} of 10",
    notRatedDrag: "Not rated · drag to launch",
    notRatedDragRedRoom: "Not rated · drag to light up",
    saved: "Saved {{value}} ✓",
    clear: "Clear",
    tenOrbit: "10 / 10 · Into orbit",
    tenLit: "10 / 10 · All lit up",
    half: "0.5 / 10 · Not for me, chief.",
  },
  liked: {
    aria: "Liked",
  },
  confirm: {
    closeAria: "Close {{title}} dialog",
    defaultContext: "Confirm",
    defaultConfirm: "Confirm",
    defaultCancel: "Cancel",
    currentPassword: "Current password",
  },
  modal: {
    closeDefault: "Close dialog",
  },
  calendar: {
    selectDate: "Select date",
    change: "Change",
    previousMonth: "Previous Month",
    nextMonth: "Next Month",
  },
  decade: {
    ler: "{{decade}}s",
    lar: "{{decade}}s",
  },
  favoriteGenres: {
    action: "Action",
    adventure: "Adventure",
    animation: "Animation",
    comedy: "Comedy",
    crime: "Crime",
    documentary: "Documentary",
    drama: "Drama",
    family: "Family",
    fantasy: "Fantasy",
    history: "History",
    horror: "Horror",
    music: "Music",
    mystery: "Mystery",
    romance: "Romance",
    scienceFiction: "Science Fiction",
    thriller: "Thriller",
    war: "War",
    western: "Western",
  },
} as const;

export type EnShared = typeof enShared;
