// YOUR OWN SURVEY DATA GOES HERE.
// The survey section on the home page stays hidden until you set published: true
// and fill in real numbers from your own survey. Do not publish made-up numbers.
window.SURVEY = {
  published: false,
  total: 0,                      // number of people surveyed
  dates: "",                     // e.g. "20–27 November 2026"
  question: "",                  // e.g. "What is a deepfake?"
  options: [                     // counts out of total; mark the right answer with correct: true
    // { label: "AI-made fake media", count: 0, correct: true },
    // { label: "A video editing filter", count: 0 },
  ],
  takeaway: "",                  // one sentence under the bars
  facts: [                       // big numbers on the right
    // { n: 0, label: "had never heard of deepfakes." },
  ],
  source: "Our survey"
};
