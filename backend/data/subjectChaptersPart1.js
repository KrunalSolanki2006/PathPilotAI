export const SUBJECT_CHAPTERS_PART_1 = {
  'computer-networks': [
    {
      title: 'Network Layers, TCP/UDP & Transport Protocols',
      slug: 'network-layers-tcp-udp',
      description: 'How data packets travel from applications through TCP/UDP sockets to IP networks.',
      topics: [
        {
          title: 'TCP Three-Way Handshake & Flow Control',
          slug: 'tcp-three-way-handshake',
          description: 'Understand reliable connection establishment, sequence numbers, and congestion control.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Transmission Control Protocol (TCP) provides reliable, ordered, and error-checked delivery of a byte stream between applications. Before data is exchanged, TCP establishes a full-duplex connection using a three-way handshake: SYN (client proposes initial sequence number), SYN-ACK (server acknowledges and sends its own sequence number), and ACK (client confirms). Flow control uses a sliding receive window (rwnd) so a fast sender never overwhelms a slow receiver, while congestion control (cwnd) adapts sending rate to network capacity.',
          codeExample:
            'Client -> Server: SYN (seq = x)\nServer -> Client: SYN-ACK (seq = y, ack = x + 1)\nClient -> Server: ACK (ack = y + 1)',
          diagram: {
            type: 'flow',
            title: 'TCP 3-Way Handshake Sequence',
            nodes: [
              { label: 'Client: SYN', sublabel: 'seq = x' },
              { label: 'Server: SYN-ACK', sublabel: 'seq = y, ack = x+1', highlight: true },
              { label: 'Client: ACK', sublabel: 'ack = y+1' },
              { label: 'Established', sublabel: 'Full-duplex stream' },
            ],
          },
          learningObjectives: [
            'Trace SYN, SYN-ACK, and ACK packet exchange',
            'Contrast TCP reliability with UDP low-latency datagrams',
          ],
          importantConcepts: ['Sliding Window (rwnd)', 'Congestion Window (cwnd)', 'TIME_WAIT state'],
          prerequisites: ['IP addressing basics'],
          skills: ['Computer Networks', 'TCP/IP'],
          resources: [
            { title: 'MDN: An overview of HTTP & TCP', provider: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  oop: [
    {
      title: 'Four Pillars of OOP & SOLID Principles',
      slug: 'oop-pillars-solid',
      description: 'Encapsulation, abstraction, inheritance, polymorphism, and clean class design.',
      topics: [
        {
          title: 'Polymorphism, Interfaces & Composition over Inheritance',
          slug: 'polymorphism-composition',
          description: 'Design extensible software modules using runtime polymorphism and interface contracts.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Object-Oriented Programming models software around objects that bundle state and behavior. Encapsulation hides internal state behind controlled methods. Polymorphism allows different classes to respond to the same interface or method call in their own way (dynamic dispatch). Modern software engineering favors composition over deep inheritance hierarchies because composition lets you swap behaviors at runtime without tight coupling.',
          codeExample:
            'class PaymentProcessor {\n  pay(amount) { throw new Error("Implement pay()"); }\n}\nclass UpiPayment extends PaymentProcessor {\n  pay(amount) { return `Paid ₹${amount} via UPI`; }\n}',
          diagram: {
            type: 'tree',
            title: 'Core Pillars of Object-Oriented Design',
            nodes: [
              { label: 'OOP Design', sublabel: 'Modular objects', highlight: true },
              { label: 'Encapsulation', sublabel: 'Private state + public API' },
              { label: 'Abstraction', sublabel: 'Hide complexity' },
              { label: 'Inheritance', sublabel: 'Shared base behavior' },
              { label: 'Polymorphism', sublabel: 'Uniform interface, custom behavior' },
            ],
          },
          learningObjectives: [
            'Differentiate compile-time overloading from runtime overriding',
            'Apply Single Responsibility and Dependency Inversion principles',
          ],
          importantConcepts: ['Dynamic Dispatch', 'Abstract Class vs Interface', 'SOLID'],
          prerequisites: ['Functions and basic classes'],
          skills: ['OOP', 'Software Engineering'],
          resources: [
            { title: 'Refactoring Guru: Design Patterns & OOP', provider: 'Refactoring Guru', url: 'https://refactoring.guru/design-patterns', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'software-engineering': [
    {
      title: 'SDLC, Agile Workflows & Architecture',
      slug: 'sdlc-agile-architecture',
      description: 'Software lifecycle models, requirements, version control workflows, and testing pyramids.',
      topics: [
        {
          title: 'SDLC Phases, Agile Sprints & Testing Pyramid',
          slug: 'sdlc-agile-testing-pyramid',
          description: 'Deliver reliable software iteratively from requirements gathering to production monitoring.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'The Software Development Life Cycle (SDLC) structures how teams plan, design, build, test, deploy, and maintain software. Agile methodology breaks delivery into short 1–2 week sprints with continuous feedback. To keep releases fast without regressions, teams follow the Testing Pyramid: a broad base of fast unit tests, a middle layer of API/integration tests, and a focused set of end-to-end UI tests.',
          diagram: {
            type: 'cycle',
            title: 'Iterative SDLC Loop',
            nodes: [
              { label: 'Plan & Spec', sublabel: 'Requirements' },
              { label: 'Design', sublabel: 'Architecture & DB' },
              { label: 'Implement', sublabel: 'Code & Reviews', highlight: true },
              { label: 'Test & Deploy', sublabel: 'CI/CD & Monitor' },
            ],
          },
          learningObjectives: [
            'Compare Waterfall vs Agile Scrum/Kanban workflows',
            'Structure unit, integration, and E2E tests effectively',
          ],
          importantConcepts: ['Testing Pyramid', 'Code Review', 'Technical Debt'],
          prerequisites: ['Basic programming experience'],
          skills: ['Software Engineering', 'Git & GitHub'],
          resources: [
            { title: 'Martin Fowler: The Practical Test Pyramid', provider: 'martinfowler.com', url: 'https://martinfowler.com/articles/practical-test-pyramid.html', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'theory-of-computation': [
    {
      title: 'Finite Automata, Grammars & Computability',
      slug: 'finite-automata-computability',
      description: 'DFA, NFA, regular expressions, context-free grammars, and Turing machines.',
      topics: [
        {
          title: 'DFA vs NFA & Regular Languages',
          slug: 'dfa-nfa-regular-languages',
          description: 'Model pattern recognition using deterministic and nondeterministic finite state machines.',
          difficulty: 'advanced',
          estimatedMinutes: 35,
          lessonContent:
            'A Deterministic Finite Automaton (DFA) has exactly one transition from every state for each input symbol, whereas a Nondeterministic Finite Automaton (NFA) allows multiple transitions or epsilon (empty) moves. Despite seeming more powerful, every NFA can be converted into an equivalent DFA using subset construction—meaning both recognize the exact same class of Regular Languages.',
          diagram: {
            type: 'flow',
            title: 'Chomsky Hierarchy of Formal Languages',
            nodes: [
              { label: 'Regular (DFA/NFA)', sublabel: 'Type 3 — Regex' },
              { label: 'Context-Free (PDA)', sublabel: 'Type 2 — Parsers', highlight: true },
              { label: 'Context-Sensitive', sublabel: 'Type 1 — LBA' },
              { label: 'Recursively Enumerable', sublabel: 'Type 0 — Turing Machine' },
            ],
          },
          learningObjectives: [
            'Construct a DFA for binary divisibility or pattern rules',
            'Explain why DFA and NFA have equivalent expressive power',
          ],
          importantConcepts: ['Subset Construction', 'Pumping Lemma', 'Halting Problem'],
          prerequisites: ['Discrete Mathematics & Sets'],
          skills: ['Theory of Computation'],
          resources: [
            { title: 'Stanford CS103 Automata Overview', provider: 'Stanford', url: 'https://web.stanford.edu/class/cs103/', resourceType: 'course', difficulty: 'advanced' },
          ],
        },
      ],
    },
  ],
  'compiler-design': [
    {
      title: 'Lexing, Parsing & Code Generation',
      slug: 'lexing-parsing-codegen',
      description: 'How source code is tokenized, parsed into ASTs, type-checked, and compiled.',
      topics: [
        {
          title: 'Phases of a Compiler: Frontend to Code Generation',
          slug: 'compiler-phases-ast',
          description: 'Trace source characters from lexical tokens and parse trees to intermediate representation.',
          difficulty: 'advanced',
          estimatedMinutes: 35,
          lessonContent:
            'A modern compiler is split into a Frontend (Lexical Analysis -> Syntax Analysis/Parsing -> Semantic Analysis) and a Backend (Intermediate Representation Optimization -> Target Code Generation). The lexer groups characters into tokens using regular expressions; the parser builds an Abstract Syntax Tree (AST) using a context-free grammar; semantic analysis checks types and symbol scopes before emitting IR.',
          diagram: {
            type: 'flow',
            title: 'Compiler Pipeline',
            nodes: [
              { label: 'Lexer', sublabel: 'Source -> Tokens' },
              { label: 'Parser', sublabel: 'Tokens -> AST', highlight: true },
              { label: 'Semantic Check', sublabel: 'Types & Scopes' },
              { label: 'Optimizer & CodeGen', sublabel: 'IR -> Machine Code' },
            ],
          },
          learningObjectives: [
            'Distinguish tokens, parse trees, and Abstract Syntax Trees',
            'Compare top-down (LL) and bottom-up (LR) parsing',
          ],
          importantConcepts: ['AST', 'Symbol Table', 'Three-Address Code IR'],
          prerequisites: ['Theory of Computation', 'Trees'],
          skills: ['Compiler Design'],
          resources: [
            { title: 'Crafting Interpreters (Free Online Book)', provider: 'Crafting Interpreters', url: 'https://craftinginterpreters.com/', resourceType: 'course', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  coa: [
    {
      title: 'CPU Pipelining & Cache Memory Hierarchy',
      slug: 'cpu-pipelining-cache',
      description: 'Instruction execution stages, hazards, and L1/L2/L3 cache locality.',
      topics: [
        {
          title: 'Instruction Pipelining & Memory Cache Locality',
          slug: 'instruction-pipelining-cache-locality',
          description: 'Maximize CPU throughput with 5-stage pipelines and spatial/temporal cache locality.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Classic RISC processors execute instructions in 5 pipelined stages: IF (Instruction Fetch), ID (Decode), EX (Execute), MEM (Memory Access), and WB (Write Back). Pipelining overlaps instructions to achieve near 1 instruction per cycle, unless stalled by structural, data, or control hazards. Because RAM is hundreds of cycles slower than CPU registers, L1/L2/L3 SRAM caches exploit temporal locality (reused data) and spatial locality (adjacent addresses).',
          diagram: {
            type: 'layers',
            title: 'Memory Hierarchy (Fastest to Largest)',
            nodes: [
              { label: 'CPU Registers', sublabel: '< 1 ns • Bytes', highlight: true },
              { label: 'L1 / L2 / L3 Cache (SRAM)', sublabel: '1–15 ns • KB–MB' },
              { label: 'Main Memory (DRAM)', sublabel: '50–100 ns • GB' },
              { label: 'NVMe SSD / Disk', sublabel: 'Microseconds–ms • TB' },
            ],
          },
          learningObjectives: [
            'Explain the 5-stage instruction pipeline and data hazards',
            'Apply spatial and temporal locality when writing cache-friendly loops',
          ],
          importantConcepts: ['Data & Control Hazards', 'Cache Hit/Miss Ratio', 'Write-Through vs Write-Back'],
          prerequisites: ['Binary representation'],
          skills: ['Computer Organization'],
          resources: [
            { title: 'Nand2Tetris: Hardware to Software', provider: 'Nand2Tetris', url: 'https://www.nand2tetris.org/', resourceType: 'course', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  c: [
    {
      title: 'Pointers, Memory & Structs in C',
      slug: 'c-pointers-memory-structs',
      description: 'Direct memory addressing, stack vs heap allocation, and composite structs.',
      topics: [
        {
          title: 'Pointers, Pass-by-Reference & Dynamic Memory (malloc/free)',
          slug: 'c-pointers-malloc-free',
          description: 'Safely manipulate memory addresses and manage heap allocations without leaks.',
          difficulty: 'beginner',
          estimatedMinutes: 30,
          lessonContent:
            'A pointer in C is a variable that stores the memory address of another variable. Using `&` obtains an address and `*` dereferences it. Local variables live on the stack and are automatically freed when a function returns, whereas `malloc`/`calloc` allocate persistent memory on the heap that must be explicitly released with `free()` to avoid memory leaks and dangling pointers.',
          codeExample:
            'int x = 10;\nint *ptr = &x;\n*ptr = 25; // x is now 25\nint *arr = malloc(5 * sizeof(int));\nfree(arr);\narr = NULL;',
          diagram: {
            type: 'comparison',
            title: 'Stack vs Heap Memory in C',
            nodes: [
              { label: 'Stack Memory', sublabel: 'Fast, LIFO, auto-freed on return', highlight: true },
              { label: 'Heap Memory', sublabel: 'Dynamic size, manual malloc() & free()' },
            ],
          },
          learningObjectives: [
            'Use & and * operators accurately',
            'Allocate and free heap arrays without dangling pointers',
          ],
          importantConcepts: ['Pointer Arithmetic', 'Segmentation Fault', 'Memory Leak'],
          prerequisites: ['C variables and loops'],
          skills: ['C'],
          resources: [
            { title: 'C Programming Reference (cppreference)', provider: 'cppreference', url: 'https://en.cppreference.com/w/c', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  cpp: [
    {
      title: 'STL Containers, References & Smart Pointers',
      slug: 'cpp-stl-smart-pointers',
      description: 'Modern C++ Standard Template Library, RAII, and unique_ptr/shared_ptr.',
      topics: [
        {
          title: 'STL Containers (vector, unordered_map) & RAII',
          slug: 'cpp-stl-raii',
          description: 'Write fast, leak-free C++ using standard containers and deterministic destructors.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Modern C++ emphasizes RAII (Resource Acquisition Is Initialization): resources like memory, files, and locks are owned by objects whose destructors automatically release them when leaving scope. The STL provides battle-tested containers like `std::vector` (dynamic array), `std::unordered_map` (O(1) average hash map), and `std::set` (balanced BST) along with `std::sort` in `<algorithm>`.',
          codeExample:
            '#include <vector>\n#include <memory>\nauto ptr = std::make_unique<int>(42);\nstd::vector<int> nums = {5, 2, 9};\nstd::sort(nums.begin(), nums.end());',
          diagram: {
            type: 'flow',
            title: 'C++ STL Container Selection',
            nodes: [
              { label: 'Sequential Access', sublabel: 'std::vector (default)', highlight: true },
              { label: 'Fast Key Lookup', sublabel: 'std::unordered_map O(1)' },
              { label: 'Sorted Unique Keys', sublabel: 'std::set / std::map O(log n)' },
              { label: 'Ownership', sublabel: 'std::unique_ptr (RAII)' },
            ],
          },
          learningObjectives: [
            'Choose between vector, map, and unordered_map',
            'Use unique_ptr instead of raw new/delete',
          ],
          importantConcepts: ['RAII', 'Iterators', 'Move Semantics'],
          prerequisites: ['C++ classes and functions'],
          skills: ['C++', 'DSA'],
          resources: [
            { title: 'cppreference: C++ Standard Library', provider: 'cppreference', url: 'https://en.cppreference.com/w/cpp', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  java: [
    {
      title: 'JVM, Collections Framework & Streams',
      slug: 'java-jvm-collections-streams',
      description: 'Java memory model, ArrayList/HashMap internals, and functional Streams.',
      topics: [
        {
          title: 'Java Collections Framework (List, Set, Map) & Streams',
          slug: 'java-collections-streams',
          description: 'Master ArrayList, HashMap, HashSet, and declarative Stream pipelines.',
          difficulty: 'beginner',
          estimatedMinutes: 30,
          lessonContent:
            'Java compiles to platform-independent bytecode executed by the JVM, which handles automatic garbage collection. For data manipulation, the Collections Framework standardizes `List` (`ArrayList`, `LinkedList`), `Set` (`HashSet`, `TreeSet`), and `Map` (`HashMap`, `TreeMap`). Java 8+ Streams allow clean filter/map/collect transformations without mutating underlying collections.',
          codeExample:
            'List<String> names = List.of("Ada", "Alan", "Grace");\nList<String> filtered = names.stream()\n  .filter(n -> n.startsWith("A"))\n  .toList();',
          diagram: {
            type: 'tree',
            title: 'Java Collections Hierarchy',
            nodes: [
              { label: 'Iterable / Collection', sublabel: 'Root interfaces', highlight: true },
              { label: 'List', sublabel: 'ArrayList, LinkedList (ordered)' },
              { label: 'Set', sublabel: 'HashSet, TreeSet (unique)' },
              { label: 'Map (separate)', sublabel: 'HashMap, TreeMap (key-value)' },
            ],
          },
          learningObjectives: [
            'Explain equals() and hashCode() contract for HashMap keys',
            'Filter and transform collections with Java Streams',
          ],
          importantConcepts: ['JVM & Garbage Collection', 'hashCode/equals contract', 'Streams API'],
          prerequisites: ['Java OOP basics'],
          skills: ['Java'],
          resources: [
            { title: 'Oracle Java Tutorials: Collections', provider: 'Oracle', url: 'https://docs.oracle.com/javase/tutorial/collections/', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  typescript: [
    {
      title: 'Static Types, Interfaces & Generics',
      slug: 'ts-types-interfaces-generics',
      description: 'Catch bugs at compile time using TypeScript type inference, unions, and generics.',
      topics: [
        {
          title: 'Type Narrowing, Union Types & Generics',
          slug: 'ts-unions-generics',
          description: 'Write flexible yet type-safe functions and API response contracts.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'TypeScript adds structural static typing on top of JavaScript and compiles down to clean JS. Union types (`string | number`) model values that can take multiple shapes, while discriminated unions let the compiler narrow types safely in `switch` or `if` blocks. Generics (`<T>`) let you write reusable functions and API wrappers without losing type information.',
          codeExample:
            'interface ApiResponse<T> { success: boolean; data: T; }\nfunction unwrap<T>(res: ApiResponse<T>): T {\n  return res.data;\n}',
          diagram: {
            type: 'flow',
            title: 'TypeScript Compile-Time Safety',
            nodes: [
              { label: '.ts Source', sublabel: 'Interfaces & Generics' },
              { label: 'tsc Type Checker', sublabel: 'Catches type bugs early', highlight: true },
              { label: 'JavaScript Output', sublabel: 'Runs in Browser / Node' },
            ],
          },
          learningObjectives: [
            'Define reusable generic interfaces for API payloads',
            'Use type guards to narrow union types safely',
          ],
          importantConcepts: ['Structural Typing', 'Discriminated Unions', 'Generics <T>'],
          prerequisites: ['JavaScript'],
          skills: ['TypeScript', 'JavaScript'],
          resources: [
            { title: 'TypeScript Handbook', provider: 'TypeScriptLang', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  go: [
    {
      title: 'Goroutines, Channels & Interfaces',
      slug: 'go-goroutines-channels',
      description: 'Lightweight concurrency and simple, fast backend services in Go.',
      topics: [
        {
          title: 'Goroutines, Channels & CSP Concurrency',
          slug: 'go-concurrency-channels',
          description: 'Coordinate concurrent tasks safely without shared-memory race conditions.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Go encourages "Do not communicate by sharing memory; instead, share memory by communicating." A goroutine is a lightweight user-space thread managed by the Go runtime, started with the `go` keyword. Channels (`chan T`) provide typed pipes allowing goroutines to send and receive values safely with built-in synchronization.',
          codeExample:
            'ch := make(chan string)\ngo func() { ch <- "task done" }()\nmsg := <-ch',
          diagram: {
            type: 'flow',
            title: 'Go Channel Communication',
            nodes: [
              { label: 'Goroutine A', sublabel: 'go worker()' },
              { label: 'Typed Channel', sublabel: 'ch <- value', highlight: true },
              { label: 'Goroutine B', sublabel: 'res := <-ch' },
            ],
          },
          learningObjectives: [
            'Launch concurrent workers with goroutines',
            'Synchronize results using channels and select',
          ],
          importantConcepts: ['Goroutines', 'Buffered vs Unbuffered Channels', 'Interfaces'],
          prerequisites: ['Basic programming'],
          skills: ['Go'],
          resources: [
            { title: 'A Tour of Go: Concurrency', provider: 'Go.dev', url: 'https://go.dev/tour/concurrency/1', resourceType: 'course', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  html: [
    {
      title: 'Semantic HTML5 & Web Accessibility',
      slug: 'semantic-html5-a11y',
      description: 'Meaningful document structure, accessible forms, and ARIA landmarks.',
      topics: [
        {
          title: 'Semantic Elements, Forms & ARIA Landmarks',
          slug: 'semantic-elements-forms',
          description: 'Build screen-reader-friendly, SEO-ready web pages with proper HTML5 tags.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'Semantic HTML elements (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`) communicate document structure to browsers, search engines, and assistive technologies. Always pair `<label for="...">` with form inputs, use `<button>` for actions rather than clickable `<div>`s, and provide descriptive `alt` text for meaningful images.',
          codeExample:
            '<main>\n  <article>\n    <h1>Course Overview</h1>\n    <label for="email">Email</label>\n    <input id="email" type="email" required />\n  </article>\n</main>',
          diagram: {
            type: 'layers',
            title: 'Semantic Page Landmark Structure',
            nodes: [
              { label: '<header> & <nav>', sublabel: 'Site branding & navigation' },
              { label: '<main>', sublabel: 'Primary page content', highlight: true },
              { label: '<footer>', sublabel: 'Legal links & metadata' },
            ],
          },
          learningObjectives: [
            'Replace generic div soup with semantic landmarks',
            'Build accessible forms with native HTML5 validation',
          ],
          importantConcepts: ['Landmark Regions', 'Form Labels', 'Keyboard Focus'],
          prerequisites: [],
          skills: ['HTML'],
          resources: [
            { title: 'MDN: HTML Elements Reference', provider: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  css: [
    {
      title: 'Flexbox, CSS Grid & Responsive Design',
      slug: 'flexbox-grid-responsive',
      description: 'Modern 1D and 2D layout systems, media queries, and Tailwind utility patterns.',
      topics: [
        {
          title: 'Flexbox vs CSS Grid & Mobile-First Breakpoints',
          slug: 'flexbox-vs-grid',
          description: 'Create adaptive multi-device layouts cleanly with Flexbox and CSS Grid.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Use Flexbox (`display: flex`) for one-dimensional layouts—aligning items in a single row or column such as navbars and button groups. Use CSS Grid (`display: grid`) for two-dimensional layouts with both rows and columns, such as dashboard card grids. Mobile-first styling starts with compact single-column rules and expands using `min-width` breakpoints.',
          codeExample:
            '.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 1.5rem;\n}',
          diagram: {
            type: 'comparison',
            title: 'Choosing Flexbox vs CSS Grid',
            nodes: [
              { label: 'Flexbox (1D)', sublabel: 'Row OR Column • Navbars, toolbars', highlight: true },
              { label: 'CSS Grid (2D)', sublabel: 'Rows AND Columns • Page & card grids' },
            ],
          },
          learningObjectives: [
            'Align items with justify-content and align-items',
            'Build responsive auto-fit grids without brittle fixed widths',
          ],
          importantConcepts: ['Box Model', 'Flexbox Axis', 'Grid Template Columns'],
          prerequisites: ['HTML'],
          skills: ['CSS'],
          resources: [
            { title: 'MDN: CSS Layout Guide', provider: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'web-javascript': [
    {
      title: 'DOM Manipulation & Fetch API',
      slug: 'dom-fetch-api',
      description: 'Event delegation, updating the DOM, and calling backend JSON APIs with fetch().',
      topics: [
        {
          title: 'DOM Events & Calling REST APIs with Fetch',
          slug: 'dom-events-fetch',
          description: 'Connect browser interfaces to backend endpoints safely with async/await.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Browser JavaScript interacts with the page through the Document Object Model (DOM) and event listeners (`addEventListener`). Event delegation attaches a single listener to a parent container to handle clicks on many child items efficiently. For network requests, `fetch()` returns a Promise resolving to a `Response`—always check `response.ok` before parsing `await response.json()`.',
          codeExample:
            'const res = await fetch("/api/v1/health", { credentials: "include" });\nif (!res.ok) throw new Error("Request failed");\nconst data = await res.json();',
          diagram: {
            type: 'flow',
            title: 'Browser Fetch Lifecycle',
            nodes: [
              { label: 'UI Event', sublabel: 'Click / Submit' },
              { label: 'fetch() Request', sublabel: 'JSON + credentials', highlight: true },
              { label: 'Check res.ok', sublabel: 'Handle 4xx / 5xx' },
              { label: 'Update State/DOM', sublabel: 'Render result' },
            ],
          },
          learningObjectives: [
            'Handle HTTP errors properly with response.ok',
            'Use event delegation for dynamic lists',
          ],
          importantConcepts: ['Event Bubbling', 'Fetch Credentials', 'JSON Parsing'],
          prerequisites: ['JavaScript basics'],
          skills: ['JavaScript'],
          resources: [
            { title: 'MDN: Using the Fetch API', provider: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  nodejs: [
    {
      title: 'Node.js Runtime, Modules & Streams',
      slug: 'nodejs-runtime-streams',
      description: 'Non-blocking I/O, ES modules, environment config, and file/network streams.',
      topics: [
        {
          title: 'Non-Blocking I/O & Single-Threaded Event Loop',
          slug: 'nodejs-non-blocking-io',
          description: 'Understand why Node.js excels at I/O-heavy APIs and when to offload CPU work.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'Node.js runs JavaScript on V8 with libuv managing an asynchronous event loop. Network sockets and database queries are non-blocking: Node delegates I/O to the OS kernel or worker pool and invokes callbacks/promises when ready. However, heavy synchronous CPU loops (like large prime factorization or blocking crypto) block the event loop for all concurrent users.',
          diagram: {
            type: 'cycle',
            title: 'Node.js Event Loop Architecture',
            nodes: [
              { label: 'Incoming Requests', sublabel: 'Non-blocking queue' },
              { label: 'Event Loop (V8)', sublabel: 'Dispatches I/O', highlight: true },
              { label: 'OS / libuv Pool', sublabel: 'DB, File, Network I/O' },
              { label: 'Callback / Promise', sublabel: 'Sends HTTP response' },
            ],
          },
          learningObjectives: [
            'Avoid blocking the main event loop with sync APIs',
            'Use environment variables safely on the server',
          ],
          importantConcepts: ['libuv Event Loop', 'Streams & Buffers', 'ES Modules'],
          prerequisites: ['JavaScript'],
          skills: ['Node.js'],
          resources: [
            { title: 'Node.js Official Docs: Event Loop', provider: 'Node.js', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  express: [
    {
      title: 'Express MVC Architecture & Middleware',
      slug: 'express-mvc-middleware',
      description: 'Routing, middleware chains, Zod validation, and centralized error handling.',
      topics: [
        {
          title: 'Middleware Pipeline & Centralized Error Handling',
          slug: 'express-middleware-errors',
          description: 'Structure maintainable Express backends with clean MVC separation.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Express processes every HTTP request through an ordered pipeline of middleware functions `(req, res, next)`. Security headers (`helmet`), CORS, JSON body parsing, rate limiting, and JWT verification (`protect`) run before controllers. Controllers validate input and call services, forwarding any thrown errors to a single 4-argument `(err, req, res, next)` error handler.',
          codeExample:
            'router.post("/profile", protect, validate(schema), updateProfileController);\n// Central error middleware:\napp.use((err, req, res, next) => res.status(err.statusCode || 500).json({ message: err.message }));',
          diagram: {
            type: 'flow',
            title: 'Express MVC Request Flow',
            nodes: [
              { label: 'Security Middleware', sublabel: 'Helmet, CORS, RateLimit' },
              { label: 'Auth Middleware', sublabel: 'Verify JWT Cookie', highlight: true },
              { label: 'Controller', sublabel: 'Validate & delegate' },
              { label: 'Service + Model', sublabel: 'Business logic & MongoDB' },
            ],
          },
          learningObjectives: [
            'Separate routes, controllers, services, and models',
            'Handle async errors cleanly without crashing the process',
          ],
          importantConcepts: ['MVC Pattern', 'next(err)', 'Route Protection'],
          prerequisites: ['Node.js'],
          skills: ['Express.js', 'Node.js'],
          resources: [
            { title: 'Express Official Guide: Using Middleware', provider: 'Express.js', url: 'https://expressjs.com/en/guide/using-middleware.html', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'web-databases': [
    {
      title: 'MongoDB, Mongoose & Query Indexing',
      slug: 'mongodb-mongoose-indexing',
      description: 'Document modeling, ObjectId references, aggregation pipelines, and B-Tree indexes.',
      topics: [
        {
          title: 'Schema References, Indexes & Aggregation Pipelines',
          slug: 'mongodb-references-indexes',
          description: 'Avoid collection scans and model clean relationships in MongoDB.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'MongoDB stores flexible BSON documents, while Mongoose enforces application-level schemas and validation. Use `ObjectId` references (`ref`) when entities grow independently (such as `User` -> `StudentProfile` -> `Roadmap`) instead of embedding unbounded arrays. Always create indexes on fields frequently used in `find()`, `sort()`, and unique constraints.',
          codeExample:
            'userSchema.index({ role: 1, status: 1 });\nawait AssessmentAttempt.aggregate([\n  { $match: { userId } },\n  { $group: { _id: "$attemptType", avgScore: { $avg: "$score" } } }\n]);',
          diagram: {
            type: 'flow',
            title: 'Indexed Query vs Collection Scan',
            nodes: [
              { label: 'Query Filter', sublabel: '{ userId, status }' },
              { label: 'Compound Index', sublabel: 'O(log n) B-Tree lookup', highlight: true },
              { label: 'Matching Docs', sublabel: 'Fast, low-memory return' },
            ],
          },
          learningObjectives: [
            'Decide when to embed vs reference documents',
            'Write basic $match and $group aggregation pipelines',
          ],
          importantConcepts: ['ObjectId References', 'Compound Indexes', 'Aggregation Pipeline'],
          prerequisites: ['DBMS basics'],
          skills: ['MongoDB', 'Databases'],
          resources: [
            { title: 'MongoDB Manual: Indexing Strategies', provider: 'MongoDB', url: 'https://www.mongodb.com/docs/manual/indexes/', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'full-stack-development': [
    {
      title: 'End-to-End Architecture & Deployment',
      slug: 'fullstack-architecture-deployment',
      description: 'Connecting React frontends, Express APIs, cookie auth, and cloud hosting.',
      topics: [
        {
          title: 'Cross-Origin Cookie Auth & Production Separation',
          slug: 'fullstack-cors-cookies-deploy',
          description: 'Deploy frontend on Vercel and backend on Render securely with HTTP-only cookies.',
          difficulty: 'advanced',
          estimatedMinutes: 30,
          lessonContent:
            'In production, your React frontend (e.g., Vercel) and Node.js API (e.g., Render) often live on different origins. Configure CORS with an explicit `origin: CLIENT_URL` and `credentials: true`. On the backend, set cookies with `httpOnly: true`, `secure: true`, and `sameSite: "none"` in production HTTPS, and never bundle private API keys with `VITE_` prefixes.',
          diagram: {
            type: 'flow',
            title: 'Production Full-Stack Request Architecture',
            nodes: [
              { label: 'React SPA (Vercel)', sublabel: 'credentials: include' },
              { label: 'Express API (Render)', sublabel: 'CORS + HttpOnly JWT', highlight: true },
              { label: 'MongoDB Atlas', sublabel: 'Encrypted TLS storage' },
            ],
          },
          learningObjectives: [
            'Configure CORS and SameSite cookies across origins',
            'Separate client-safe VITE_ vars from server secrets',
          ],
          importantConcepts: ['CORS Credentials', 'SameSite=None', 'Environment Separation'],
          prerequisites: ['React', 'Express', 'REST APIs'],
          skills: ['Full Stack Development'],
          resources: [
            { title: 'MDN: HTTP Cookies & Security', provider: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'math-for-ml': [
    {
      title: 'Linear Algebra & Gradient Calculus',
      slug: 'linear-algebra-gradients',
      description: 'Vectors, matrices, dot products, eigenvalues, and partial derivatives for optimization.',
      topics: [
        {
          title: 'Vectors, Matrix Multiplication & Gradient Descent',
          slug: 'vectors-matrices-gradient-descent',
          description: 'Understand how neural networks and linear models update weights via gradients.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Machine learning represents datasets as matrices `X` (rows = samples, columns = features) and model weights as vectors `w`. Predictions are computed via dot products `y_hat = Xw + b`. To minimize a loss function `L(w)`, Gradient Descent computes the partial derivative (gradient) of `L` with respect to each weight and steps in the opposite direction: `w := w - lr * grad(L)`.',
          codeExample:
            '# One gradient descent step\ny_hat = X @ w + b\nerror = y_hat - y\ngrad_w = (X.T @ error) / len(y)\nw = w - learning_rate * grad_w',
          diagram: {
            type: 'cycle',
            title: 'Gradient Descent Optimization Loop',
            nodes: [
              { label: 'Forward Pass', sublabel: 'y_hat = Xw + b' },
              { label: 'Compute Loss', sublabel: 'MSE / Cross-Entropy' },
              { label: 'Compute Gradient', sublabel: 'Partial derivatives', highlight: true },
              { label: 'Update Weights', sublabel: 'w = w - lr * grad' },
            ],
          },
          learningObjectives: [
            'Perform matrix-vector multiplication for batch predictions',
            'Explain the role of learning rate in gradient descent',
          ],
          importantConcepts: ['Dot Product', 'Partial Derivatives', 'Learning Rate'],
          prerequisites: ['High-school algebra & calculus'],
          skills: ['Mathematics for ML'],
          resources: [
            { title: '3Blue1Brown: Essence of Linear Algebra', provider: '3Blue1Brown', url: 'https://www.3blue1brown.com/topics/linear-algebra', resourceType: 'video', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  statistics: [
    {
      title: 'Probability, Distributions & Hypothesis Testing',
      slug: 'probability-distributions-testing',
      description: 'Mean/variance, Normal distribution, Bayes theorem, and p-values.',
      topics: [
        {
          title: 'Bayes Theorem & A/B Hypothesis Testing',
          slug: 'bayes-theorem-ab-testing',
          description: 'Update beliefs with evidence and evaluate experiments with statistical rigor.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Bayes Theorem computes the posterior probability of a hypothesis given observed evidence: `P(A|B) = P(B|A) * P(A) / P(B)`. In product analytics and ML, A/B testing compares a control group against a treatment group under a null hypothesis; a p-value measures how likely the observed difference would be if the null hypothesis were true.',
          diagram: {
            type: 'flow',
            title: 'Statistical Hypothesis Testing Flow',
            nodes: [
              { label: 'Null Hypothesis H0', sublabel: 'No difference' },
              { label: 'Collect Sample Data', sublabel: 'Control vs Variant' },
              { label: 'Compute Test Stat', sublabel: 't-stat / p-value', highlight: true },
              { label: 'Decision', sublabel: 'Reject or retain H0' },
            ],
          },
          learningObjectives: [
            'Apply Bayes Theorem to classification problems',
            'Interpret p-values and confidence intervals accurately',
          ],
          importantConcepts: ['Bayes Theorem', 'Normal Distribution', 'p-value & Type I/II Errors'],
          prerequisites: ['Basic probability'],
          skills: ['Statistics'],
          resources: [
            { title: 'Khan Academy: Statistics & Probability', provider: 'Khan Academy', url: 'https://www.khanacademy.org/math/statistics-probability', resourceType: 'course', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  numpy: [
    {
      title: 'Vectorized Arrays & Broadcasting',
      slug: 'numpy-vectorization-broadcasting',
      description: 'Fast numerical computation in Python using contiguous ndarrays.',
      topics: [
        {
          title: 'NumPy Broadcasting & Vectorized Operations',
          slug: 'numpy-broadcasting',
          description: 'Replace slow Python loops with C-speed vectorized array math.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'NumPy `ndarray` objects store homogeneous numeric data in contiguous memory blocks, enabling SIMD/C-level operations orders of magnitude faster than Python `for` loops. Broadcasting automatically expands compatible array shapes (such as subtracting a 1D column-mean vector from a 2D matrix) without copying data unnecessarily.',
          codeExample:
            'import numpy as np\nX = np.array([[1.0, 2.0], [3.0, 4.0]])\nmean = X.mean(axis=0)\nX_centered = X - mean # Broadcasting',
          diagram: {
            type: 'comparison',
            title: 'Python Loop vs NumPy Vectorization',
            nodes: [
              { label: 'Python Loop', sublabel: 'Interpreted per-element overhead' },
              { label: 'NumPy Vectorized', sublabel: 'Contiguous memory + C loops', highlight: true },
            ],
          },
          learningObjectives: [
            'Use axis=0 vs axis=1 aggregations accurately',
            'Apply broadcasting rules to normalize feature matrices',
          ],
          importantConcepts: ['ndarray shapes', 'Broadcasting', 'Axis aggregations'],
          prerequisites: ['Python'],
          skills: ['NumPy', 'Python'],
          resources: [
            { title: 'NumPy Quickstart Tutorial', provider: 'NumPy', url: 'https://numpy.org/doc/stable/user/quickstart.html', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  pandas: [
    {
      title: 'DataFrames, Cleaning & GroupBy',
      slug: 'pandas-dataframes-groupby',
      description: 'Exploratory data analysis, missing value handling, joins, and aggregations.',
      topics: [
        {
          title: 'Filtering, Missing Data & GroupBy Aggregations',
          slug: 'pandas-cleaning-groupby',
          description: 'Clean real-world CSV datasets and compute grouped summary metrics.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Pandas DataFrames represent labeled 2D tabular data. Real-world datasets often contain missing values (`NaN`), duplicate rows, and inconsistent types. Use `.isna()`, `.fillna()`, `.dropna()`, boolean indexing (`df[df["score"] >= 80]`), and `.groupby()` to aggregate metrics across categories before feeding data into charts or ML models.',
          codeExample:
            'import pandas as pd\ndf = df.dropna(subset=["branch"])\nsummary = df.groupby("branch")["score"].mean()',
          diagram: {
            type: 'flow',
            title: 'Split-Apply-Combine in Pandas',
            nodes: [
              { label: 'Split', sublabel: 'groupby("branch")' },
              { label: 'Apply', sublabel: '.mean() / .count()', highlight: true },
              { label: 'Combine', sublabel: 'Summary DataFrame' },
            ],
          },
          learningObjectives: [
            'Clean missing values and filter rows cleanly',
            'Perform SQL-like groupby and merge operations',
          ],
          importantConcepts: ['Split-Apply-Combine', 'loc vs iloc', 'Handling NaN'],
          prerequisites: ['Python', 'NumPy'],
          skills: ['Pandas', 'Python'],
          resources: [
            { title: 'Pandas 10 Minutes Tutorial', provider: 'Pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'deep-learning': [
    {
      title: 'Neural Networks & Backpropagation',
      slug: 'neural-networks-backprop',
      description: 'Perceptrons, activation functions, chain rule backpropagation, and optimizers.',
      topics: [
        {
          title: 'Multilayer Perceptrons, ReLU & Backpropagation',
          slug: 'mlp-relu-backprop',
          description: 'Understand how layered non-linearities learn hierarchical representations.',
          difficulty: 'advanced',
          estimatedMinutes: 35,
          lessonContent:
            'A Multilayer Perceptron (MLP) stacks linear transformations (`Wx + b`) with non-linear activation functions like ReLU (`max(0, z)`) so the network can approximate complex non-linear functions. During training, Backpropagation applies the calculus chain rule backward from the output loss to compute gradients for every layer, which optimizers like Adam use to update weights.',
          diagram: {
            type: 'flow',
            title: 'Neural Network Forward & Backward Pass',
            nodes: [
              { label: 'Input Layer', sublabel: 'Features x' },
              { label: 'Hidden Layers + ReLU', sublabel: 'Non-linear features', highlight: true },
              { label: 'Output & Loss', sublabel: 'Cross-Entropy / MSE' },
              { label: 'Backprop', sublabel: 'Chain-rule gradients' },
            ],
          },
          learningObjectives: [
            'Explain why non-linear activation functions are essential',
            'Trace forward loss calculation and backward gradient flow',
          ],
          importantConcepts: ['ReLU & Vanishing Gradients', 'Chain Rule', 'Adam Optimizer'],
          prerequisites: ['Mathematics for ML', 'Machine Learning Algorithms'],
          skills: ['Deep Learning'],
          resources: [
            { title: 'PyTorch Official Tutorials: Learn the Basics', provider: 'PyTorch', url: 'https://pytorch.org/tutorials/beginner/basics/intro.html', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  nlp: [
    {
      title: 'Tokenization, Embeddings & Transformers',
      slug: 'nlp-tokenization-transformers',
      description: 'Text preprocessing, word vectors, and self-attention mechanisms.',
      topics: [
        {
          title: 'Subword Tokenization, Embeddings & Self-Attention',
          slug: 'nlp-embeddings-attention',
          description: 'How modern language models convert text into contextual vector representations.',
          difficulty: 'advanced',
          estimatedMinutes: 35,
          lessonContent:
            'Modern NLP models split text into subword tokens (like BPE) and map each token to a dense vector embedding. Unlike older bag-of-words or RNN models, the Transformer architecture uses Self-Attention (`Query`, `Key`, `Value`) to weigh how every token in a sequence relates to every other token in parallel.',
          diagram: {
            type: 'flow',
            title: 'Transformer Text Processing Pipeline',
            nodes: [
              { label: 'Raw Text', sublabel: 'Input sentence' },
              { label: 'Tokenizer', sublabel: 'Subword IDs' },
              { label: 'Embeddings', sublabel: 'Dense vectors' },
              { label: 'Self-Attention', sublabel: 'Contextual meaning', highlight: true },
            ],
          },
          learningObjectives: [
            'Explain why subword tokenization handles rare words well',
            'Describe Query-Key-Value attention conceptually',
          ],
          importantConcepts: ['BPE Tokenization', 'Vector Embeddings', 'Self-Attention'],
          prerequisites: ['Deep Learning'],
          skills: ['NLP'],
          resources: [
            { title: 'Hugging Face NLP Course', provider: 'Hugging Face', url: 'https://huggingface.co/learn/nlp-course', resourceType: 'course', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'generative-ai': [
    {
      title: 'LLMs, Prompting & RAG Pipelines',
      slug: 'llms-prompting-rag',
      description: 'Structured JSON outputs, Retrieval-Augmented Generation, and guardrails.',
      topics: [
        {
          title: 'Retrieval-Augmented Generation (RAG) & Structured Outputs',
          slug: 'rag-structured-outputs',
          description: 'Ground LLM responses in verified documents and validate JSON schemas.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Large Language Models can hallucinate when asked about private or recent facts. Retrieval-Augmented Generation (RAG) solves this by embedding a user query, retrieving relevant chunks from a vector/document store, and passing them into the LLM prompt as grounded context. Always validate JSON outputs with a schema (such as Zod) before saving to your database.',
          diagram: {
            type: 'flow',
            title: 'RAG Pipeline Architecture',
            nodes: [
              { label: 'User Query', sublabel: 'Question' },
              { label: 'Retriever', sublabel: 'Top-k relevant docs', highlight: true },
              { label: 'Augmented Prompt', sublabel: 'Context + Question' },
              { label: 'Validated Output', sublabel: 'Schema-checked response' },
            ],
          },
          learningObjectives: [
            'Explain how RAG reduces hallucinations with external context',
            'Validate structured LLM JSON responses safely on the backend',
          ],
          importantConcepts: ['Context Window', 'Grounding / RAG', 'Schema Validation'],
          prerequisites: ['REST APIs', 'Python or JavaScript'],
          skills: ['Generative AI'],
          resources: [
            { title: 'Groq API Text Chat Documentation', provider: 'Groq', url: 'https://console.groq.com/docs/text-chat', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'computer-vision': [
    {
      title: 'Convolutional Neural Networks (CNNs)',
      slug: 'cnn-image-processing',
      description: 'Image tensors, convolution filters, pooling, and object classification.',
      topics: [
        {
          title: 'Convolutions, Feature Maps & Transfer Learning',
          slug: 'convolutions-transfer-learning',
          description: 'Extract edges, textures, and semantic objects from image pixels.',
          difficulty: 'advanced',
          estimatedMinutes: 30,
          lessonContent:
            'Images are 3D tensors `(Height, Width, Channels)`. Convolutional layers slide small learnable kernels (e.g., 3x3) across the image to detect local patterns like edges in early layers and object parts in deeper layers. Pooling reduces spatial dimensions, while Transfer Learning fine-tunes pretrained backbones (like ResNet) on smaller custom datasets.',
          diagram: {
            type: 'flow',
            title: 'CNN Feature Extraction',
            nodes: [
              { label: 'Input Image', sublabel: 'H x W x 3' },
              { label: 'Conv + ReLU', sublabel: 'Edge & texture maps', highlight: true },
              { label: 'Pooling', sublabel: 'Downsampling' },
              { label: 'Classifier Head', sublabel: 'Class probabilities' },
            ],
          },
          learningObjectives: [
            'Explain why weight sharing makes CNNs efficient for images',
            'Apply transfer learning when training data is limited',
          ],
          importantConcepts: ['Convolution Kernel', 'Max Pooling', 'Transfer Learning'],
          prerequisites: ['Deep Learning'],
          skills: ['Computer Vision'],
          resources: [
            { title: 'Stanford CS231n Convolutional Neural Networks', provider: 'Stanford', url: 'https://cs231n.github.io/', resourceType: 'course', difficulty: 'advanced' },
          ],
        },
      ],
    },
  ],
};
