// Public summaries of private projects. Keep account, media and review links out
// of both the homepage switcher and the longer notes on /codingprojects.
export const recentProjects = [
  {
    id: "hotel-reels",
    title: "Hotel Reels and posts",
    context: "Hotel marketing",
    description:
      "Hotel staff film short clips on a phone. My app cuts them into a vertical Reel and adds captions.",
    detail:
      "I built a chat tool so the team can plan posts in TryPost and ask for a shot list for a Reel. Staff upload clips, review the cut on their phone and choose when to post. If they add a voiceover, the editor times the subtitles to it.",
    question: "Can staff get a copy without posting it?",
    answer:
      "Yes. Staff can download the finished Reel as soon as they approve the edit. To schedule it in TryPost, they also need to confirm which accounts to use and when to post.",
    tech: "Python, FFmpeg, Whisper",
    icon: "M5 8a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3ZM5 12h22M13 5l-4 7m12-7-4 7m-3 4 6 3.5-6 3.5Z",
  },
  {
    id: "postcanoe",
    title: "PostCanoe",
    context: "Personal project in development",
    description:
      "I'm adapting the open-source TryPost scheduler into a shared calendar for Bluesky and Mastodon.",
    detail:
      "I want a small team to be able to plan a week of posts in one place. A draft for Friday can sit beside a photo due this afternoon and a video that went live on Monday.",
    question: "What am I adding to TryPost?",
    answer:
      "TryPost already handles the publishing queue. I'm working on how people sign up, connect profiles and track their monthly usage. In my version, editing a draft or retrying a post doesn't use another slot.",
    tech: "Laravel, Vue, PostgreSQL",
    icon: "M7 6h18a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Zm3-3v6m12-6v6M4 13h24M9 18h4m4 0h5M9 22h7",
  },
  {
    id: "trypost",
    title: "AI video scheduling",
    context: "Personal automation",
    description:
      "I connected my AI video agents to a self-hosted TryPost scheduler and added checks for duplicate clips.",
    detail:
      "Before a video enters the queue, my code checks the file and matches each destination to the right account. After scheduling, it reads the entries back and checks the clip, caption and time.",
    question: "What if the scheduler stops responding?",
    answer:
      "A timeout can mean the scheduler saved the post but lost the reply. My importer holds the clip for review. I can check the queue before I risk posting it twice.",
    tech: "Python, PHP, TryPost",
    icon: "M14 24H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v4m-15-2 7 4-7 4Zm20 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-7-4v4l3 2",
  },
  {
    id: "picture-books",
    title: "Picture book production",
    context: "Personal publishing",
    description:
      "One manuscript and 11 illustrations become a 24-page paperback PDF and a Kindle edition.",
    detail:
      "I built a Python tool that lays out each spread with the story on the left and the illustration on the right. It flags pages where the text needs a rewrite to fit at the usual type size.",
    question: "How do I catch a misplaced illustration?",
    answer:
      "My checks open the finished PDF and compare each embedded image with the source art for that page, pixel by pixel. I check the printed text against the manuscript, then rebuild the EPUB from the same source and compare it with the Kindle file.",
    tech: "Python, PDF, EPUB",
    icon: "M16 8Q10 4 3 6v20q7-2 13 2 6-4 13-2V6q-7-2-13 2v20M7 12l5 1m-5 4 5 1m8-5 5-1m-5 6 5-1",
  },
];
