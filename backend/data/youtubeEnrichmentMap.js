/**
 * Verified YouTube playlists & full-course video tutorials mapped by
 * "domainSlug:subjectSlug" so every matching subject's chapters receive
 * real, verified YouTube learning resources without duplicating links
 * or inventing unverified video IDs.
 */
export const YOUTUBE_SUBJECT_ENRICHMENT = {
  'core-computer-science:dsa': [
    {
      title: 'Algorithms Complete Playlist (Abdul Bari)',
      provider: 'Abdul Bari',
      url: 'https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O',
      resourceType: 'youtube_playlist',
      description: 'In-depth lectures covering asymptotic analysis, divide-and-conquer, greedy, dynamic programming, and graph algorithms.',
      difficulty: 'intermediate',
    },
    {
      title: 'Java + DSA + Interview Preparation Course',
      provider: 'Kunal Kushwaha',
      url: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ',
      resourceType: 'youtube_playlist',
      description: 'Complete DSA playlist covering arrays, searching, sorting, recursion, trees, graphs, and interview problem solving.',
      difficulty: 'beginner',
    },
  ],
  'core-computer-science:dbms': [
    {
      title: 'DBMS Complete Playlist (Database Management Systems)',
      provider: 'Gate Smashers',
      url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y',
      resourceType: 'youtube_playlist',
      description: 'Structured DBMS lectures covering ER modeling, relational algebra, normalization (1NF–BCNF), SQL, transactions, and indexing.',
      difficulty: 'beginner',
    },
  ],
  'core-computer-science:operating-systems': [
    {
      title: 'Operating Systems Complete Lecture Series',
      provider: 'Neso Academy',
      url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O',
      resourceType: 'youtube_playlist',
      description: 'Comprehensive OS playlist covering processes, CPU scheduling, synchronization, deadlocks, paging, and virtual memory.',
      difficulty: 'intermediate',
    },
  ],
  'core-computer-science:computer-networks': [
    {
      title: 'Computer Networks Complete Course',
      provider: 'Neso Academy',
      url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRgMCUAG0XRw78UA8qnv6jEx',
      resourceType: 'youtube_playlist',
      description: 'Detailed networking series covering OSI/TCP-IP models, subnetting, routing, TCP/UDP, and application protocols.',
      difficulty: 'intermediate',
    },
  ],
  'core-computer-science:software-engineering': [
    {
      title: 'Software Engineering Complete Playlist',
      provider: 'Gate Smashers',
      url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiEed7SKZBnC6ypFDWYLRvB2',
      resourceType: 'youtube_playlist',
      description: 'SDLC, Agile/Scrum, SRS, software design, testing, and estimation models explained clearly.',
      difficulty: 'beginner',
    },
  ],
  'core-computer-science:theory-of-computation': [
    {
      title: 'Theory of Computation & Automata Playlist',
      provider: 'Neso Academy',
      url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRgp46KUv4ZY69yXmpwKOIev',
      resourceType: 'youtube_playlist',
      description: 'Graphical automata explanations for DFA, NFA, regular expressions, CFG, PDA, and Turing machines.',
      difficulty: 'intermediate',
    },
  ],
  'core-computer-science:compiler-design': [
    {
      title: 'Compiler Design Complete Playlist',
      provider: 'Gate Smashers',
      url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiEKtKSIHYusizkESC42diyc',
      resourceType: 'youtube_playlist',
      description: 'Lexical analysis, FIRST/FOLLOW, LL/LR parsing, SDT, intermediate code, and optimization.',
      difficulty: 'intermediate',
    },
  ],
  'core-computer-science:coa': [
    {
      title: 'Computer Organization & Architecture Playlist',
      provider: 'Neso Academy',
      url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRgLLlzdgiTUKULKJPYc0A4q',
      resourceType: 'youtube_playlist',
      description: 'Digital logic, ISA, addressing modes, pipelining, and cache memory organization.',
      difficulty: 'intermediate',
    },
  ],
  'programming-languages:python': [
    {
      title: 'Python Programming Beginner Tutorials',
      provider: 'Corey Schafer',
      url: 'https://www.youtube.com/playlist?list=PL-osiE80TeTskrapNbzXhwoFUiLCjGgY7',
      resourceType: 'youtube_playlist',
      description: 'Step-by-step Python playlist covering setup, data types, functions, file handling, and modules.',
      difficulty: 'beginner',
    },
    {
      title: 'Python OOP Tutorials — Working with Classes',
      provider: 'Corey Schafer',
      url: 'https://www.youtube.com/playlist?list=PL-osiE80TeTsqnKQZSWdLPTEIO5Q1CO_S',
      resourceType: 'youtube_playlist',
      description: 'Focused playlist on classes, inheritance, dunder methods, and decorators in Python.',
      difficulty: 'intermediate',
    },
    {
      title: 'Intermediate Python Programming Course',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=HGOBQSOzWq8',
      resourceType: 'youtube_video',
      description: 'Deep dive into generators, decorators, collections, exceptions, and multithreading.',
      difficulty: 'intermediate',
    },
  ],
  'programming-languages:c': [
    {
      title: 'C Programming Tutorial for Beginners',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=KJgsSFOSQv0',
      resourceType: 'youtube_video',
      description: 'Complete C course covering variables, loops, functions, arrays, pointers, and structs.',
      difficulty: 'beginner',
    },
  ],
  'programming-languages:cpp': [
    {
      title: 'C++ Tutorial for Beginners — Full Course',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=vLnPwxZdW4Y',
      resourceType: 'youtube_video',
      description: 'Complete C++ fundamentals, pointers, classes, inheritance, and polymorphism.',
      difficulty: 'beginner',
    },
  ],
  'programming-languages:java': [
    {
      title: 'Java + DSA + Interview Preparation Course',
      provider: 'Kunal Kushwaha',
      url: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ',
      resourceType: 'youtube_playlist',
      description: 'Comprehensive Java fundamentals, OOP, collections, recursion, and interview preparation.',
      difficulty: 'beginner',
    },
  ],
  'programming-languages:typescript': [
    {
      title: 'Programming in TypeScript — Full Course',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=ahCwqrYpIuM',
      resourceType: 'youtube_video',
      description: 'Complete TypeScript course covering types, interfaces, generics, and type narrowing.',
      difficulty: 'intermediate',
    },
  ],
  'programming-languages:go': [
    {
      title: 'Go Programming — Golang Course with Projects',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=unJsDvBRvro',
      resourceType: 'youtube_video',
      description: 'Complete Go course covering syntax, structs, interfaces, error handling, and concurrency.',
      difficulty: 'intermediate',
    },
  ],
  'web-development:react': [
    {
      title: 'React Complete Tutorial Playlist',
      provider: 'Codevolution',
      url: 'https://www.youtube.com/playlist?list=PLC3y8-rFHvwheGHvXRCO1B7xO08B01aJ6',
      resourceType: 'youtube_playlist',
      description: 'Structured chapter-by-chapter React playlist covering JSX, components, hooks, and routing.',
      difficulty: 'beginner',
    },
    {
      title: 'React Course — Beginner’s Tutorial for React',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
      resourceType: 'youtube_video',
      description: 'Hands-on React course covering state, props, effects, and real-world projects.',
      difficulty: 'beginner',
    },
  ],
  'web-development:html': [
    {
      title: 'Full Stack Web Development (HTML, CSS, JS, Node, MongoDB)',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=ScxsI-q85kQ',
      resourceType: 'youtube_video',
      description: 'Beginner-friendly web fundamentals covering HTML structure, semantics, and forms.',
      difficulty: 'beginner',
    },
  ],
  'web-development:css': [
    {
      title: 'Full Stack Web Development (HTML, CSS, JS, Node, MongoDB)',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=ScxsI-q85kQ',
      resourceType: 'youtube_video',
      description: 'Covers CSS styling, box model, Flexbox, Grid, and responsive layouts.',
      difficulty: 'beginner',
    },
  ],
  'web-development:nodejs': [
    {
      title: 'Node.js and Express.js — Full Course',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
      resourceType: 'youtube_video',
      description: 'In-depth Node.js runtime, modules, streams, HTTP servers, and Express REST APIs.',
      difficulty: 'intermediate',
    },
    {
      title: 'Node.js Full Course for Beginners',
      provider: 'Dave Gray / freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=fBNz5xF-Kx4',
      resourceType: 'youtube_video',
      description: 'Complete Node.js, Express, JWT authentication, and MongoDB integration.',
      difficulty: 'intermediate',
    },
  ],
  'web-development:express': [
    {
      title: 'Node.js and Express.js — Full Course',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
      resourceType: 'youtube_video',
      description: 'Building REST APIs, middleware, routing, and error handling with Express.js.',
      difficulty: 'intermediate',
    },
  ],
  'web-development:full-stack-development': [
    {
      title: 'Full Stack Web Development for Beginners',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=ScxsI-q85kQ',
      resourceType: 'youtube_video',
      description: 'End-to-end HTML, CSS, JavaScript, Node.js, Express, and MongoDB integration.',
      difficulty: 'beginner',
    },
  ],
  'ai-and-machine-learning:ml-algorithms': [
    {
      title: 'Machine Learning Complete Playlist',
      provider: 'StatQuest with Josh Starmer',
      url: 'https://www.youtube.com/playlist?list=PLSQl0a2vh4HC5feHa6Rc5c0wbRTx56nF7',
      resourceType: 'youtube_playlist',
      description: 'Visual explanations of regression, decision trees, random forests, SVM, clustering, and cross-validation.',
      difficulty: 'beginner',
    },
  ],
  'ai-and-machine-learning:statistics': [
    {
      title: 'Machine Learning & Statistics Playlist',
      provider: 'StatQuest with Josh Starmer',
      url: 'https://www.youtube.com/playlist?list=PLSQl0a2vh4HC5feHa6Rc5c0wbRTx56nF7',
      resourceType: 'youtube_playlist',
      description: 'Clear intuition for distributions, p-values, hypothesis testing, variance, and linear regression.',
      difficulty: 'beginner',
    },
  ],
  'ai-and-machine-learning:deep-learning': [
    {
      title: 'Neural Networks & Deep Learning Playlist',
      provider: '3Blue1Brown',
      url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi',
      resourceType: 'youtube_playlist',
      description: 'Visual and mathematical intuition for neural networks, gradient descent, backpropagation, and attention.',
      difficulty: 'intermediate',
    },
    {
      title: 'Neural Networks / Deep Learning Series',
      provider: 'StatQuest with Josh Starmer',
      url: 'https://www.youtube.com/playlist?list=PLSQl0a2vh4HBtpriodjq61U4t7YwK3kXq',
      resourceType: 'youtube_playlist',
      description: 'Step-by-step deep learning concepts including activation functions, backpropagation, and RNNs/CNNs.',
      difficulty: 'intermediate',
    },
  ],
  'ai-and-machine-learning:math-for-ml': [
    {
      title: 'Neural Networks & Gradient Calculus Playlist',
      provider: '3Blue1Brown',
      url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi',
      resourceType: 'youtube_playlist',
      description: 'Visual calculus, gradients, and chain rule mathematics powering machine learning.',
      difficulty: 'intermediate',
    },
  ],
  'cloud-and-devops:docker': [
    {
      title: 'Docker and Kubernetes Full Course',
      provider: 'freeCodeCamp.org (TechWorld with Nana)',
      url: 'https://www.youtube.com/watch?v=kTp5xUtcalw',
      resourceType: 'youtube_video',
      description: 'Hands-on walkthrough of Docker images, containers, volumes, networking, and orchestration.',
      difficulty: 'beginner',
    },
  ],
  'cloud-and-devops:kubernetes': [
    {
      title: 'Docker and Kubernetes Full Course',
      provider: 'freeCodeCamp.org (TechWorld with Nana)',
      url: 'https://www.youtube.com/watch?v=kTp5xUtcalw',
      resourceType: 'youtube_video',
      description: 'Kubernetes architecture, pods, deployments, services, and production cluster workflows.',
      difficulty: 'intermediate',
    },
  ],
  'cloud-and-devops:google-cloud': [
    {
      title: 'Google Cloud Associate Cloud Engineer Course',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=OlAmyf8_4O4',
      resourceType: 'youtube_video',
      description: 'Comprehensive GCP training covering IAM, Compute Engine, Cloud Storage, GKE, and VPC.',
      difficulty: 'intermediate',
    },
  ],
  'app-development-and-aptitude:android': [
    {
      title: 'Android Development Course — Native Apps with Kotlin',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=FwUX_vTNigA',
      resourceType: 'youtube_video',
      description: 'Hands-on Android course covering Kotlin, Jetpack, Room, MVVM, and Navigation.',
      difficulty: 'beginner',
    },
  ],
  'app-development-and-aptitude:flutter': [
    {
      title: 'Flutter Course for Beginners — Cross-Platform App Dev',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=VPvVD8t02U8',
      resourceType: 'youtube_video',
      description: 'Complete Dart and Flutter course covering widgets, state management, routing, and API integration.',
      difficulty: 'beginner',
    },
  ],
  'app-development-and-aptitude:react-native': [
    {
      title: 'React Native Full Course for Beginners',
      provider: 'freeCodeCamp.org',
      url: 'https://www.youtube.com/watch?v=fZgWBkWwUSg',
      resourceType: 'youtube_video',
      description: 'Cross-platform mobile development with React Native, navigation, styling, and API integration.',
      difficulty: 'beginner',
    },
  ],
};
