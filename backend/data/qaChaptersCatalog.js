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
        `Understand the principles of ${title}`,
        `Apply ${title} in real-world QA workflows`,
      ],
      importantConcepts: concepts.length ? concepts : [title],
      prerequisites: ['Basic software development & web fundamentals'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const apiCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['API Testing'],
    resources: [
      {
        title: `Postman Learning Center: ${title}`,
        provider: 'Postman',
        description: `Official Postman documentation and workflow guide for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
      ...(extra.resources || []),
    ],
  });

const qaCh = (title, description, url, provider = 'Guru99', isOfficial = false, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: [extra.skill || 'Software Testing'],
    resources: [
      {
        title: `${provider}: ${title}`,
        provider,
        description: `Detailed QA tutorial and examples covering ${title}.`,
        url,
        resourceType: isOfficial ? 'documentation' : 'article',
        difficulty: extra.difficulty || 'beginner',
        isOfficial,
      },
    ],
  });

const selCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Selenium', 'Automation Testing'],
    resources: [
      {
        title: `Selenium Official Docs: ${title}`,
        provider: 'Selenium.dev',
        description: `Official Selenium WebDriver documentation for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const perfCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Performance Testing'],
    resources: [
      {
        title: `Apache JMeter Docs: ${title}`,
        provider: 'Apache JMeter',
        description: `Official Apache JMeter user manual covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

export const QA_CHAPTERS_CATALOG = {
  'qa-engineering:api-testing': [
    apiCh('Introduction to API Testing', 'Why API testing catches regressions early in the testing pyramid.', 'https://learning.postman.com/docs/getting-started/overview/', { difficulty: 'beginner' }),
    apiCh('API Architecture and HTTP Fundamentals', 'Request/response lifecycle, endpoints, and client-server contracts.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', { difficulty: 'beginner' }),
    apiCh('REST API Testing', 'Validating RESTful CRUD endpoints and stateless resource behavior.', 'https://learning.postman.com/docs/sending-requests/requests/', { difficulty: 'beginner' }),
    apiCh('HTTP Methods and Status Codes', 'Verifying GET/POST/PUT/PATCH/DELETE and 2xx/4xx/5xx responses.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', { difficulty: 'beginner' }),
    apiCh('Request Parameters, Headers and Payloads', 'Testing path params, query strings, Content-Type headers, and JSON bodies.', 'https://learning.postman.com/docs/sending-requests/create-requests/parameters/'),
    apiCh('JSON and XML Validation', 'Parsing structured JSON/XML responses and checking field types.', 'https://learning.postman.com/docs/writing-scripts/test-scripts/'),
    apiCh('Positive and Negative API Testing', 'Testing valid payloads, missing fields, invalid types, and boundary values.', 'https://learning.postman.com/docs/writing-scripts/script-references/test-examples/'),
    apiCh('Authentication and Authorization Testing', 'Testing Bearer JWT tokens, API keys, cookies, and 401/403 RBAC rules.', 'https://learning.postman.com/docs/sending-requests/authorization/authorization/'),
    apiCh('API Response Validation', 'Asserting response body values, headers, and latency thresholds.', 'https://learning.postman.com/docs/writing-scripts/test-scripts/'),
    apiCh('Schema and Contract Testing', 'Validating API responses against JSON Schema / OpenAPI contracts.', 'https://learning.postman.com/docs/designing-and-developing-your-api/validating-apis/', { difficulty: 'advanced' }),
    apiCh('API Integration Testing', 'Chaining multi-step workflows (signup -> login -> create -> verify).', 'https://learning.postman.com/docs/running-collections/building-workflows/'),
    apiCh('API Performance and Security Testing', 'Checking rate limits, injection defenses, and response time SLAs.', 'https://owasp.org/www-project-api-security/', { difficulty: 'advanced' }),
    apiCh('Postman Fundamentals', 'Collections, environments, variables, and Newman CLI runs.', 'https://learning.postman.com/docs/collections/collections-overview/', { difficulty: 'beginner' }),
    apiCh('Automated API Testing', 'Running automated API test suites in CI/CD with Newman or Supertest.', 'https://learning.postman.com/docs/collections/using-newman-cli/command-line-integration-with-newman/'),
    apiCh('API Testing Best Practices', 'Idempotent test data, isolated environments, and deterministic assertions.', 'https://learning.postman.com/docs/writing-scripts/test-scripts/'),
  ],

  'qa-engineering:software-testing': [
    qaCh('Introduction to Software Testing', 'Why software testing matters, cost of defects, and QA vs QC.', 'https://www.geeksforgeeks.org/software-testing-basics/', 'GeeksforGeeks'),
    qaCh('Software Development Life Cycle and Testing Life Cycle', 'Mapping SDLC phases to STLC (Requirement Analysis to Test Closure).', 'https://www.geeksforgeeks.org/software-testing-life-cycle-stlc/', 'GeeksforGeeks'),
    qaCh('Verification and Validation', 'Static verification (reviews) vs dynamic validation (executing tests).', 'https://www.geeksforgeeks.org/differences-between-verification-and-validation/', 'GeeksforGeeks'),
    qaCh('Principles of Software Testing', '7 ISTQB principles: exhaustive testing is impossible, defect clustering, pesticide paradox.', 'https://www.geeksforgeeks.org/7-principles-of-software-testing/', 'GeeksforGeeks'),
    qaCh('Levels of Testing', 'Unit, Integration, System, and Acceptance testing.', 'https://www.geeksforgeeks.org/levels-of-software-testing/', 'GeeksforGeeks'),
    qaCh('Types of Software Testing', 'Overview of manual, automated, static, dynamic, and exploratory testing.', 'https://www.geeksforgeeks.org/types-software-testing/', 'GeeksforGeeks'),
    qaCh('Functional and Non-functional Testing', 'Testing business features vs performance, security, and usability.', 'https://www.geeksforgeeks.org/functional-vs-non-functional-testing/', 'GeeksforGeeks'),
    qaCh('Regression and Retesting', 'Verifying bug fixes (retesting) and ensuring no unintended side effects (regression).', 'https://www.geeksforgeeks.org/regression-testing/', 'GeeksforGeeks'),
    qaCh('Smoke and Sanity Testing', 'Build verification (smoke) vs narrow post-change checks (sanity).', 'https://www.geeksforgeeks.org/difference-between-smoke-and-sanity-testing/', 'GeeksforGeeks'),
    qaCh('Integration and System Testing', 'Top-down, bottom-up, big-bang integration and end-to-end system validation.', 'https://www.geeksforgeeks.org/software-engineering-integration-testing/', 'GeeksforGeeks', false, { difficulty: 'intermediate' }),
    qaCh('Acceptance Testing', 'User Acceptance Testing (UAT), alpha, and beta releases.', 'https://www.geeksforgeeks.org/user-acceptance-testing-uat/', 'GeeksforGeeks'),
    qaCh('Defect Life Cycle', 'New, Assigned, Open, Fixed, Retest, Verified, Reopened, and Closed states.', 'https://www.geeksforgeeks.org/bug-life-cycle-in-software-testing/', 'GeeksforGeeks'),
    qaCh('Test Management and Reporting', 'Test plans, execution metrics, defect density, and sign-off reports.', 'https://www.geeksforgeeks.org/test-plan-in-software-testing/', 'GeeksforGeeks', false, { difficulty: 'intermediate' }),
    qaCh('Software Testing Methodologies', 'Waterfall QA, Agile continuous testing, and Shift-Left testing.', 'https://www.atlassian.com/continuous-delivery/software-testing', 'Atlassian'),
    qaCh('Testing Best Practices', 'Writing clear, independent, maintainable tests and prioritizing risk.', 'https://www.geeksforgeeks.org/software-testing-best-practices/', 'GeeksforGeeks'),
  ],

  'qa-engineering:manual-testing': [
    qaCh('Introduction to Manual Testing', 'Role of human judgment, usability checks, and exploratory discovery.', 'https://www.geeksforgeeks.org/software-testing-manual-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Software Testing Fundamentals', 'Errors, defects/bugs, failures, severity vs priority.', 'https://www.geeksforgeeks.org/difference-between-severity-and-priority-in-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Requirement Analysis', 'Reviewing SRS/user stories for testability and edge cases.', 'https://www.geeksforgeeks.org/software-testing-life-cycle-stlc/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Test Planning', 'Defining scope, test environment, schedule, entry/exit criteria.', 'https://www.geeksforgeeks.org/test-plan-in-software-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Test Scenario Identification', 'Deriving high-level end-to-end scenarios from user journeys.', 'https://www.geeksforgeeks.org/test-scenario-in-software-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Test Case Execution', 'Running steps, recording actual vs expected results, and attaching evidence.', 'https://www.geeksforgeeks.org/test-case-execution/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Positive and Negative Testing', 'Validating happy paths alongside invalid inputs and error messages.', 'https://www.geeksforgeeks.org/positive-and-negative-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Boundary Value Analysis', 'Testing min, min+1, nominal, max-1, and max input boundaries.', 'https://www.geeksforgeeks.org/software-testing-boundary-value-analysis/', 'GeeksforGeeks', false, { skill: 'Manual Testing', difficulty: 'intermediate' }),
    qaCh('Equivalence Partitioning', 'Grouping valid and invalid input ranges to minimize redundant tests.', 'https://www.geeksforgeeks.org/equivalence-partitioning-method/', 'GeeksforGeeks', false, { skill: 'Manual Testing', difficulty: 'intermediate' }),
    qaCh('Decision Table Testing', 'Mapping multi-condition business rules to expected actions.', 'https://www.geeksforgeeks.org/decision-table-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing', difficulty: 'intermediate' }),
    qaCh('State Transition Testing', 'Testing state machines such as login lockouts and order lifecycles.', 'https://www.geeksforgeeks.org/state-transition-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing', difficulty: 'intermediate' }),
    qaCh('Exploratory Testing', 'Time-boxed charter-based testing to uncover unexpected defects.', 'https://www.geeksforgeeks.org/exploratory-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Defect Reporting and Tracking', 'Writing reproducible bug reports with steps, logs, and screenshots.', 'https://www.geeksforgeeks.org/bug-report-in-software-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Regression Testing', 'Re-verifying core workflows before every release.', 'https://www.geeksforgeeks.org/regression-testing/', 'GeeksforGeeks', false, { skill: 'Manual Testing' }),
    qaCh('Real-world Manual Testing Workflow', 'End-to-end sprint QA workflow from story kickoff to release sign-off.', 'https://www.atlassian.com/agile/software-development/testing', 'Atlassian', false, { skill: 'Manual Testing' }),
  ],

  'qa-engineering:test-cases': [
    qaCh('Introduction to Test Cases', 'What makes a clear, deterministic, and reusable test case.', 'https://www.geeksforgeeks.org/test-case/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Test Case Structure and Components', 'Test ID, preconditions, steps, test data, expected result, and status.', 'https://www.geeksforgeeks.org/test-case-design-in-software-testing/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Test Scenario Identification', 'Breaking user stories into testable scenarios.', 'https://www.geeksforgeeks.org/test-scenario-in-software-testing/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Requirement-Based Test Case Design', 'Mapping acceptance criteria directly to test cases.', 'https://www.geeksforgeeks.org/requirements-traceability-matrix/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Positive Test Cases', 'Verifying expected behavior with valid user flows.', 'https://www.geeksforgeeks.org/positive-and-negative-testing/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Negative Test Cases', 'Handling invalid credentials, empty fields, and expired tokens gracefully.', 'https://www.geeksforgeeks.org/positive-and-negative-testing/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Boundary Value Analysis', 'Testing edge limits (e.g., password length 7, 8, 64, 65).', 'https://www.geeksforgeeks.org/software-testing-boundary-value-analysis/', 'GeeksforGeeks', false, { skill: 'Test Design', difficulty: 'intermediate' }),
    qaCh('Equivalence Partitioning', 'Partitioning valid/invalid age, price, or quantity ranges.', 'https://www.geeksforgeeks.org/equivalence-partitioning-method/', 'GeeksforGeeks', false, { skill: 'Test Design', difficulty: 'intermediate' }),
    qaCh('Decision Table Test Design', 'Testing discount, shipping, and eligibility rule combinations.', 'https://www.geeksforgeeks.org/decision-table-testing/', 'GeeksforGeeks', false, { skill: 'Test Design', difficulty: 'intermediate' }),
    qaCh('State Transition Test Design', 'Testing account lockouts after N failed login attempts.', 'https://www.geeksforgeeks.org/state-transition-testing/', 'GeeksforGeeks', false, { skill: 'Test Design', difficulty: 'intermediate' }),
    qaCh('Test Data Preparation', 'Creating realistic synthetic test datasets and edge-case fixtures.', 'https://www.geeksforgeeks.org/test-data-in-software-testing/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Test Case Prioritisation', 'Ranking P0/P1 critical smoke and payment tests first.', 'https://www.geeksforgeeks.org/test-case-prioritization/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Test Case Review and Maintenance', 'Peer-reviewing suites and pruning obsolete test cases.', 'https://www.geeksforgeeks.org/test-case/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Traceability Matrix', 'Requirements Traceability Matrix (RTM) ensuring 100% requirement coverage.', 'https://www.geeksforgeeks.org/requirements-traceability-matrix/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
    qaCh('Real-world Test Case Examples', 'Practical test cases for login pages, registration forms, payment workflows, e-commerce carts, and REST APIs.', 'https://www.geeksforgeeks.org/test-cases-for-login-page/', 'GeeksforGeeks', false, { skill: 'Test Design' }),
  ],

  'qa-engineering:automation-testing': [
    qaCh('Introduction to Automation Testing', 'When to automate, ROI, and automated regression suites.', 'https://www.geeksforgeeks.org/automation-testing-software-testing/', 'GeeksforGeeks', false, { skill: 'Automation Testing' }),
    qaCh('Manual vs Automation Testing', 'Balancing human exploratory QA with automated repeatable checks.', 'https://www.geeksforgeeks.org/differences-between-manual-and-automation-testing/', 'GeeksforGeeks', false, { skill: 'Automation Testing' }),
    qaCh('Automation Testing Frameworks', 'Linear, Modular, Data-Driven, Keyword-Driven, and Hybrid frameworks.', 'https://www.geeksforgeeks.org/test-automation-frameworks/', 'GeeksforGeeks', false, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Automation Test Strategy', 'Applying the Testing Pyramid (Unit -> API -> UI).', 'https://martinfowler.com/articles/practical-test-pyramid.html', 'martinfowler.com', false, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Test Automation Architecture', 'Separating drivers, page objects, test data, utilities, and assertions.', 'https://www.selenium.dev/documentation/test_practices/encouraged/page_object_models/', 'Selenium.dev', true, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Test Script Development', 'Writing clean, independent, deterministic automated tests.', 'https://playwright.dev/docs/best-practices', 'Playwright Docs', true, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Data-Driven Testing', 'Parameterizing tests from JSON, CSV, or Excel datasets.', 'https://www.geeksforgeeks.org/data-driven-testing/', 'GeeksforGeeks', false, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Keyword-Driven Testing', 'Action-word abstraction separating test steps from underlying code.', 'https://www.geeksforgeeks.org/keyword-driven-framework/', 'GeeksforGeeks', false, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Behaviour-Driven Development', 'Given-When-Then Gherkin feature files with Cucumber.', 'https://cucumber.io/docs/bdd/', 'Cucumber Docs', true, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Object-Oriented Test Automation', 'Applying encapsulation and base page inheritance cleanly in test suites.', 'https://www.selenium.dev/documentation/test_practices/encouraged/page_object_models/', 'Selenium.dev', true, { skill: 'Automation Testing', difficulty: 'intermediate' }),
    qaCh('Test Execution and Reporting', 'HTML reports, Allure dashboards, screenshots on failure, and logs.', 'https://allurereport.org/docs/', 'Allure Report', true, { skill: 'Automation Testing' }),
    qaCh('Test Framework Integration', 'Integrating TestNG, JUnit 5, Pytest, or Vitest assertions and hooks.', 'https://junit.org/junit5/docs/current/user-guide/', 'JUnit 5', true, { skill: 'Automation Testing' }),
    qaCh('CI/CD Integration', 'Running automated tests automatically on every pull request in GitHub Actions.', 'https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing', 'GitHub Docs', true, { skill: 'Automation Testing', difficulty: 'advanced' }),
    qaCh('Automation Maintenance', 'Eliminating flaky selectors, race conditions, and brittle waits.', 'https://playwright.dev/docs/best-practices', 'Playwright Docs', true, { skill: 'Automation Testing', difficulty: 'advanced' }),
    qaCh('Best Practices and Common Challenges', 'Test isolation, parallel execution, and managing test environments.', 'https://www.selenium.dev/documentation/test_practices/encouraged/', 'Selenium.dev', true, { skill: 'Automation Testing', difficulty: 'advanced' }),
  ],

  'qa-engineering:selenium': [
    selCh('Introduction to Selenium', 'Selenium WebDriver, IDE, and Grid ecosystem overview.', 'https://www.selenium.dev/documentation/overview/', { difficulty: 'beginner' }),
    selCh('Selenium Architecture', 'W3C WebDriver protocol communication between test scripts and browser drivers.', 'https://www.selenium.dev/documentation/webdriver/', { difficulty: 'beginner' }),
    selCh('Selenium WebDriver Setup', 'Installing Selenium dependencies in Java/Python/JS and launching browsers.', 'https://www.selenium.dev/documentation/webdriver/getting_started/', { difficulty: 'beginner' }),
    selCh('Browser Drivers and Configuration', 'ChromeOptions, headless mode, timeouts, and Selenium Manager.', 'https://www.selenium.dev/documentation/webdriver/drivers/options/', { difficulty: 'beginner' }),
    selCh('Locators: ID, Name, CSS and XPath', 'Choosing resilient CSS selectors and relative XPath expressions.', 'https://www.selenium.dev/documentation/webdriver/elements/locators/', { difficulty: 'beginner' }),
    selCh('WebElement Operations', 'click(), sendKeys(), clear(), getText(), and isDisplayed().', 'https://www.selenium.dev/documentation/webdriver/elements/interactions/', { difficulty: 'beginner' }),
    selCh('Browser Navigation and Commands', 'get(), navigate().back/forward/refresh, and window properties.', 'https://www.selenium.dev/documentation/webdriver/interactions/navigation/', { difficulty: 'beginner' }),
    selCh('Handling Forms and Dropdowns', 'Select class, checkboxes, radio buttons, and file upload inputs.', 'https://www.selenium.dev/documentation/webdriver/support_features/select_lists/'),
    selCh('Alerts, Frames and Windows', 'Switching context with switchTo().alert(), frame(), and window().', 'https://www.selenium.dev/documentation/webdriver/interactions/alerts/'),
    selCh('Synchronisation and Waits', 'Implicit waits, Explicit WebDriverWait, and ExpectedConditions.', 'https://www.selenium.dev/documentation/webdriver/waits/'),
    selCh('Mouse and Keyboard Actions', 'Hover, drag-and-drop, double click, and key chords with Actions API.', 'https://www.selenium.dev/documentation/webdriver/actions_api/'),
    selCh('TestNG or JUnit Integration', 'Annotations (@BeforeMethod, @Test), assertions, and test suites.', 'https://testng.org/doc/documentation-main.html'),
    selCh('Page Object Model', 'Encapsulating page locators and actions for maintainable test suites.', 'https://www.selenium.dev/documentation/test_practices/encouraged/page_object_models/', { difficulty: 'advanced' }),
    selCh('Data-Driven and Parallel Testing', 'Running parameterized tests across parallel browser threads.', 'https://www.selenium.dev/documentation/grid/', { difficulty: 'advanced' }),
    selCh('Screenshots and Test Reporting', 'Capturing TakesScreenshot on test failure and attaching to reports.', 'https://www.selenium.dev/documentation/webdriver/interactions/windows/#takescreenshot'),
    selCh('Selenium Grid', 'Distributing tests across Hub and Nodes or Dockerized browsers.', 'https://www.selenium.dev/documentation/grid/', { difficulty: 'advanced' }),
    selCh('CI/CD Integration', 'Executing headless Selenium suites inside GitHub Actions or Jenkins.', 'https://www.selenium.dev/documentation/webdriver/drivers/options/', { difficulty: 'advanced' }),
  ],

  'qa-engineering:performance-testing': [
    perfCh('Introduction to Performance Testing', 'Speed, scalability, and stability validation under load.', 'https://jmeter.apache.org/usermanual/index.html', { difficulty: 'beginner' }),
    perfCh('Performance Testing Types', 'Overview of load, stress, spike, endurance, and volume testing.', 'https://www.geeksforgeeks.org/performance-testing-software-testing/', { difficulty: 'beginner' }),
    perfCh('Load Testing', 'Simulating expected concurrent user traffic and measuring SLAs.', 'https://jmeter.apache.org/usermanual/build-web-test-plan.html', { difficulty: 'beginner' }),
    perfCh('Stress Testing', 'Pushing systems beyond peak capacity to find breaking points and recovery behavior.', 'https://www.geeksforgeeks.org/stress-testing-software-testing/'),
    perfCh('Spike Testing', 'Testing sudden extreme traffic bursts and auto-scaling responsiveness.', 'https://www.geeksforgeeks.org/spike-testing-software-testing/'),
    perfCh('Endurance Testing', 'Soak testing over hours to detect memory leaks and connection exhaustion.', 'https://www.geeksforgeeks.org/endurance-testing-software-testing/'),
    perfCh('Performance Testing Metrics', 'p50/p95/p99 latency, error rate, CPU, and memory utilization.', 'https://jmeter.apache.org/usermanual/glossary.html'),
    perfCh('Response Time and Throughput', 'Requests per second (RPS), latency percentiles, and Little’s Law.', 'https://jmeter.apache.org/usermanual/glossary.html'),
    perfCh('Concurrent Users and Workload Models', 'Thread groups, ramp-up periods, think time, and pacing.', 'https://jmeter.apache.org/usermanual/test_plan.html'),
    perfCh('Performance Test Planning', 'Defining SLAs, target user journeys, and test environment parity.', 'https://jmeter.apache.org/usermanual/best-practices.html'),
    perfCh('Test Script Design', 'HTTP samplers, correlation (extracting dynamic tokens), and CSV data sets.', 'https://jmeter.apache.org/usermanual/build-adv-web-test-plan.html', { difficulty: 'advanced' }),
    perfCh('JMeter Fundamentals', 'Test Plan, Thread Group, Samplers, Assertions, and non-GUI CLI execution.', 'https://jmeter.apache.org/usermanual/get-started.html', { difficulty: 'beginner' }),
    perfCh('Bottleneck Identification', 'Pinpointing slow DB queries, thread contention, and GC pauses.', 'https://jmeter.apache.org/usermanual/generating-dashboard.html', { difficulty: 'advanced' }),
    perfCh('Performance Monitoring and Reporting', 'Generating JMeter HTML dashboards and correlating APM metrics.', 'https://jmeter.apache.org/usermanual/generating-dashboard.html'),
    perfCh('Performance Optimization', 'Caching, connection pooling, indexing, and payload compression.', 'https://web.dev/articles/vitals', { difficulty: 'advanced' }),
    perfCh('Real-world Performance Testing', 'End-to-end API & checkout load test walkthrough.', 'https://jmeter.apache.org/usermanual/best-practices.html', { difficulty: 'advanced' }),
  ],
};
