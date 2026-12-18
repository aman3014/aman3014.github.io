// Goodreads editions. The binding sets the cloth, lettering, width, height and foil motif.
const books = [
  {
    title: "“Surely You’re Joking, Mr. Feynman!”",
    author: "Richard P. Feynman",
    note: "A physicist picks locks, plays the bongos and keeps asking why.",
    slug: "36603020-surely-you-re-joking-mr-feynman",
    binding: [
      "#183f4c",
      "#f4cf89",
      63,
      282,
      "M4 5c6-5 20 8 16 14S0 10 4 5Zm0 14C0 14 14 0 20 5S10 24 4 19Zm7-7a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
    ],
  },
  {
    title: "L’Étranger",
    author: "Albert Camus",
    note: "A man goes on trial for murder. The court seems just as interested in how he grieved.",
    slug: "15688.L_tranger",
    ratio: 0.608,
    binding: [
      "#b96035",
      "#fff0c2",
      44,
      240,
      "M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
    ],
  },
  {
    title: "Sapiens",
    author: "Yuval Noah Harari",
    note: "How did strangers learn to cooperate on the scale of entire societies?",
    slug: "23692271-sapiens",
    binding: [
      "#263a51",
      "#f8d69d",
      68,
      287,
      "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 2c-7 6-7 14 0 20 7-6 7-14 0-20ZM2 12h20M4 6q8 4 16 0M4 18q8-4 16 0",
    ],
  },
  {
    title: "Algorithms to Live By",
    author: "Brian Christian & Tom Griffiths",
    note: "How many flats should you view before you make an offer?",
    slug: "25666050-algorithms-to-live-by",
    binding: [
      "#306363",
      "#ffe7bf",
      52,
      263,
      "M4 5h6v6H4ZM14 13h6v6h-6ZM10 8h7v5M7 11v5h7",
    ],
  },
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    note: "Gatsby wants to repeat the past. Nick gets a front-row seat.",
    slug: "4671.The_Great_Gatsby",
    binding: [
      "#213253",
      "#ffdf91",
      54,
      263,
      "M12 2v20M2 19l10-17 10 17H2ZM4 13l8 6 8-6M3 6l9 9 9-9",
    ],
  },
  {
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    note: "A young man stays beautiful while his portrait grows old.",
    slug: "5297.The_Picture_of_Dorian_Gray",
    binding: [
      "#344b3c",
      "#f5dba2",
      56,
      273,
      "M5 2H19V22H5ZM8 5h8v14H8ZM10 13l4-4",
    ],
    ratio: 0.646,
  },
  {
    title: "The Da Vinci Code",
    author: "Dan Brown",
    note: "A murder at the Louvre sets off a chase through art and cryptography.",
    slug: "968.The_Da_Vinci_Code",
    binding: [
      "#792b2b",
      "#ffe1b6",
      62,
      256,
      "M12 2 2 19h20ZM12 6v12M6 14h12M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
    ],
    ratio: 0.644,
  },
  {
    title: "The Hitchhiker’s Guide to the Galaxy",
    author: "Douglas Adams",
    note: "Earth is demolished to make way for a bypass. Luckily, Arthur has a towel.",
    slug: "386162.The_Hitchhiker_s_Guide_to_the_Galaxy",
    ratio: 0.669,
    binding: [
      "#31405c",
      "#cde8b1",
      64,
      278,
      "M6 11a6.5 6.5 0 1 1 11 6M7 16a6 6 0 0 0 9 1M5 12c-7 8 2 7 9 3s11-11 4-8M4 4h4M6 2v4m11 14h4m-2-2v4",
    ],
  },
];

const shelf = document.querySelector("#bookshelf");
const row = shelf.querySelector(".volumes");
const title = shelf.querySelector(".book-title");
const author = shelf.querySelector(".book-author");
const note = shelf.querySelector(".book-note");
const [previous, next] = shelf.querySelectorAll(".shelf-caption button");
let current = 0;

const groups = row.querySelectorAll(".book-group");
const booksPerGroup = Math.ceil(books.length / groups.length);
const volumes = books.map((book, index) => {
  const [cloth, ink, width, height, motif] = book.binding;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "volume";
  button.setAttribute("aria-label", book.title + " by " + book.author);
  button.style.cssText = `--cloth:${cloth};--ink:${ink};--width:${width};--height:${height}`;
  if (book.ratio) button.style.setProperty("--ratio", book.ratio);
  const id = book.slug.match(/^\d+/)[0];
  button.innerHTML = `
    <span class="spine" aria-hidden="true">
      <span></span>
      <svg viewBox="0 0 24 24"><path d="${motif}" /></svg>
    </span>
    <span class="jacket" aria-hidden="true">
      <span></span>
      <img loading="lazy" alt="">
    </span>`;
  button.querySelector(".jacket span").textContent = book.title;
  const image = button.querySelector("img");
  image.onload = () => image.classList.add("loaded");
  image.src = `books/${id}.webp`;
  button.querySelector(".spine span").textContent = book.title.replace(
    /[“”]/g,
    "",
  );
  button.onclick = () => select(index);
  groups[Math.floor(index / booksPerGroup)].append(button);
  return button;
});

function select(index, reveal = true) {
  current = (index + books.length) % books.length;
  const book = books[current];
  volumes.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === current));
    button.tabIndex = i === current ? 0 : -1;
  });
  title.textContent = book.title;
  title.href = "https://www.goodreads.com/book/show/" + book.slug;
  author.textContent = book.author;
  note.textContent = book.note;
  const selected = volumes[current];
  selected.querySelector("img").loading = "eager";
  if (reveal) selected.scrollIntoView({ block: "nearest" });
}

row.onkeydown = (event) => {
  const keys = {
    ArrowLeft: current - 1,
    ArrowRight: current + 1,
    Home: 0,
    End: books.length - 1,
  };
  if (!(event.key in keys)) return;
  event.preventDefault();
  select(keys[event.key]);
  volumes[current].focus({ preventScroll: true });
};
previous.onclick = () => select(current - 1);
next.onclick = () => select(current + 1);
select(
  books.findIndex((book) => book.title === "Sapiens"),
  false,
);
