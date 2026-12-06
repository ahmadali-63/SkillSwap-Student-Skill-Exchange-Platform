const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

/**
 * Default seed data for SkillSwap when db.json is initialized.
 */
function getInitialSeedData() {
  return {
    currentUser: {
      id: 'stu-ahmad-ali',
      name: 'Ahmad Ali',
      email: 'ahmad.ali@university.edu',
      role: 'Verified Student',
      semester: '5th Semester',
      degree: 'B.Tech Computer Science & Engineering',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'
    },
    students: [
      {
        id: 'stu-ahmad-ali',
        slug: 'ahmad ali',
        name: 'Ahmad Ali',
        email: 'ahmad.ali@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Your Profile',
        category: 'programming',
        availability: 'Flexible Slots',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
        degree: 'B.Tech Computer Science & Engineering',
        semester: '5th Semester',
        roll: 'CS-2022-048',
        rating: '4.90',
        swapsCount: 28,
        hoursTaught: '34h',
        location: 'North Campus, Room 302',
        since: 'Sept 2024',
        isCurrentUser: true,
        bio: "Hey there! I'm a 5th semester Computer Science student passionate about frontend engineering and accessible web standards. Currently building responsive web layouts with HTML5, CSS3, and Bootstrap 5.\n\nI love teaching fundamentals of web architecture, flexbox, CSS Grid, and DOM manipulation. In exchange, I'm eager to pair up with peers who can help me with Machine Learning algorithms in Python, UI wireframing in Figma, or C++ Data Structures!",
        teach: [
          { name: 'HTML5 & Bootstrap 5 Responsive Design', level: 'Advanced (95%)', percent: 95, desc: 'Semantic markup, responsive navigation, grid layout, cards, and accessibility.' },
          { name: 'JavaScript & DOM Interactivity', level: 'Proficient (85%)', percent: 85, desc: 'Event handling, modal triggers, dynamic form validation, and REST API integration.' },
          { name: 'Git & GitHub Collaboration', level: 'Intermediate (80%)', percent: 80, desc: 'Branching, merge conflict resolution, and GitHub Pages deployment.' }
        ],
        learn: [
          { icon: 'bi-cpu text-primary', title: 'Machine Learning in Python', desc: 'Need help understanding linear regression, decision trees, and scikit-learn models for our semester lab.' },
          { icon: 'bi-palette text-warning', title: 'Figma UI Wireframing', desc: 'Want to improve design thinking, color theory, and prototyping high-fidelity student dashboards.' },
          { icon: 'bi-calculator text-success', title: 'Discrete Math Proofs', desc: 'Looking for a peer to review recurrence relations and graph theory before midterms.' },
          { icon: 'bi-code-square text-info', title: 'C++ & Data Structures', desc: 'Interested in pairing up on recursive trees and graph algorithms.' }
        ],
        schedule: [
          { days: 'Monday - Wednesday', time: '5:00 PM – 8:00 PM' },
          { days: 'Thursday', time: '6:00 PM – 8:00 PM' },
          { days: 'Friday', time: 'Not Available (Lab Days)' },
          { days: 'Saturday', time: '10:00 AM – 2:00 PM' },
          { days: 'Sunday', time: 'By Appointment' }
        ],
        reviews: [
          { name: 'Neha Ahmed', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80', rating: 5, exchange: 'Python for Bootstrap 5 Grid', text: 'Ahmad is an incredible peer mentor! He explained the Bootstrap grid and custom CSS responsive breakpoints in just two sessions. In exchange, I helped him with SQL queries. Super patient and punctual.', date: 'Nov 04, 2026' },
          { name: 'Bilal Hassan', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80', rating: 5, exchange: 'Calculus III for Web Layout', text: "Helped me debug our team's web engineering lab project. Very clear explanations and great communication throughout our swap session.", date: 'Oct 28, 2026' }
        ]
      },
      {
        id: 'stu-hamza-tariq',
        slug: 'hamza tariq',
        name: 'Hamza Tariq',
        email: 'hamza.tariq@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Verified',
        category: 'programming',
        availability: 'Weekdays 5:00 - 8:00 PM',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
        degree: 'B.Tech Computer Science & Engineering',
        semester: '5th Semester',
        roll: 'CS-2022-014',
        rating: '4.95',
        swapsCount: 24,
        hoursTaught: '36h',
        location: 'Main Tech Block, Library Study 2',
        since: 'Aug 2024',
        bio: 'Passionate competitive programmer and DSA enthusiast. I have solved 350+ LeetCode problems and enjoy breaking down tricky recursive trees and dynamic programming into intuitive visual patterns. Looking to learn modern UI/UX design to make my applications look clean!',
        teach: [
          { name: 'C++ & Data Structures', level: 'Expert (95%)', percent: 95, desc: 'STL containers, pointers, memory allocation, and class hierarchies.' },
          { name: 'LeetCode DSA Prep', level: 'Advanced (92%)', percent: 92, desc: 'Graph traversals (BFS/DFS), shortest path algorithms, and LeetCode problem solving patterns.' }
        ],
        learn: [
          { icon: 'bi-palette text-primary', title: 'Figma UI Design', desc: 'Want to learn responsive layout grids, component states, and modern design systems.' },
          { icon: 'bi-code-slash text-success', title: 'Tailwind CSS', desc: 'Need assistance translating Figma mockups into sleek CSS utility code.' }
        ],
        schedule: [
          { days: 'Monday - Friday', time: '5:00 PM – 8:00 PM' },
          { days: 'Saturday', time: '2:00 PM – 6:00 PM' },
          { days: 'Sunday', time: 'Available on Discord' }
        ],
        reviews: [
          { name: 'Usama Malik', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80', rating: 5, exchange: 'C++ Graphs for Web Portfolio', text: "Hamza walked me through Dijkstra's and Topological Sort with crystal clear diagrams. Best peer tutor on campus!", date: 'Nov 02, 2026' }
        ]
      },
      {
        id: 'stu-neha-ahmed',
        slug: 'neha ahmed',
        name: 'Neha Ahmed',
        email: 'neha.ahmed@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Top Mentor',
        category: 'programming',
        availability: 'Sat-Sun 11:00 AM - 3:00 PM',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        degree: 'Computer Science & Data Analytics',
        semester: '5th Semester',
        roll: 'CS-2022-072',
        rating: '4.90',
        swapsCount: 18,
        hoursTaught: '26h',
        location: 'Science Block & Zoom',
        since: 'Oct 2024',
        bio: 'Assalam-o-Alaikum! I focus on backend databases, SQL query optimization, and Python data pipelines. Currently working on semester projects involving SQLite, MySQL, and pandas. Looking for peers who know frontend frameworks and UI design systems!',
        teach: [
          { name: 'Python Programming', level: 'Advanced (90%)', percent: 90, desc: 'Data structures, file handling, automation scripts, and API consumption.' },
          { name: 'SQL & Database Design', level: 'Proficient (88%)', percent: 88, desc: 'Normalization (1NF to BCNF), complex joins, subqueries, and indexing.' }
        ],
        learn: [
          { icon: 'bi-braces text-primary', title: 'React Components', desc: 'Want to learn hooks, state management, and props passing.' },
          { icon: 'bi-translate text-info', title: 'French A1 Basics', desc: 'Practicing pronunciation and basic dialogue for semester language elective.' }
        ],
        schedule: [
          { days: 'Tuesday & Thursday', time: '4:00 PM – 7:00 PM' },
          { days: 'Saturday - Sunday', time: '11:00 AM – 3:00 PM' }
        ],
        reviews: [
          { name: 'Ahmad Ali', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80', rating: 5, exchange: 'SQL Joins for Bootstrap Cards', text: 'Neha made database normalization finally make sense for my midterm exams. 10/10!', date: 'Nov 04, 2026' }
        ]
      },
      {
        id: 'stu-bilal-hassan',
        slug: 'bilal hassan',
        name: 'Bilal Hassan',
        email: 'bilal.hassan@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Math Club Head',
        category: 'academics',
        availability: 'Mon, Wed, Fri 4:00 PM',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
        degree: 'Mathematics & Stats',
        semester: '6th Semester',
        roll: 'MATH-2021-029',
        rating: '5.00',
        swapsCount: 31,
        hoursTaught: '42h',
        location: 'Campus Math Hall',
        since: 'Jan 2024',
        bio: "President of the Campus Math Circle. If you need help with multivariable calculus, linear algebra, Laplace transforms, or probability distributions, I've got your back. In exchange, I'm trying to learn Python so I can run Monte Carlo simulations!",
        teach: [
          { name: 'Calculus III & Differential Eq', level: 'Expert (98%)', percent: 98, desc: 'Multiple integrals, vector calculus, Greens & Stokes theorems, ODEs.' },
          { name: 'Probability & Statistics', level: 'Advanced (92%)', percent: 92, desc: 'Hypothesis testing, random variables, regression analysis, and Bayes Theorem.' }
        ],
        learn: [
          { icon: 'bi-filetype-py text-primary', title: 'Python for Data Science', desc: 'Looking to master numpy arrays, pandas DataFrames, and matplotlib charts.' },
          { icon: 'bi-bar-chart text-success', title: 'Pandas & Matplotlib', desc: 'Visualizing statistical models in Python notebooks.' }
        ],
        schedule: [
          { days: 'Monday, Wednesday, Friday', time: '4:00 PM – 7:00 PM' }
        ],
        reviews: [
          { name: 'Aimen Khan', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80', rating: 5, exchange: 'Calculus III for Web Portfolio', text: 'Bilal is the reason I got an A in Calculus! Super clear explanations.', date: 'Oct 28, 2026' }
        ]
      },
      {
        id: 'stu-moatter-fatima',
        slug: 'moatter fatima',
        name: 'Moatter Fatima',
        email: 'moatter.fatima@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Design Lead',
        category: 'design',
        availability: 'Tue & Thu 6:00 - 8:00 PM',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
        degree: 'Design Media & Arts',
        semester: '4th Semester',
        roll: 'DES-2023-018',
        rating: '4.88',
        swapsCount: 19,
        hoursTaught: '28h',
        location: 'Design Studio A & Google Meet',
        since: 'Feb 2024',
        bio: 'UI/UX enthusiast and digital illustrator. I spend my days designing wireframes in Figma and vector graphics in Adobe Illustrator. Eager to swap design lessons for HTML5, CSS3, and Bootstrap web basics!',
        teach: [
          { name: 'Figma UI Prototyping', level: 'Advanced (94%)', percent: 94, desc: 'Auto-layout, responsive constraints, variants, and interactive prototyping.' },
          { name: 'Adobe Illustrator Logos', level: 'Proficient (88%)', percent: 88, desc: 'Pen tool mastery, typography pairings, and brand asset export.' }
        ],
        learn: [
          { icon: 'bi-code-slash text-primary', title: 'HTML5 & CSS3 Flexbox', desc: 'Want to convert Figma designs directly into live web pages.' },
          { icon: 'bi-grid text-success', title: 'Bootstrap 5 Grid', desc: 'Need guidance on Bootstrap utilities and responsive grid containers.' }
        ],
        schedule: [
          { days: 'Tuesday & Thursday', time: '6:00 PM – 8:00 PM' }
        ],
        reviews: [
          { name: 'Saad Siddiqui', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80', rating: 5, exchange: 'Figma for JavaScript', text: 'Moatter taught me how to use Figma like a pro. Her tips on spacing and hierarchy elevated my project!', date: 'Nov 01, 2026' }
        ]
      },
      {
        id: 'stu-zain-ul-abidin',
        slug: 'zain ul abidin',
        name: 'Zain Ul Abidin',
        email: 'zain.abidin@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Language Mentor',
        category: 'languages',
        availability: 'Flexible Evenings',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
        degree: 'International Relations & Linguistics',
        semester: '5th Semester',
        roll: 'IR-2022-055',
        rating: '4.95',
        swapsCount: 27,
        hoursTaught: '32h',
        location: 'Humanities Lounge & Library',
        since: 'May 2024',
        bio: 'Passionate about language learning, public speaking, and IELTS exam prep. I enjoy helping students master academic English dialogue and German A1 fundamentals. Seeking a buddy who can teach me web programming basics or Excel data automation!',
        teach: [
          { name: 'Academic English & IELTS', level: 'Advanced (98%)', percent: 98, desc: 'Academic writing, listening comprehension, accent clarity, and interview dialogue.' },
          { name: 'German A1 Language Basics', level: 'Proficient (88%)', percent: 88, desc: 'Elementary grammar, vocabulary, pronunciation, and elective test prep.' }
        ],
        learn: [
          { icon: 'bi-laptop text-primary', title: 'Web Development Basics', desc: 'Want to build clean web pages for our campus international society.' },
          { icon: 'bi-file-earmark-spreadsheet text-success', title: 'Excel Data Cleaning', desc: 'Automating spreadsheets for academic surveys.' }
        ],
        schedule: [
          { days: 'Weekdays', time: 'Flexible Afternoons & Evenings' }
        ],
        reviews: [
          { name: 'Mahnoor Raza', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80', rating: 5, exchange: 'English for Content Writing', text: 'Zain makes language practice genuinely fun and conversational. Highly recommend!', date: 'Oct 19, 2026' }
        ]
      },
      {
        id: 'stu-daniyal-khan',
        slug: 'daniyal khan',
        name: 'Daniyal Khan',
        email: 'daniyal.khan@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Video Creator',
        category: 'multimedia',
        availability: 'Weekends 1:00 - 5:00 PM',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
        degree: 'Film & Media Studies',
        semester: '4th Semester',
        roll: 'FM-2023-033',
        rating: '4.85',
        swapsCount: 14,
        hoursTaught: '21h',
        location: 'Media Lab 2',
        since: 'Aug 2024',
        bio: 'Video editor, colorist, and content creator. I edit student film projects in Premiere Pro and DaVinci Resolve. Looking to learn JavaScript DOM manipulation to build interactive portfolios!',
        teach: [
          { name: 'Premiere Pro & DaVinci', level: 'Advanced (92%)', percent: 92, desc: 'Cut pacing, transitions, color grading, and clean audio mixing.' },
          { name: 'Color Grading & Audio', level: 'Proficient (86%)', percent: 86, desc: 'LUT tuning and noise cleanup for campus documentaries.' }
        ],
        learn: [
          { icon: 'bi-filetype-js text-warning', title: 'JavaScript DOM', desc: 'Need to make interactive video gallery controls on web pages.' },
          { icon: 'bi-git text-danger', title: 'Git & GitHub Workflow', desc: 'Managing personal portfolio code repositories.' }
        ],
        schedule: [
          { days: 'Saturdays & Sundays', time: '1:00 PM – 5:00 PM' }
        ],
        reviews: [
          { name: 'Aelaf Ashraf', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80', rating: 5, exchange: 'Video Editing for Logic Gates', text: "Daniyal helped me edit my club's symposium video. Excellent instruction!", date: 'Oct 12, 2026' }
        ]
      },
      {
        id: 'stu-aelaf-ashraf',
        slug: 'aelaf ashraf',
        name: 'Aelaf Ashraf',
        email: 'aelaf.ashraf@university.edu',
        password: 'Student@2026',
        role: 'Verified Student',
        badge: 'Top Scorer',
        category: 'academics',
        availability: 'Mon & Fri 5:00 - 7:00 PM',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
        degree: 'Electrical & Electronics Engineering',
        semester: '5th Semester',
        roll: 'EEE-2022-019',
        rating: '4.92',
        swapsCount: 22,
        hoursTaught: '30h',
        location: 'Hardware Lab 1',
        since: 'Mar 2024',
        bio: 'Hardware enthusiast with a love for digital circuit design, Karnaugh maps, flip-flops, and FPGA architecture. Looking for peers who can guide me through embedded C programming and microcontroller projects!',
        teach: [
          { name: 'Digital Logic Design', level: 'Advanced (94%)', percent: 94, desc: 'Combinational and sequential circuits, state machines, and K-map optimization.' },
          { name: 'Signals & Systems', level: 'Proficient (89%)', percent: 89, desc: 'Fourier transforms, Laplace analysis, and filter responses.' }
        ],
        learn: [
          { icon: 'bi-cpu text-primary', title: 'C Programming for MCUs', desc: 'Want to write clean firmware for sensors and serial communication.' },
          { icon: 'bi-motherboard text-success', title: 'Arduino Prototyping', desc: 'Hardware-software interfacing for robotics lab.' }
        ],
        schedule: [
          { days: 'Monday & Friday', time: '5:00 PM – 7:00 PM' }
        ],
        reviews: [
          { name: 'Hamza Tariq', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=80', rating: 5, exchange: 'Digital Circuits for C++ Pointers', text: 'Aelaf explained state machine reduction so well. Got 100% on that lab assignment!', date: 'Nov 03, 2026' }
        ]
      }
    ],
    incomingRequests: [
      {
        id: 'req-1',
        fromName: 'Neha Ahmed',
        fromAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
        fromDept: 'Computer Science • 5th Sem',
        teachSkill: 'SQL & Database Normalization',
        learnSkill: 'Bootstrap 5 Responsive Grid',
        message: 'Hey Ahmad! I saw your web dev skills. Could we do a 1-hour swap this Thursday? I need help making my portfolio responsive, and I can teach you relational database design and SQL joins!',
        venue: 'Online (Google Meet)',
        timeSlot: 'Thu, 6:00 PM (1 Hour)',
        status: 'Pending Review'
      },
      {
        id: 'req-2',
        fromName: 'Moatter Fatima',
        fromAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80',
        fromDept: 'Design Media • 4th Sem',
        teachSkill: 'Figma UI Prototyping',
        learnSkill: 'HTML Semantic Elements',
        message: 'Assalam-o-Alaikum Ahmad! Looking to get started with basic web pages for our department design portfolio. Happy to share UI wireframing and auto-layout in Figma with you!',
        venue: 'Campus Central Library',
        timeSlot: 'Sat, 11:00 AM (1.5 Hours)',
        status: 'Pending Review'
      }
    ],
    outgoingProposals: [
      {
        id: 'out-1',
        targetStudent: 'Aelaf Ashraf (Electrical Engineering)',
        targetAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
        myOffer: 'JavaScript Basics',
        learningSkill: 'Digital Logic Design & Verilog',
        message: "Hey Aelaf, saw you want help with JS. Let's swap ahead of next Tuesday's lab quiz!",
        date: 'Sent yesterday',
        venue: 'Hardware Lab 1',
        status: 'Awaiting Peer Response'
      },
      {
        id: 'out-2',
        targetStudent: 'Hamza Tariq (Computer Science)',
        targetAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
        myOffer: 'Bootstrap 5 Components',
        learningSkill: 'C++ Trees & Graphs',
        message: 'Swap scheduled for tomorrow at 5:00 PM.',
        date: '2 days ago',
        venue: 'Campus Central Library, Study Room 4',
        status: 'Accepted'
      }
    ],
    scheduledSessions: [
      {
        id: 'ses-1',
        badgeText: 'Tomorrow',
        badgeType: 'primary',
        title: 'C++ Graph Algorithms 🔄 Bootstrap 5 Navigation',
        partner: 'Hamza Tariq',
        duration: '1.5 Hours',
        time: '5:00 PM – 6:30 PM',
        location: 'Campus Central Library, Study Room 4',
        isOnline: false
      },
      {
        id: 'ses-2',
        badgeText: 'Friday, Nov 14',
        badgeType: 'success',
        title: 'Database SQL Normalization 🔄 Git Merge Conflict Lab',
        partner: 'Neha Ahmed',
        duration: '1 Hour',
        time: '4:00 PM – 5:00 PM',
        location: 'Google Meet Room',
        isOnline: true
      }
    ],
    userSkills: [
      {
        id: 'skl-1',
        name: 'HTML5 & Bootstrap 5',
        type: 'Teaching',
        category: 'programming',
        level: 'Proficient',
        description: 'Responsive navbar, grid systems, custom CSS variables, and flexbox design.',
        swapsCount: 14,
        icon: 'bi-code-slash',
        iconBg: 'bg-primary-subtle text-primary'
      },
      {
        id: 'skl-2',
        name: 'JavaScript Basics & DOM',
        type: 'Teaching',
        category: 'programming',
        level: 'Intermediate',
        description: 'Events, REST API fetching, query selectors, and dynamic UI manipulation.',
        swapsCount: 9,
        icon: 'bi-braces',
        iconBg: 'bg-warning-subtle text-warning'
      },
      {
        id: 'skl-3',
        name: 'Machine Learning Basics',
        type: 'Seeking',
        category: 'programming',
        level: 'Learning',
        description: 'Linear regression, classification models in Python with pandas and scikit-learn.',
        swapsCount: 0,
        icon: 'bi-cpu',
        iconBg: 'bg-success-subtle text-success'
      }
    ]
  };
}

/**
 * Ensures data directory and db.json exist, creating them with seed data if needed.
 */
function ensureDBExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = getInitialSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
  }
}

/**
 * Reads and parses the JSON database from disk.
 */
function readDB() {
  ensureDBExists();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Writes the updated database object back to disk cleanly.
 */
function writeDB(data) {
  ensureDBExists();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = {
  readDB,
  writeDB,
  getInitialSeedData
};
