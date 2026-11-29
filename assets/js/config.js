/* ==========================================================
   Central site settings file
   Change the name, menu, links, typed phrases, etc. only here;
   it applies to all pages automatically.
   ========================================================== */
window.SITE = {
  // Full name (used in the footer, for accessibility, and as the text at top-left)
  brand: "Amir Deghatipour",

  // CV file in assets/docs/; the CV button downloads it
  cv: "assets/docs/Amir_Deghatipour_CV.pdf",

  // Top menu (right side, next to CV): each item opens its own page
  nav: [
    { label: "Home",           href: "index.html" },
    { label: "About",          href: "about.html" },
    { label: "Research & Projects",       href: "projects.html" },
    { label: "Publications",   href: "publications.html" },
    { label: "Skills & Qualifications", href: "skills.html" },
    { label: "Contact",        href: "contact.html" }
  ],

  // Social links (shown only on the Contact page and the Contact panel on Home)
  // The icon value must be one of: scholar | orcid | github | linkedin | email
  links: [
    { label: "Google Scholar", icon: "scholar",  href: "https://scholar.google.com/citations?user=95kZY64AAAAJ&hl=en" },
    { label: "GitHub",         icon: "github",   href: "https://github.com/AmirDeghatipour" },
    { label: "LinkedIn",       icon: "linkedin", href: "https://www.linkedin.com/in/amirdeghatipour/" },
    { label: "ORCID",          icon: "orcid",    href: "https://orcid.org/0000-0002-1430-8669" },
    { label: "Email",          icon: "email",    href: "mailto:a.deghatipour@gmail.com" }
  ],

  // Typing effect on Home (the "I'm a ..." text written in index.html)
  typing: {
    phrases: [
      "Medical AI Researcher",
      "Life-long Learner",
      "Passionate Cyclist",
      "Curious Problem Solver",
      "Nature & Photography Lover"
    ],
    typeSpeed: 75,     // typing speed (ms per letter; lower = faster)
    deleteSpeed: 40,   // deleting speed
    pause: 1500,       // pause after a phrase is complete
    gap: 350           // short pause before the next phrase
  },

  // Skills shown on the "Skills & Qualifications" page.
  // To add a skill: add a line like { name: "Pandas", icon: "pandas.svg" } to a group.
  //   - icon: file name inside assets/img/icons/ (SVG or PNG). Leave it out to show an initials badge.
  // To add a new group (a new heading): copy a whole { title: "...", items: [...] } block.
  skills: [
    {
      title: "Programming Languages",
      items: [
        { name: "Python", icon: "python.svg" },
        { name: "R",      icon: "r.svg" }
      ]
    },
    {
      title: "Frameworks & Libraries",
      items: [
        { name: "PyTorch",      icon: "pytorch.svg" },
        { name: "NumPy",        icon: "numpy.svg" },
        { name: "Pandas",       icon: "pandas.svg" },
        { name: "Scikit-learn", icon: "scikit-learn.svg" },
        { name: "Matplotlib",   icon: "matplotlib.svg" }
      ]
    },
    {
      title: "Tools & Platforms",
      items: [
        { name: "VS Code", icon: "vscode.svg" },
        { name: "Git",     icon: "git.svg" },
        { name: "GitHub",  icon: "github.svg" }
      ]
    },
    {
      title: "Languages",
      items: [
        { name: "Persian", level: "Native" },
        { name: "English", level: "Upper-Intermediate (IELTS Academic: 6.5)" }
      ]
    }
  ],
  footer: "All rights reserved."
};
