const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const makeChapter = ({
  title,
  description,
  difficulty = 'beginner',
  estimatedMinutes = 30,
  concepts = [],
  skills = [],
  resources = [],
}) => ({
  title,
  slug: slugify(title),
  description,
  topics: [
    {
      title,
      slug: slugify(title),
      description,
      lessonContent: description,
      learningObjectives: [
        `Understand the core principles of ${title}`,
        `Apply ${title} in production web applications`,
      ],
      importantConcepts: concepts.length ? concepts : [title],
      prerequisites: ['Basic HTML, CSS & JavaScript fundamentals'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const reactCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    estimatedMinutes: extra.estimatedMinutes || 35,
    skills: ['React'],
    resources: [
      {
        title: `React Official Docs: ${title}`,
        provider: 'React.dev',
        description: `Official React documentation covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      ...(extra.resources || []),
    ],
  });

const restCh = (title, description, docUrl, articleUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 30,
    skills: ['REST APIs'],
    resources: [
      {
        title: `MDN HTTP Reference: ${title}`,
        provider: 'MDN Web Docs',
        description: `Official MDN web specification guide for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
      ...(articleUrl
        ? [
            {
              title: `REST API Guide: ${title}`,
              provider: 'RESTfulAPI.net',
              description: `Practical REST architecture patterns and examples for ${title}.`,
              url: articleUrl,
              resourceType: 'article',
              difficulty: extra.difficulty || 'intermediate',
            },
          ]
        : []),
    ],
  });

const htmlCh = (title, description, mdnUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    estimatedMinutes: extra.estimatedMinutes || 25,
    skills: ['HTML'],
    resources: [
      {
        title: `MDN HTML Guide: ${title}`,
        provider: 'MDN Web Docs',
        description: `Official MDN HTML documentation for ${title}.`,
        url: mdnUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      {
        title: `web.dev Learn HTML: ${title}`,
        provider: 'Google web.dev',
        description: `Structured modern HTML lesson from Google's web.dev.`,
        url: 'https://web.dev/learn/html',
        resourceType: 'article',
        difficulty: extra.difficulty || 'beginner',
      },
    ],
  });

const cssCh = (title, description, mdnUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    estimatedMinutes: extra.estimatedMinutes || 30,
    skills: ['CSS'],
    resources: [
      {
        title: `MDN CSS Reference: ${title}`,
        provider: 'MDN Web Docs',
        description: `Official MDN CSS specification and examples for ${title}.`,
        url: mdnUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
      ...(extra.resources || []),
    ],
  });

const webJsCh = (title, description, mdnUrl, jsInfoUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 30,
    skills: ['JavaScript'],
    resources: [
      {
        title: `MDN Web APIs & JS: ${title}`,
        provider: 'MDN Web Docs',
        description: `Browser-focused JavaScript documentation for ${title}.`,
        url: mdnUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
      ...(jsInfoUrl
        ? [
            {
              title: `JavaScript.info: ${title}`,
              provider: 'JavaScript.info',
              description: `Interactive browser JavaScript tutorial covering ${title}.`,
              url: jsInfoUrl,
              resourceType: 'article',
              difficulty: extra.difficulty || 'intermediate',
            },
          ]
        : []),
    ],
  });

const nodeCh = (title, description, nodeUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 30,
    skills: ['Node.js'],
    resources: [
      {
        title: `Node.js Official Docs: ${title}`,
        provider: 'Node.js',
        description: `Official Node.js runtime documentation for ${title}.`,
        url: nodeUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const expressCh = (title, description, expUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    estimatedMinutes: extra.estimatedMinutes || 30,
    skills: ['Express.js'],
    resources: [
      {
        title: `Express.js Official Docs: ${title}`,
        provider: 'ExpressJS.com',
        description: `Official Express.js framework documentation for ${title}.`,
        url: expUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

export const WEB_DEV_CHAPTERS_CATALOG = {
  'web-development:react': [
    reactCh('Introduction to React and Environment Setup', 'Creating React apps with Vite, React mental model, and virtual DOM.', 'https://react.dev/learn/installation'),
    reactCh('React Project Structure and JSX', 'Writing JSX markup, JavaScript expressions in JSX, and project organization.', 'https://react.dev/learn/writing-markup-with-jsx'),
    reactCh('Components and Component Composition', 'Building reusable function components and composing component trees.', 'https://react.dev/learn/your-first-component'),
    reactCh('Props and Component Communication', 'Passing props, children, and lifting state up between components.', 'https://react.dev/learn/passing-props-to-a-component'),
    reactCh('State and State Management', 'Component memory, state snapshots, and immutable state updates.', 'https://react.dev/learn/state-a-components-memory'),
    reactCh('Event Handling', 'Responding to user clicks, form inputs, and preventing default browser behavior.', 'https://react.dev/learn/responding-to-events'),
    reactCh('Conditional Rendering', 'Rendering UI conditionally using ternary operators, &&, and early returns.', 'https://react.dev/learn/conditional-rendering'),
    reactCh('Lists and Keys', 'Rendering arrays with map() and choosing stable unique key props.', 'https://react.dev/learn/rendering-lists'),
    reactCh('React Hooks: useState and useEffect', 'Managing state and synchronizing with external systems safely.', 'https://react.dev/learn/synchronizing-with-effects', { difficulty: 'intermediate' }),
    reactCh('Advanced Hooks: useContext, useReducer, useMemo and useCallback', 'Scaling state logic and memoizing expensive calculations.', 'https://react.dev/reference/react/hooks', { difficulty: 'advanced' }),
    reactCh('Forms and Form Validation', 'Controlled inputs, validation feedback, and accessible form submission.', 'https://react.dev/reference/react-dom/components/input', { difficulty: 'intermediate' }),
    reactCh('React Router and Navigation', 'Client-side routing, nested layouts, dynamic params, and protected routes.', 'https://reactrouter.com/start/declarative/installation', { difficulty: 'intermediate' }),
    reactCh('API Integration and Data Fetching', 'Fetching backend APIs cleanly with loading, error, and empty states.', 'https://react.dev/learn/synchronizing-with-effects#fetching-data', { difficulty: 'intermediate' }),
    reactCh('Context API and Global State', 'Sharing auth, theme, and app-wide state without prop drilling.', 'https://react.dev/learn/passing-data-deeply-with-context', { difficulty: 'intermediate' }),
    reactCh('Performance Optimization', 'Code splitting, lazy loading, React.memo, and avoiding unnecessary re-renders.', 'https://react.dev/reference/react/memo', { difficulty: 'advanced' }),
    reactCh('Error Boundaries and Error Handling', 'Catching rendering errors gracefully with fallback UI.', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary', { difficulty: 'intermediate' }),
    reactCh('React Testing', 'Testing components and user interactions with Vitest and React Testing Library.', 'https://testing-library.com/docs/react-testing-library/intro/', { difficulty: 'intermediate' }),
    reactCh('Production Builds and Deployment', 'Bundling with Vite and deploying React SPAs to Vercel or Netlify.', 'https://vite.dev/guide/build', { difficulty: 'intermediate' }),
  ],

  'web-development:rest-apis': [
    restCh('Introduction to APIs and REST Architecture', 'Client-server separation, statelessness, and uniform resource interfaces.', 'https://developer.mozilla.org/en-US/docs/Glossary/REST', 'https://restfulapi.net/', { difficulty: 'beginner' }),
    restCh('HTTP Fundamentals', 'Request/response messages, URLs, headers, and stateless communication.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', null, { difficulty: 'beginner' }),
    restCh('REST Principles and Resource Design', 'Resource-oriented nouns, nested routes, and clean URI conventions.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP', 'https://restfulapi.net/resource-naming/'),
    restCh('HTTP Methods: GET, POST, PUT, PATCH and DELETE', 'Idempotency, safety, and semantic usage of HTTP verbs.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods', 'https://restfulapi.net/http-methods/'),
    restCh('HTTP Status Codes and Headers', '2xx, 3xx, 4xx, 5xx status codes and Content-Type / Authorization headers.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', 'https://restfulapi.net/http-status-codes/'),
    restCh('JSON Request and Response Handling', 'Content negotiation, structured JSON payloads, and serialization.', 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/JSON', null),
    restCh('Query Parameters and Route Parameters', 'When to use path params (/users/:id) vs query strings (?page=2&sort=asc).', 'https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams', null),
    restCh('API Authentication and Authorization', 'Stateless session verification, RBAC, and protecting endpoints.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication', null),
    restCh('JWT, OAuth and API Keys', 'JSON Web Tokens, OAuth 2.0 flows, and API key rotation.', 'https://jwt.io/introduction', 'https://oauth.net/2/', { difficulty: 'advanced' }),
    restCh('Input Validation and Error Handling', 'Schema validation, sanitizing inputs, and consistent RFC 7807 error responses.', 'https://zod.dev/', null),
    restCh('Pagination, Filtering and Sorting', 'Offset vs cursor pagination, query filtering, and multi-field sorting.', 'https://restfulapi.net/', 'https://restfulapi.net/'),
    restCh('API Versioning', 'URI versioning (/api/v1), header versioning, and backward compatibility.', 'https://restfulapi.net/versioning/', null),
    restCh('Caching and Rate Limiting', 'ETag, Cache-Control headers, and protecting APIs from abuse.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching', null, { difficulty: 'advanced' }),
    restCh('API Security and CORS', 'Cross-Origin Resource Sharing, Helmet headers, CSRF, and injection defense.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS', null, { difficulty: 'advanced' }),
    restCh('OpenAPI and Swagger Documentation', 'Writing machine-readable API contracts with OpenAPI 3.0.', 'https://swagger.io/docs/specification/v3_0/about/', null),
    restCh('API Testing and Integration', 'Automated endpoint testing with Postman, Supertest, and curl.', 'https://learning.postman.com/docs/getting-started/overview/', null),
  ],

  'web-development:html': [
    htmlCh('Introduction to HTML and Document Structure', 'DOCTYPE, html, head, body, and how browsers parse HTML into the DOM.', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/Getting_started'),
    htmlCh('HTML Elements and Attributes', 'Tags, nesting, global attributes (id, class, data-*), and boolean attributes.', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes'),
    htmlCh('Headings, Paragraphs and Text Formatting', 'h1–h6 hierarchy, p, strong, em, blockquote, and code elements.', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/HTML_text_fundamentals'),
    htmlCh('Links, Images and Media', 'Anchor tags, relative vs absolute URLs, img alt text, and srcset.', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/Creating_hyperlinks'),
    htmlCh('Lists and Tables', 'Ordered/unordered/description lists and accessible tables with thead/tbody/th.', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Tables/Basics'),
    htmlCh('HTML Forms and Input Types', 'form, label, input types, textarea, select, and native HTML5 validation.', 'https://developer.mozilla.org/en-US/docs/Learn/Forms/Your_first_form'),
    htmlCh('Semantic HTML5', 'header, nav, main, article, section, aside, and footer landmarks.', 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics#semantics_in_html'),
    htmlCh('Audio and Video Elements', 'Embedding native <audio> and <video> with multiple source formats and captions.', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Video_and_audio_content'),
    htmlCh('Iframes and Embedded Content', 'Sandboxing <iframe> elements safely and lazy loading embeds.', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe'),
    htmlCh('Accessibility and ARIA Basics', 'Keyboard navigation, screen reader landmarks, and ARIA roles/labels.', 'https://developer.mozilla.org/en-US/docs/Learn/Accessibility/HTML', { difficulty: 'intermediate' }),
    htmlCh('HTML Metadata and SEO', 'meta description, viewport, Open Graph tags, and canonical links.', 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/The_head_metadata_in_HTML'),
    htmlCh('Modern HTML APIs and Best Practices', 'dialog, details/summary, picture element, and clean HTML validation.', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog'),
  ],

  'web-development:css': [
    cssCh('Introduction to CSS and Styling Methods', 'Inline, internal, external stylesheets, and CSS rule syntax.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/First_steps/Getting_started'),
    cssCh('Selectors and Combinators', 'Class, ID, attribute selectors, descendant/child/sibling combinators.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Selectors'),
    cssCh('Cascade, Inheritance and Specificity', 'How browsers resolve conflicting rules using specificity and source order.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Cascade_and_inheritance'),
    cssCh('Box Model', 'Content, padding, border, margin, and box-sizing: border-box.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/The_box_model'),
    cssCh('Colors, Units and Typography', 'rem, em, %, vw/vh, hex/rgb/hsl colors, and web font loading.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Values_and_units'),
    cssCh('Display and Positioning', 'block, inline, inline-block, relative, absolute, fixed, and sticky.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Positioning'),
    cssCh('Flexbox', 'Flex containers, main/cross axes, justify-content, align-items, and wrapping.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Flexbox', {
      resources: [
        {
          title: 'CSS-Tricks: A Complete Guide to Flexbox',
          provider: 'CSS-Tricks',
          description: 'Visual cheat sheet for every Flexbox container and item property.',
          url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
          resourceType: 'article',
          difficulty: 'beginner',
        },
      ],
    }),
    cssCh('CSS Grid', '2D grid templates, fr units, gap, auto-fit/minmax, and grid areas.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Grids', {
      difficulty: 'intermediate',
      resources: [
        {
          title: 'CSS-Tricks: A Complete Guide to CSS Grid',
          provider: 'CSS-Tricks',
          description: 'Comprehensive visual reference for CSS Grid layouts.',
          url: 'https://css-tricks.com/snippets/css/complete-guide-grid/',
          resourceType: 'article',
          difficulty: 'intermediate',
        },
      ],
    }),
    cssCh('Responsive Web Design', 'Mobile-first layouts, fluid grids, and responsive images.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design'),
    cssCh('Media Queries', 'Viewport breakpoints, prefers-reduced-motion, and dark mode queries.', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries'),
    cssCh('Transitions and Transformations', 'Smooth property transitions and 2D/3D transforms (translate, scale, rotate).', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions'),
    cssCh('Animations', '@keyframes, animation timing functions, and GPU-friendly animations.', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations', { difficulty: 'intermediate' }),
    cssCh('Pseudo-classes and Pseudo-elements', ':hover, :focus-visible, :nth-child, ::before, and ::after.', 'https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Selectors/Pseudo-classes_and_pseudo-elements'),
    cssCh('CSS Variables and Custom Properties', 'Defining reusable design tokens with --var() and dynamic theming.', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties', { difficulty: 'intermediate' }),
    cssCh('CSS Architecture and Maintainability', 'BEM, utility-first Tailwind CSS v4, and CSS modularization.', 'https://tailwindcss.com/docs/styling-with-utility-classes', { difficulty: 'intermediate' }),
    cssCh('Accessibility and Browser Compatibility', 'Color contrast ratios, focus rings, and feature queries (@supports).', 'https://developer.mozilla.org/en-US/docs/Learn/Accessibility/CSS_and_JavaScript', { difficulty: 'intermediate' }),
  ],

  'web-development:web-javascript': [
    webJsCh('Modern JavaScript and ECMAScript', 'ES6+ syntax, strict mode, and JavaScript in browser runtimes.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Introduction', 'https://javascript.info/intro', { difficulty: 'beginner' }),
    webJsCh('Variables, Types and Scope', 'let, const, block scope, lexical environment, and primitive vs reference types.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types', 'https://javascript.info/variables', { difficulty: 'beginner' }),
    webJsCh('Operators and Type Conversion', 'Strict equality ===, nullish coalescing ??, optional chaining ?., and coercion.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_Operators', 'https://javascript.info/type-conversions', { difficulty: 'beginner' }),
    webJsCh('Functions and Closures', 'Arrow functions, higher-order functions, callbacks, and lexical closures.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures', 'https://javascript.info/closure'),
    webJsCh('Objects, Arrays and Destructuring', 'Spread/rest operators, destructuring, and immutable array/object transforms.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment', 'https://javascript.info/destructuring-assignment'),
    webJsCh('DOM Manipulation', 'querySelector, classList, modifying text/attributes, and DocumentFragments.', 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction', 'https://javascript.info/modifying-document', { difficulty: 'beginner' }),
    webJsCh('DOM Events and Event Propagation', 'Event listeners, bubbling, capturing, stopPropagation, and delegation.', 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events', 'https://javascript.info/event-delegation'),
    webJsCh('Form Handling and Validation', 'Preventing default submit, FormData API, and client-side validation.', 'https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation', 'https://javascript.info/forms-submit'),
    webJsCh('Browser APIs', 'IntersectionObserver, Clipboard API, History API, and timers.', 'https://developer.mozilla.org/en-US/docs/Web/API', null),
    webJsCh('Fetch API and HTTP Requests', 'Making GET/POST JSON requests, AbortController, and response handling.', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch', 'https://javascript.info/fetch'),
    webJsCh('Promises and Async/Await', 'Chaining promises, Promise.allSettled, and async/await error handling.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises', 'https://javascript.info/async-await'),
    webJsCh('Event Loop and Concurrency Model', 'Call stack, task queue, microtasks, and avoiding main-thread blocking.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop', 'https://javascript.info/event-loop', { difficulty: 'advanced' }),
    webJsCh('Local Storage, Session Storage and Cookies', 'Client persistence trade-offs, JSON serialization, and cookie security flags.', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage', 'https://javascript.info/localstorage'),
    webJsCh('ES Modules and Code Organisation', 'import/export syntax, tree-shaking, and modular browser bundles.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules', 'https://javascript.info/modules-intro'),
    webJsCh('Error Handling and Debugging', 'try/catch, DevTools sources panel, network inspection, and breakpoints.', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch', 'https://javascript.info/debugging-chrome'),
    webJsCh('Browser Performance and Optimization', 'Debouncing, throttling, lazy loading, and minimizing layout thrashing.', 'https://developer.mozilla.org/en-US/docs/Web/Performance', null, { difficulty: 'advanced' }),
  ],

  'web-development:nodejs': [
    nodeCh('Introduction to Node.js and Runtime Architecture', 'V8 engine, libuv, single-threaded event loop, and server-side JS.', 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', { difficulty: 'beginner' }),
    nodeCh('Installation and Project Setup', 'Node LTS, nvm, package.json initialization, and running scripts.', 'https://nodejs.org/en/learn/getting-started/how-to-install-nodejs', { difficulty: 'beginner' }),
    nodeCh('Node.js Modules and Module Systems', 'CommonJS (require) vs ES Modules (import/export) in Node.js.', 'https://nodejs.org/api/esm.html', { difficulty: 'beginner' }),
    nodeCh('NPM and Package Management', 'Dependencies, devDependencies, semantic versioning, and package-lock.json.', 'https://docs.npmjs.com/about-npm', { difficulty: 'beginner' }),
    nodeCh('File System Module', 'Reading/writing files asynchronously with node:fs/promises and path.', 'https://nodejs.org/api/fs.html'),
    nodeCh('Events and Event Emitters', 'Observer pattern in Node.js using EventEmitter.', 'https://nodejs.org/api/events.html'),
    nodeCh('Asynchronous Programming', 'Callbacks, Promises, async/await, and util.promisify.', 'https://nodejs.org/en/learn/asynchronous-work/javascript-asynchronous-programming-and-callbacks'),
    nodeCh('Event Loop and Non-blocking I/O', 'Event loop phases, timers, poll phase, and process.nextTick.', 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick', { difficulty: 'advanced' }),
    nodeCh('Streams and Buffers', 'Readable, writable, transform streams, piping, and binary Buffer handling.', 'https://nodejs.org/api/stream.html', { difficulty: 'advanced' }),
    nodeCh('HTTP Module and Server Creation', 'Creating HTTP servers, parsing URLs, and handling request/response streams.', 'https://nodejs.org/api/http.html'),
    nodeCh('Environment Variables and Configuration', 'process.env, .env files, and separating secrets from source code.', 'https://nodejs.org/en/learn/command-line/how-to-read-environment-variables-from-nodejs'),
    nodeCh('Error Handling and Logging', 'Handling uncaught errors, structured logging, and graceful shutdown.', 'https://nodejs.org/api/errors.html'),
    nodeCh('Security Best Practices', 'Dependency auditing, rate limiting, input sanitization, and avoiding prototype pollution.', 'https://nodejs.org/en/learn/getting-started/security-best-practices', { difficulty: 'advanced' }),
    nodeCh('Testing Node.js Applications', 'Built-in node:test runner, assertions, and mocking.', 'https://nodejs.org/api/test.html'),
    nodeCh('Performance and Deployment', 'Clustering, worker threads, process managers, and cloud deployment.', 'https://nodejs.org/api/worker_threads.html', { difficulty: 'advanced' }),
  ],

  'web-development:express': [
    expressCh('Introduction to Express.js', 'Minimalist web framework for Node.js APIs and web servers.', 'https://expressjs.com/en/starter/installing.html', { difficulty: 'beginner' }),
    expressCh('Application Setup and Server Configuration', 'Creating express() app, app.listen(), and modular folder structure (MVC).', 'https://expressjs.com/en/starter/hello-world.html', { difficulty: 'beginner' }),
    expressCh('Routing and Route Parameters', 'express.Router, route params (:id), and query strings.', 'https://expressjs.com/en/guide/routing.html', { difficulty: 'beginner' }),
    expressCh('Request and Response Handling', 'express.json(), req.body, req.params, res.status().json().', 'https://expressjs.com/en/5x/api.html#req'),
    expressCh('Middleware Architecture', 'Application-level, router-level, and third-party middleware execution order.', 'https://expressjs.com/en/guide/using-middleware.html'),
    expressCh('REST API Development', 'Building clean CRUD controllers, services, and resource routes.', 'https://expressjs.com/en/guide/routing.html'),
    expressCh('Request Validation', 'Validating body, params, and queries with Zod or express-validator.', 'https://zod.dev/'),
    expressCh('Error Handling Middleware', 'Centralized 4-argument (err, req, res, next) error handlers.', 'https://expressjs.com/en/guide/error-handling.html'),
    expressCh('Authentication and Authorization', 'JWT verification middleware and role-based access control (RBAC).', 'https://expressjs.com/en/resources/middleware.html', { difficulty: 'advanced' }),
    expressCh('Session and Cookie Management', 'HTTP-only secure cookies with cookie-parser and express-session.', 'https://expressjs.com/en/resources/middleware/cookie-parser.html'),
    expressCh('File Upload Handling', 'Multipart/form-data uploads with Multer and file type/size validation.', 'https://expressjs.com/en/resources/middleware/multer.html'),
    expressCh('Database Integration', 'Connecting Express controllers to Mongoose / MongoDB or PostgreSQL.', 'https://expressjs.com/en/guide/database-integration.html'),
    expressCh('Security and CORS', 'Helmet, cors() origin allowlists, and express-rate-limit.', 'https://expressjs.com/en/advanced/best-practice-security.html', { difficulty: 'advanced' }),
    expressCh('API Testing', 'Integration testing Express routes with Supertest and Vitest/Jest.', 'https://expressjs.com/en/advanced/best-practice-performance.html'),
    expressCh('Application Deployment and Monitoring', 'Health endpoints, production logging, and deploying to Render/Railway.', 'https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html', { difficulty: 'advanced' }),
  ],

  'web-development:web-databases': [
    makeChapter({
      title: 'Database Fundamentals',
      description: 'Persistent storage, schemas, CRUD operations, and database roles in web apps.',
      difficulty: 'beginner',
      skills: ['Databases'],
      resources: [
        {
          title: 'PostgreSQL Official Tutorial',
          provider: 'PostgreSQL',
          description: 'Foundational relational database concepts and setup.',
          url: 'https://www.postgresql.org/docs/current/tutorial.html',
          resourceType: 'documentation',
          difficulty: 'beginner',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Relational and Non-relational Databases',
      description: 'Comparing SQL (PostgreSQL/MySQL) and NoSQL (MongoDB/Redis) for web workloads.',
      difficulty: 'beginner',
      skills: ['Databases', 'SQL', 'MongoDB'],
      resources: [
        {
          title: 'MongoDB: Relational vs Non-Relational Databases',
          provider: 'MongoDB',
          description: 'When to choose document databases versus relational tables.',
          url: 'https://www.mongodb.com/resources/compare/relational-vs-non-relational-databases',
          resourceType: 'article',
          difficulty: 'beginner',
        },
      ],
    }),
    makeChapter({
      title: 'SQL Basics and CRUD Operations',
      description: 'SELECT, INSERT, UPDATE, DELETE, WHERE clauses, and ordering.',
      difficulty: 'beginner',
      skills: ['SQL'],
      resources: [
        {
          title: 'PostgreSQL Docs: SQL Language',
          provider: 'PostgreSQL',
          description: 'Official SQL querying and data manipulation guide.',
          url: 'https://www.postgresql.org/docs/current/tutorial-sql.html',
          resourceType: 'documentation',
          difficulty: 'beginner',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Database Schema Design',
      description: 'Modeling entities, data types, constraints, and avoiding redundant data.',
      difficulty: 'intermediate',
      skills: ['Databases', 'Database Design'],
      resources: [
        {
          title: 'MongoDB Schema Design Best Practices',
          provider: 'MongoDB',
          description: 'Embedding vs referencing and data modeling patterns.',
          url: 'https://www.mongodb.com/docs/manual/data-modeling/',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Relationships and Foreign Keys',
      description: 'One-to-One, One-to-Many, and Many-to-Many relationships with referential integrity.',
      difficulty: 'intermediate',
      skills: ['SQL', 'Databases'],
      resources: [
        {
          title: 'PostgreSQL Docs: Foreign Keys',
          provider: 'PostgreSQL',
          description: 'Defining foreign keys, ON DELETE CASCADE, and join tables.',
          url: 'https://www.postgresql.org/docs/current/tutorial-fk.html',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Joins and Aggregation',
      description: 'INNER/LEFT joins, GROUP BY, COUNT/SUM/AVG, and HAVING.',
      difficulty: 'intermediate',
      skills: ['SQL'],
      resources: [
        {
          title: 'PostgreSQL Docs: Joins & Aggregate Functions',
          provider: 'PostgreSQL',
          description: 'Joining tables and computing summary metrics in SQL.',
          url: 'https://www.postgresql.org/docs/current/tutorial-join.html',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Indexing and Query Optimization',
      description: 'B-Tree indexes, compound indexes, EXPLAIN plans, and avoiding N+1 queries.',
      difficulty: 'advanced',
      skills: ['Databases'],
      resources: [
        {
          title: 'PostgreSQL Docs: Indexes',
          provider: 'PostgreSQL',
          description: 'How indexes accelerate read queries and their write trade-offs.',
          url: 'https://www.postgresql.org/docs/current/indexes.html',
          resourceType: 'documentation',
          difficulty: 'advanced',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Transactions and ACID Properties',
      description: 'Atomicity, Consistency, Isolation, Durability, and multi-document transactions.',
      difficulty: 'intermediate',
      skills: ['Databases'],
      resources: [
        {
          title: 'PostgreSQL Docs: Transactions',
          provider: 'PostgreSQL',
          description: 'BEGIN, COMMIT, ROLLBACK, and isolation levels.',
          url: 'https://www.postgresql.org/docs/current/tutorial-transactions.html',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'MongoDB Fundamentals',
      description: 'BSON documents, ObjectIds, Atlas clusters, and CRUD basics.',
      difficulty: 'beginner',
      skills: ['MongoDB'],
      resources: [
        {
          title: 'MongoDB Manual: Introduction',
          provider: 'MongoDB',
          description: 'Official introduction to MongoDB documents and collections.',
          url: 'https://www.mongodb.com/docs/manual/introduction/',
          resourceType: 'documentation',
          difficulty: 'beginner',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'MongoDB Documents and Collections',
      description: 'Designing flexible document schemas, validation rules, and Mongoose schemas.',
      difficulty: 'intermediate',
      skills: ['MongoDB', 'Mongoose'],
      resources: [
        {
          title: 'Mongoose Official Documentation: Schemas',
          provider: 'MongooseJS',
          description: 'Defining typed Mongoose schemas, defaults, and indexes.',
          url: 'https://mongoosejs.com/docs/guide.html',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'MongoDB Queries and Aggregation Pipeline',
      description: '$match, $group, $lookup, $project, and real-time analytics pipelines.',
      difficulty: 'intermediate',
      skills: ['MongoDB'],
      resources: [
        {
          title: 'MongoDB Docs: Aggregation Pipeline',
          provider: 'MongoDB',
          description: 'Official reference for multi-stage MongoDB aggregation.',
          url: 'https://www.mongodb.com/docs/manual/core/aggregation-pipeline/',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Database Integration with Backend Applications',
      description: 'Connection pooling, ODM/ORM patterns, and clean service-layer queries.',
      difficulty: 'intermediate',
      skills: ['Node.js', 'MongoDB'],
      resources: [
        {
          title: 'Mongoose Docs: Connections',
          provider: 'MongooseJS',
          description: 'Managing persistent database connections and error events in Node.js.',
          url: 'https://mongoosejs.com/docs/connections.html',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Migrations and Schema Management',
      description: 'Versioned schema evolution, backward-compatible migrations, and seeding.',
      difficulty: 'intermediate',
      skills: ['Databases'],
      resources: [
        {
          title: 'Prisma Docs: Migrate Overview',
          provider: 'Prisma',
          description: 'Modern declarative schema migrations for SQL databases.',
          url: 'https://www.prisma.io/docs/orm/prisma-migrate',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Database Security and Backup',
      description: 'Least-privilege DB users, parameterized queries, TLS, and automated backups.',
      difficulty: 'advanced',
      skills: ['Databases', 'Security'],
      resources: [
        {
          title: 'OWASP SQL Injection Prevention Cheat Sheet',
          provider: 'OWASP',
          description: 'Authoritative security guide for preventing query injection.',
          url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
          resourceType: 'documentation',
          difficulty: 'intermediate',
          isOfficial: true,
        },
      ],
    }),
    makeChapter({
      title: 'Database Scalability',
      description: 'Read replicas, connection pooling, sharding, and Redis caching layers.',
      difficulty: 'advanced',
      skills: ['Databases', 'System Design'],
      resources: [
        {
          title: 'MongoDB Docs: Sharding',
          provider: 'MongoDB',
          description: 'Horizontal scaling across distributed shards.',
          url: 'https://www.mongodb.com/docs/manual/sharding/',
          resourceType: 'documentation',
          difficulty: 'advanced',
          isOfficial: true,
        },
      ],
    }),
  ],

  'web-development:full-stack-development': [
    makeChapter({ title: 'Introduction to Full Stack Architecture', description: 'End-to-end web system layers: UI, API server, database, and hosting.', difficulty: 'beginner', skills: ['Full Stack'], resources: [{ title: 'MDN: Client-Server Overview', provider: 'MDN Web Docs', description: 'How modern full-stack web apps communicate.', url: 'https://developer.mozilla.org/en-US/docs/Learn/Server-side/First_steps/Client-Server_overview', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Frontend and Backend Fundamentals', description: 'Separating presentation, business logic, and data persistence cleanly.', difficulty: 'beginner', skills: ['Full Stack'], resources: [{ title: 'React Official Docs: Thinking in React', provider: 'React.dev', description: 'Structuring maintainable frontend UIs.', url: 'https://react.dev/learn/thinking-in-react', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Client-Server Architecture', description: 'HTTP lifecycle, DNS, CORS, and stateless API contracts.', difficulty: 'beginner', skills: ['Full Stack'], resources: [{ title: 'MDN: HTTP Overview', provider: 'MDN Web Docs', description: 'Client-server protocol fundamentals.', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Frontend and Backend Integration', description: 'Connecting React SPA services with Express REST endpoints.', difficulty: 'intermediate', skills: ['React', 'Express.js'], resources: [{ title: 'MDN: Using the Fetch API', provider: 'MDN Web Docs', description: 'Sending authenticated JSON requests from frontend to backend.', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'REST API Communication', description: 'Reusable API clients, loading/error states, and toast notifications.', difficulty: 'intermediate', skills: ['REST APIs'], resources: [{ title: 'MDN: HTTP Methods', provider: 'MDN Web Docs', description: 'Standard REST operations and response status handling.', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Database Design and Integration', description: 'Connecting Mongoose/MongoDB models to Express MVC services.', difficulty: 'intermediate', skills: ['MongoDB', 'Express.js'], resources: [{ title: 'Mongoose Official Guide', provider: 'MongooseJS', description: 'Models, validation, and relational population.', url: 'https://mongoosejs.com/docs/guide.html', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Authentication and Authorization', description: 'HTTP-only JWT cookies, bcrypt password hashing, and role-protected routes.', difficulty: 'intermediate', skills: ['Security', 'Full Stack'], resources: [{ title: 'OWASP Authentication Cheat Sheet', provider: 'OWASP', description: 'Secure authentication and session management guidelines.', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'State Management', description: 'Local UI state, React Context, and synchronizing server state.', difficulty: 'intermediate', skills: ['React'], resources: [{ title: 'React Docs: Managing State', provider: 'React.dev', description: 'Official patterns for structuring frontend state.', url: 'https://react.dev/learn/managing-state', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Form Handling and Validation', description: 'Client-side UX validation paired with strict backend schema validation.', difficulty: 'intermediate', skills: ['Full Stack'], resources: [{ title: 'Zod Official Documentation', provider: 'Zod', description: 'Type-safe schema validation for forms and APIs.', url: 'https://zod.dev/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Error Handling and Application Logging', description: 'Centralized Express error middleware, graceful UI fallbacks, and structured logs.', difficulty: 'intermediate', skills: ['Node.js', 'Express.js'], resources: [{ title: 'Express Docs: Error Handling', provider: 'ExpressJS.com', description: 'Handling sync and async errors in Express.', url: 'https://expressjs.com/en/guide/error-handling.html', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Application Security', description: 'XSS, CSRF, CORS allowlists, rate limiting, and environment secrets.', difficulty: 'advanced', skills: ['Security'], resources: [{ title: 'OWASP Top Ten Web Security Risks', provider: 'OWASP', description: 'Industry standard checklist for securing web applications.', url: 'https://owasp.org/www-project-top-ten/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Testing Frontend and Backend', description: 'Unit, integration, and end-to-end testing strategies.', difficulty: 'intermediate', skills: ['Testing'], resources: [{ title: 'Vitest Official Documentation', provider: 'Vitest', description: 'Fast unit and integration testing for modern JS/React projects.', url: 'https://vitest.dev/guide/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Performance Optimization', description: 'Bundle splitting, database indexing, caching, and Core Web Vitals.', difficulty: 'advanced', skills: ['Performance'], resources: [{ title: 'web.dev: Core Web Vitals', provider: 'Google web.dev', description: 'Measuring and improving LCP, INP, and CLS.', url: 'https://web.dev/articles/vitals', resourceType: 'article', difficulty: 'intermediate' }] }),
    makeChapter({ title: 'Environment Configuration', description: 'Managing .env secrets across development, staging, and production.', difficulty: 'beginner', skills: ['Full Stack'], resources: [{ title: 'Vite Env Variables & Modes', provider: 'Vite', description: 'Safe separation of client VITE_ vars and private server secrets.', url: 'https://vite.dev/guide/env-and-mode', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Deployment and Hosting', description: 'Deploying React frontends to Vercel and Node/Express APIs to Render.', difficulty: 'intermediate', skills: ['Deployment'], resources: [{ title: 'Vercel Official Documentation', provider: 'Vercel', description: 'Deploying Vite/React apps with custom domains and env vars.', url: 'https://vercel.com/docs', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'CI/CD and Monitoring', description: 'Automated build/test pipelines with GitHub Actions and uptime checks.', difficulty: 'advanced', skills: ['CI/CD'], resources: [{ title: 'GitHub Actions Documentation', provider: 'GitHub', description: 'Automating lint, test, and deployment workflows.', url: 'https://docs.github.com/en/actions', resourceType: 'documentation', isOfficial: true }] }),
  ],
};
