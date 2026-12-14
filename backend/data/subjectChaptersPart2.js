export const SUBJECT_CHAPTERS_PART_2 = {
  'software-testing': [
    {
      title: 'Software Testing Levels & Quality Gates',
      slug: 'testing-levels-quality-gates',
      description: 'Unit, integration, system, and user acceptance testing across the SDLC.',
      topics: [
        {
          title: 'Verification vs Validation & Testing Levels',
          slug: 'verification-validation-levels',
          description: 'Distinguish unit, integration, system, and regression testing.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'Verification checks "Are we building the product right?" (code reviews, unit & integration tests against specs), while Validation checks "Are we building the right product?" (UAT and end-to-end flows). Regression testing ensures new changes do not break previously working features.',
          diagram: {
            type: 'layers',
            title: 'Software Testing Levels',
            nodes: [
              { label: 'Unit Testing', sublabel: 'Individual functions/classes', highlight: true },
              { label: 'Integration Testing', sublabel: 'API + Database contracts' },
              { label: 'System / E2E Testing', sublabel: 'Full user workflows' },
              { label: 'Acceptance Testing (UAT)', sublabel: 'Business requirements' },
            ],
          },
          learningObjectives: [
            'Differentiate verification and validation',
            'Select the right test level for a given defect risk',
          ],
          importantConcepts: ['Regression Testing', 'Smoke vs Sanity Testing', 'Defect Lifecycle'],
          prerequisites: ['Software Engineering basics'],
          skills: ['Software Testing', 'QA Engineering'],
          resources: [
            { title: 'Guru99: Software Testing Tutorial', provider: 'Guru99', url: 'https://www.guru99.com/software-testing.html', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'manual-testing': [
    {
      title: 'Black-Box Techniques & Bug Reporting',
      slug: 'black-box-bug-reporting',
      description: 'Equivalence partitioning, boundary value analysis, and reproducible bug reports.',
      topics: [
        {
          title: 'Boundary Value Analysis & Equivalence Partitioning',
          slug: 'bva-equivalence-partitioning',
          description: 'Find edge-case defects systematically without testing every possible input.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Equivalence Partitioning divides input data into valid and invalid classes so one representative test covers the whole class. Boundary Value Analysis (BVA) targets the edges of each partition (e.g., for age 18–60, test 17, 18, 19 and 59, 60, 61), where off-by-one bugs most commonly occur.',
          diagram: {
            type: 'flow',
            title: 'Boundary Value Test Points (Range 18–60)',
            nodes: [
              { label: '17 (Invalid)', sublabel: 'Just below min' },
              { label: '18 & 19 (Valid)', sublabel: 'Lower boundary', highlight: true },
              { label: '59 & 60 (Valid)', sublabel: 'Upper boundary', highlight: true },
              { label: '61 (Invalid)', sublabel: 'Just above max' },
            ],
          },
          learningObjectives: [
            'Design minimal high-coverage test inputs with BVA',
            'Write reproducible bug reports with steps, actual, and expected results',
          ],
          importantConcepts: ['Boundary Value Analysis', 'Equivalence Classes', 'Severity vs Priority'],
          prerequisites: [],
          skills: ['Manual Testing', 'QA Engineering'],
          resources: [
            { title: 'ISTQB Foundation Syllabus Overview', provider: 'ISTQB', url: 'https://www.istqb.org/certifications/certified-tester-foundation-level', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'test-cases': [
    {
      title: 'Structured Test Case Design',
      slug: 'structured-test-case-design',
      description: 'Preconditions, test data, clear steps, and expected vs actual verification.',
      topics: [
        {
          title: 'Writing Traceable Test Cases & Requirements Matrix',
          slug: 'traceable-test-cases',
          description: 'Ensure every requirement is covered by deterministic test cases.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'A well-written test case is deterministic and self-contained: it specifies a unique ID, title, preconditions, test data, numbered execution steps, and exact expected results. A Requirement Traceability Matrix (RTM) maps every product requirement to its corresponding test cases so no feature ships untested.',
          diagram: {
            type: 'flow',
            title: 'Anatomy of a Test Case',
            nodes: [
              { label: 'Preconditions', sublabel: 'Initial state & user role' },
              { label: 'Test Steps', sublabel: 'Deterministic actions', highlight: true },
              { label: 'Expected Result', sublabel: 'UI + DB assertion' },
            ],
          },
          learningObjectives: [
            'Write clear preconditions and assertions',
            'Map requirements to test cases using an RTM',
          ],
          importantConcepts: ['Preconditions', 'Traceability Matrix', 'Negative Test Cases'],
          prerequisites: ['Manual Testing'],
          skills: ['Test Cases', 'QA Engineering'],
          resources: [
            { title: 'Atlassian: Software Testing Guide', provider: 'Atlassian', url: 'https://www.atlassian.com/continuous-delivery/software-testing', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'automation-testing': [
    {
      title: 'Page Object Model & Flaky Test Prevention',
      slug: 'pom-flaky-tests',
      description: 'Maintainable test suites with Page Objects, explicit waits, and CI hooks.',
      topics: [
        {
          title: 'Page Object Model (POM) & Deterministic Waits',
          slug: 'page-object-model-waits',
          description: 'Separate UI selectors from test assertions to keep automation maintainable.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'The Page Object Model (POM) encapsulates each page’s locators and user actions inside a dedicated class or module. When a button CSS selector changes, you update it in one place instead of 30 test files. Always replace brittle `sleep()` calls with explicit condition waits (e.g., waiting until an element is visible or an API request finishes).',
          diagram: {
            type: 'layers',
            title: 'Page Object Model Architecture',
            nodes: [
              { label: 'Test Specs', sublabel: 'Readable business assertions', highlight: true },
              { label: 'Page Objects', sublabel: 'Locators & reusable actions' },
              { label: 'Browser Driver', sublabel: 'Playwright / Selenium' },
            ],
          },
          learningObjectives: [
            'Refactor repeated UI selectors into Page Objects',
            'Eliminate flaky tests caused by fixed sleep timers',
          ],
          importantConcepts: ['Page Object Model', 'Explicit Waits', 'Test Isolation'],
          prerequisites: ['JavaScript or Python', 'Software Testing'],
          skills: ['Automation Testing', 'QA Engineering'],
          resources: [
            { title: 'Playwright Docs: Page Object Models', provider: 'Playwright', url: 'https://playwright.dev/docs/pom', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  selenium: [
    {
      title: 'WebDriver Locators & Explicit Waits',
      slug: 'selenium-locators-waits',
      description: 'CSS/XPath selectors, WebDriverWait, and cross-browser test execution.',
      topics: [
        {
          title: 'Resilient CSS/XPath Locators & WebDriverWait',
          slug: 'selenium-webdriver-waits',
          description: 'Locate dynamic elements reliably across Chrome, Firefox, and Edge.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'Selenium WebDriver automates real browser sessions. Prefer stable attributes (`data-testid`, `id`, `aria-label`) over fragile positional XPaths like `/div[3]/span[2]`. Use `WebDriverWait` with `ExpectedConditions` so WebDriver polls until the target element is clickable before interacting.',
          codeExample:
            'const btn = await driver.wait(until.elementLocated(By.css("[data-testid=submit-btn]")), 5000);\nawait btn.click();',
          diagram: {
            type: 'flow',
            title: 'Selenium WebDriver Flow',
            nodes: [
              { label: 'Test Script', sublabel: 'Commands' },
              { label: 'WebDriver Protocol', sublabel: 'W3C HTTP', highlight: true },
              { label: 'Browser Driver', sublabel: 'chromedriver / geckodriver' },
              { label: 'Real Browser', sublabel: 'DOM & JS execution' },
            ],
          },
          learningObjectives: [
            'Write resilient CSS selectors using semantic attributes',
            'Configure explicit waits for asynchronous UI updates',
          ],
          importantConcepts: ['W3C WebDriver', 'CSS vs XPath', 'Explicit vs Implicit Waits'],
          prerequisites: ['Automation Testing', 'HTML'],
          skills: ['Selenium', 'Automation Testing'],
          resources: [
            { title: 'Selenium Official Documentation', provider: 'Selenium.dev', url: 'https://www.selenium.dev/documentation/', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'performance-testing': [
    {
      title: 'Load, Stress & Latency Percentiles',
      slug: 'load-stress-percentiles',
      description: 'Throughput (RPS), p95/p99 latency, and identifying database bottlenecks.',
      topics: [
        {
          title: 'Load vs Stress Testing & Understanding p95/p99 Latency',
          slug: 'load-stress-p95-p99',
          description: 'Measure real-world tail latency instead of misleading averages.',
          difficulty: 'advanced',
          estimatedMinutes: 30,
          lessonContent:
            'Load testing verifies system behavior under expected peak traffic, while Stress testing pushes traffic beyond limits to find breaking points and recovery behavior. Never rely solely on average response time—p95 and p99 percentiles reveal the slowest 5% and 1% of requests that users actually experience during GC pauses or DB lock contention.',
          diagram: {
            type: 'comparison',
            title: 'Load Testing vs Stress Testing',
            nodes: [
              { label: 'Load Testing', sublabel: 'Expected peak concurrency • Verify SLAs', highlight: true },
              { label: 'Stress Testing', sublabel: 'Beyond capacity • Find breaking point' },
            ],
          },
          learningObjectives: [
            'Explain why p95/p99 latency matters more than mean latency',
            'Distinguish load, stress, and soak testing',
          ],
          importantConcepts: ['Requests per Second (RPS)', 'Tail Latency (p95/p99)', 'Bottleneck Profiling'],
          prerequisites: ['REST APIs', 'Databases'],
          skills: ['Performance Testing'],
          resources: [
            { title: 'k6 Docs: Load Testing Types', provider: 'Grafana k6', url: 'https://grafana.com/docs/k6/latest/testing-guides/test-types/', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  linux: [
    {
      title: 'Linux File System, Permissions & Processes',
      slug: 'linux-filesystem-permissions',
      description: 'Shell navigation, chmod/chown, pipes, and systemd process inspection.',
      topics: [
        {
          title: 'File Permissions (chmod), Pipes & Process Management',
          slug: 'linux-chmod-pipes-processes',
          description: 'Control access and inspect running services from the Linux terminal.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'Every file in Linux has owner, group, and other permissions for Read (`4`), Write (`2`), and Execute (`1`)—for example `chmod 750 script.sh` grants `rwx` to owner, `rx` to group, and nothing to others. Combine small CLI tools using pipes (`|`) like `ps aux | grep node` and inspect ports with `ss -tulpn`.',
          codeExample:
            'chmod 640 .env\nps aux | grep node\nss -tulpn | grep 5000',
          diagram: {
            type: 'flow',
            title: 'Unix Pipe Composition',
            nodes: [
              { label: 'ps aux', sublabel: 'List all processes' },
              { label: '| (Pipe)', sublabel: 'stdout -> stdin', highlight: true },
              { label: 'grep node', sublabel: 'Filter matching lines' },
            ],
          },
          learningObjectives: [
            'Calculate numeric chmod permissions accurately',
            'Chain commands using stdout redirection and pipes',
          ],
          importantConcepts: ['rwx Octal Permissions', 'stdin/stdout/stderr', 'systemd'],
          prerequisites: [],
          skills: ['Linux'],
          resources: [
            { title: 'Linux Journey: Command Line', provider: 'Linux Journey', url: 'https://linuxjourney.com/', resourceType: 'course', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  aws: [
    {
      title: 'AWS Core Services: IAM, EC2 & S3',
      slug: 'aws-iam-ec2-s3',
      description: 'Least-privilege IAM roles, virtual compute, and object storage fundamentals.',
      topics: [
        {
          title: 'IAM Least Privilege, S3 Object Storage & EC2 Basics',
          slug: 'aws-iam-s3-ec2',
          description: 'Design secure cloud foundations with roles, security groups, and buckets.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'AWS Identity and Access Management (IAM) governs who can access which cloud resources—always follow the Principle of Least Privilege and attach IAM Roles to EC2 instances instead of storing static access keys on servers. Amazon S3 provides durable object storage for static assets and backups, while EC2 Security Groups act as stateful virtual firewalls.',
          diagram: {
            type: 'layers',
            title: 'Core AWS Application Stack',
            nodes: [
              { label: 'IAM Roles & Policies', sublabel: 'Least-privilege access control', highlight: true },
              { label: 'EC2 + Security Groups', sublabel: 'Compute & stateful firewall' },
              { label: 'S3 + RDS', sublabel: 'Object storage & managed SQL' },
            ],
          },
          learningObjectives: [
            'Apply least-privilege IAM policies instead of root credentials',
            'Explain Security Groups vs S3 Bucket Policies',
          ],
          importantConcepts: ['IAM Roles', 'VPC & Security Groups', 'S3 Durability'],
          prerequisites: ['Linux', 'Computer Networks'],
          skills: ['AWS'],
          resources: [
            { title: 'AWS Well-Architected Framework', provider: 'AWS', url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  azure: [
    {
      title: 'Azure App Service, Storage & Entra ID',
      slug: 'azure-core-services',
      description: 'Resource groups, PaaS web hosting, blob storage, and role-based access.',
      topics: [
        {
          title: 'Resource Groups, Azure App Service & RBAC',
          slug: 'azure-resource-groups-app-service',
          description: 'Organize cloud workloads and deploy managed web apps on Microsoft Azure.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'Every Azure resource belongs to a Resource Group, making lifecycle management and billing boundaries clean. Azure App Service provides managed PaaS hosting for Node.js, Python, and .NET web apps with built-in TLS and slot-based deployments, governed by Azure RBAC via Microsoft Entra ID.',
          diagram: {
            type: 'tree',
            title: 'Azure Governance Hierarchy',
            nodes: [
              { label: 'Subscription', sublabel: 'Billing boundary', highlight: true },
              { label: 'Resource Group', sublabel: 'Logical app container' },
              { label: 'App Service & Blob Storage', sublabel: 'Running workloads' },
            ],
          },
          learningObjectives: [
            'Structure environments using Azure Resource Groups',
            'Deploy managed Node/Python backends with App Service',
          ],
          importantConcepts: ['Resource Groups', 'PaaS vs IaaS', 'Azure RBAC'],
          prerequisites: ['Cloud basics'],
          skills: ['Azure'],
          resources: [
            { title: 'Microsoft Learn: Azure Fundamentals', provider: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/', resourceType: 'course', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'google-cloud': [
    {
      title: 'Cloud Run, Compute Engine & IAM',
      slug: 'gcp-cloud-run-iam',
      description: 'Serverless containers on Cloud Run, GCP projects, and service accounts.',
      topics: [
        {
          title: 'Serverless Containers with Google Cloud Run',
          slug: 'gcp-cloud-run',
          description: 'Scale stateless Docker containers from zero to production automatically.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'Google Cloud Run executes stateless Docker containers over HTTPS, automatically scaling instances up under load and down to zero when idle. Resources are isolated inside GCP Projects, and services authenticate to databases or storage using dedicated IAM Service Accounts.',
          diagram: {
            type: 'flow',
            title: 'Cloud Run Container Deployment',
            nodes: [
              { label: 'Dockerfile', sublabel: 'App container' },
              { label: 'Artifact Registry', sublabel: 'Versioned image' },
              { label: 'Cloud Run', sublabel: 'Auto-scaling HTTPS', highlight: true },
            ],
          },
          learningObjectives: [
            'Contrast Cloud Run (stateless containers) with Compute Engine (VMs)',
            'Assign least-privilege Service Accounts',
          ],
          importantConcepts: ['Scale to Zero', 'Artifact Registry', 'Service Accounts'],
          prerequisites: ['Docker'],
          skills: ['Google Cloud', 'Docker'],
          resources: [
            { title: 'Google Cloud Run Documentation', provider: 'Google Cloud', url: 'https://cloud.google.com/run/docs', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  kubernetes: [
    {
      title: 'Pods, Deployments & Services',
      slug: 'k8s-pods-deployments-services',
      description: 'Container orchestration, declarative YAML manifests, and self-healing replicas.',
      topics: [
        {
          title: 'Kubernetes Architecture: Pods, Deployments & Services',
          slug: 'k8s-core-objects',
          description: 'Run resilient, load-balanced container replicas across worker nodes.',
          difficulty: 'advanced',
          estimatedMinutes: 35,
          lessonContent:
            'Kubernetes manages clusters declaratively. A Pod is the smallest deployable unit wrapping one or more containers. A Deployment manages a ReplicaSet of Pods, enabling rolling updates and automatic restarts if a container crashes. A Service provides a stable virtual IP and DNS name to route traffic across ephemeral Pod IPs.',
          diagram: {
            type: 'layers',
            title: 'Kubernetes Workload Abstraction',
            nodes: [
              { label: 'Service (ClusterIP / LB)', sublabel: 'Stable DNS & load balancing', highlight: true },
              { label: 'Deployment / ReplicaSet', sublabel: 'Desired replica count & rollouts' },
              { label: 'Pods (Containers)', sublabel: 'Running application instances' },
            ],
          },
          learningObjectives: [
            'Explain why Services are needed in front of ephemeral Pods',
            'Perform zero-downtime rolling updates with Deployments',
          ],
          importantConcepts: ['Control Plane vs Worker Nodes', 'Liveness/Readiness Probes', 'ConfigMaps'],
          prerequisites: ['Docker', 'Linux'],
          skills: ['Kubernetes', 'Docker'],
          resources: [
            { title: 'Kubernetes Official Docs: Concepts', provider: 'Kubernetes.io', url: 'https://kubernetes.io/docs/concepts/', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  cicd: [
    {
      title: 'Automated Testing & Deployment Pipelines',
      slug: 'cicd-automated-pipelines',
      description: 'GitHub Actions workflows, build verification, and continuous delivery.',
      topics: [
        {
          title: 'Designing CI/CD Workflows with GitHub Actions',
          slug: 'cicd-github-actions',
          description: 'Run tests and production builds automatically on every pull request.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'Continuous Integration (CI) automatically installs dependencies, lints, runs tests, and builds artifacts whenever code is pushed or a pull request is opened. Continuous Deployment (CD) promotes verified builds to staging or production environments, catching regressions early before they reach users.',
          codeExample:
            'on: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm test',
          diagram: {
            type: 'flow',
            title: 'CI/CD Pipeline Stages',
            nodes: [
              { label: 'Git Push / PR', sublabel: 'Trigger event' },
              { label: 'Install & Lint', sublabel: 'Code quality' },
              { label: 'Run Tests', sublabel: 'Automated suite', highlight: true },
              { label: 'Build & Deploy', sublabel: 'Vercel / Render' },
            ],
          },
          learningObjectives: [
            'Automate test and build gates on pull requests',
            'Use repository secrets safely in CI workflows',
          ],
          importantConcepts: ['Pipeline Triggers', 'Artifact Caching', 'Zero-Downtime Rollout'],
          prerequisites: ['Git and GitHub'],
          skills: ['CI/CD', 'Git & GitHub'],
          resources: [
            { title: 'GitHub Actions Documentation', provider: 'GitHub', url: 'https://docs.github.com/en/actions', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'git-and-github': [
    {
      title: 'Branching, Merging & Pull Requests',
      slug: 'git-branching-prs',
      description: 'Commits, feature branches, merge conflicts, and collaborative code review.',
      topics: [
        {
          title: 'Feature Branch Workflow & Resolving Merge Conflicts',
          slug: 'git-feature-branches-conflicts',
          description: 'Collaborate cleanly in engineering teams without overwriting teammates’ work.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'Never commit experimental work directly to `main`. Create a descriptive branch (`git checkout -b feat/auth-cookies`), commit small logical changes, and open a Pull Request for review. When two branches modify the same lines, Git pauses with conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) so you can choose the correct code and commit the resolution.',
          codeExample:
            'git checkout -b feat/learning-hub\ngit add .\ngit commit -m "Add topic diagrams"\ngit push -u origin feat/learning-hub',
          diagram: {
            type: 'flow',
            title: 'Git Feature Branch Workflow',
            nodes: [
              { label: 'main branch', sublabel: 'Stable code' },
              { label: 'feat/* branch', sublabel: 'Isolated commits', highlight: true },
              { label: 'Pull Request', sublabel: 'Review + CI checks' },
              { label: 'Merge to main', sublabel: 'Updated release' },
            ],
          },
          learningObjectives: [
            'Create, switch, and merge feature branches cleanly',
            'Resolve merge conflicts without losing changes',
          ],
          importantConcepts: ['Staging Area', 'Merge vs Rebase', '.gitignore'],
          prerequisites: [],
          skills: ['Git & GitHub'],
          resources: [
            { title: 'Pro Git Book (Official)', provider: 'Git-SCM', url: 'https://git-scm.com/book/en/v2', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  deployment: [
    {
      title: 'Production Hosting, Env Config & Health Checks',
      slug: 'production-hosting-health-checks',
      description: 'Environment variables, reverse proxies, TLS/HTTPS, and zero-downtime health probes.',
      topics: [
        {
          title: 'Environment Secrets, Health Endpoints & Graceful Shutdown',
          slug: 'deployment-env-health-shutdown',
          description: 'Prepare Node.js and React apps for reliable hosting on Render and Vercel.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'Production servers read secrets (`MONGODB_URI`, `JWT_SECRET`) exclusively from platform environment variables, never committed `.env` files. Expose a lightweight `/api/v1/health` endpoint so load balancers can verify liveness, and handle `SIGTERM` signals to close active HTTP connections and database pools cleanly during redeployments.',
          diagram: {
            type: 'flow',
            title: 'Graceful Production Lifecycle',
            nodes: [
              { label: 'Boot & Connect DB', sublabel: 'Read env vars' },
              { label: '/health -> 200 OK', sublabel: 'Platform routes traffic', highlight: true },
              { label: 'SIGTERM Received', sublabel: 'Stop new requests & close DB' },
            ],
          },
          learningObjectives: [
            'Implement health checks and SIGTERM shutdown handlers',
            'Configure SPA rewrites for client-side React Router routes',
          ],
          importantConcepts: ['12-Factor App Config', 'Health Probes', 'SPA Rewrites'],
          prerequisites: ['Express', 'React'],
          skills: ['Deployment', 'CI/CD'],
          resources: [
            { title: 'The Twelve-Factor App: Config', provider: '12factor.net', url: 'https://12factor.net/config', resourceType: 'article', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'tcp-ip': [
    {
      title: 'IP Addressing, Subnetting & Ports',
      slug: 'ip-addressing-subnetting',
      description: 'IPv4 CIDR notation, subnet masks, NAT, and well-known TCP/UDP ports.',
      topics: [
        {
          title: 'CIDR Subnetting & TCP vs UDP Port Multiplexing',
          slug: 'cidr-subnetting-ports',
          description: 'Calculate network/broadcast addresses and understand how ports route traffic.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'CIDR notation like `192.168.1.0/24` specifies that the first 24 bits identify the network and the remaining 8 bits identify hosts (`2^8 - 2 = 254` usable host addresses). On a single host IP, 16-bit port numbers (e.g., `443` for HTTPS, `5432` for PostgreSQL) allow the OS kernel to multiplex thousands of concurrent socket connections.',
          diagram: {
            type: 'comparison',
            title: 'IPv4 /24 Address Breakdown',
            nodes: [
              { label: 'Network Prefix (24 bits)', sublabel: '192.168.1.x • Routing', highlight: true },
              { label: 'Host Suffix (8 bits)', sublabel: '.1 to .254 usable devices' },
            ],
          },
          learningObjectives: [
            'Compute usable host counts from CIDR prefixes (/24, /26, /28)',
            'Identify standard application ports (80, 443, 22, 53)',
          ],
          importantConcepts: ['CIDR & Subnet Mask', 'NAT', 'Ephemeral Ports'],
          prerequisites: ['Binary math'],
          skills: ['TCP/IP', 'Computer Networks'],
          resources: [
            { title: 'Cloudflare Learning: What is TCP/IP?', provider: 'Cloudflare', url: 'https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'osi-model': [
    {
      title: 'The Seven Layers of the OSI Model',
      slug: 'seven-layers-osi',
      description: 'Physical, Data Link, Network, Transport, Session, Presentation, and Application.',
      topics: [
        {
          title: 'OSI 7 Layers & Data Encapsulation',
          slug: 'osi-7-layers-encapsulation',
          description: 'Trace how headers are added at each layer from HTTP down to Ethernet frames.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'The OSI model divides networking into 7 conceptual layers so protocols can evolve independently. As data travels down the sender stack, each layer wraps it with its own header (Encapsulation): Application data -> Transport Segment (TCP/UDP ports) -> Network Packet (IP addresses) -> Data Link Frame (MAC addresses) -> Physical bits.',
          diagram: {
            type: 'layers',
            title: 'OSI Model Key Layers',
            nodes: [
              { label: 'L7: Application (HTTP, DNS)', sublabel: 'User-facing protocols', highlight: true },
              { label: 'L4: Transport (TCP, UDP)', sublabel: 'Ports & reliability' },
              { label: 'L3: Network (IP)', sublabel: 'Logical addressing & routing' },
              { label: 'L2: Data Link (Ethernet/MAC)', sublabel: 'Local frame switching' },
            ],
          },
          learningObjectives: [
            'Map HTTP, TCP, IP, and Ethernet to their OSI layers',
            'Explain header encapsulation and decapsulation',
          ],
          importantConcepts: ['PDU (Segment, Packet, Frame)', 'Layer 2 vs Layer 3', 'Encapsulation'],
          prerequisites: [],
          skills: ['OSI Model', 'Computer Networks'],
          resources: [
            { title: 'Cloudflare: What is the OSI Model?', provider: 'Cloudflare', url: 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  routing: [
    {
      title: 'Static & Dynamic Routing Protocols',
      slug: 'static-dynamic-routing',
      description: 'Longest-prefix match, OSPF link-state, and BGP autonomous systems.',
      topics: [
        {
          title: 'Longest Prefix Match, OSPF & BGP Basics',
          slug: 'longest-prefix-ospf-bgp',
          description: 'How routers choose next-hop paths across LANs and the global internet.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Routers inspect destination IP addresses at Layer 3 and forward packets using a routing table. When multiple routes match, routers always select the Longest Prefix Match (most specific subnet mask). Inside an organization, OSPF computes shortest paths using Dijkstra’s algorithm; between Autonomous Systems on the internet, BGP exchanges reachability policies.',
          diagram: {
            type: 'flow',
            title: 'Packet Forwarding Across Autonomous Systems',
            nodes: [
              { label: 'Source Host', sublabel: 'Default gateway' },
              { label: 'OSPF Interior Router', sublabel: 'Shortest-path LAN/WAN', highlight: true },
              { label: 'BGP Border Router', sublabel: 'Inter-AS internet routing' },
            ],
          },
          learningObjectives: [
            'Apply longest-prefix match to a routing table',
            'Distinguish interior (OSPF) from exterior (BGP) routing',
          ],
          importantConcepts: ['Default Gateway', 'Longest Prefix Match', 'BGP Autonomous Systems'],
          prerequisites: ['TCP/IP', 'OSI Model'],
          skills: ['Routing', 'Computer Networks'],
          resources: [
            { title: 'Cloudflare: What is BGP?', provider: 'Cloudflare', url: 'https://www.cloudflare.com/learning/security/glossary/what-is-bgp/', resourceType: 'article', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  switching: [
    {
      title: 'Layer 2 Switching, MAC Tables & VLANs',
      slug: 'l2-switching-vlans',
      description: 'MAC address learning, ARP, broadcast domains, and 802.1Q VLAN tagging.',
      topics: [
        {
          title: 'MAC Learning, ARP & VLAN Segmentation',
          slug: 'mac-arp-vlans',
          description: 'Isolate broadcast traffic and forward Layer 2 Ethernet frames efficiently.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'A Layer 2 switch learns which MAC addresses live on each physical port by inspecting incoming frame source addresses. Before sending a frame on a local subnet, a host uses ARP (Address Resolution Protocol) to map a known IP address to its MAC address. VLANs (802.1Q) logically partition one physical switch into separate isolated broadcast domains.',
          diagram: {
            type: 'flow',
            title: 'ARP Resolution & Switch Forwarding',
            nodes: [
              { label: 'ARP Broadcast', sublabel: 'Who has 192.168.1.10?' },
              { label: 'ARP Reply', sublabel: 'MAC aa:bb:cc:11:22:33', highlight: true },
              { label: 'Switch CAM Table', sublabel: 'Unicast to target port' },
            ],
          },
          learningObjectives: [
            'Trace how ARP resolves IP to MAC on a LAN',
            'Explain why VLANs improve security and reduce broadcast noise',
          ],
          importantConcepts: ['CAM / MAC Table', 'ARP', '802.1Q Trunking'],
          prerequisites: ['OSI Model'],
          skills: ['Switching', 'Computer Networks'],
          resources: [
            { title: 'Cisco: Understanding VLANs', provider: 'Cisco', url: 'https://www.cisco.com/c/en/us/products/switches/what-is-a-vlan.html', resourceType: 'article', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'network-security': [
    {
      title: 'TLS/HTTPS, Firewalls & VPNs',
      slug: 'tls-firewalls-vpns',
      description: 'Transport encryption, certificate verification, stateful firewalls, and zero-trust.',
      topics: [
        {
          title: 'TLS Handshake & Public Key Certificates',
          slug: 'tls-handshake-certificates',
          description: 'How HTTPS guarantees confidentiality, integrity, and server identity.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'TLS (Transport Layer Security) protects HTTP traffic as HTTPS. During the TLS handshake, the server presents an X.509 certificate signed by a trusted Certificate Authority (CA) to prove its identity, and both sides negotiate an ephemeral symmetric session key (via ECDHE) for fast, forward-secret encryption.',
          diagram: {
            type: 'flow',
            title: 'HTTPS / TLS Handshake',
            nodes: [
              { label: 'ClientHello', sublabel: 'Supported ciphers + key share' },
              { label: 'ServerHello + Cert', sublabel: 'X.509 identity verified', highlight: true },
              { label: 'Encrypted Session', sublabel: 'AES-GCM / ChaCha20' },
            ],
          },
          learningObjectives: [
            'Explain why TLS uses asymmetric crypto for handshake and symmetric for data',
            'Describe how Certificate Authorities prevent MITM attacks',
          ],
          importantConcepts: ['Forward Secrecy (ECDHE)', 'X.509 Certificates', 'Stateful Firewalls'],
          prerequisites: ['TCP/IP'],
          skills: ['Network Security', 'Cybersecurity'],
          resources: [
            { title: 'Cloudflare: What happens in a TLS handshake?', provider: 'Cloudflare', url: 'https://www.cloudflare.com/learning/ssl/what-happens-in-a-tls-handshake/', resourceType: 'article', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'linux-networking': [
    {
      title: 'Linux Network Diagnostics & Firewalls',
      slug: 'linux-network-diagnostics',
      description: 'Inspecting interfaces, sockets, DNS, and packet captures on Linux.',
      topics: [
        {
          title: 'Using ip, ss, dig & tcpdump for Troubleshooting',
          slug: 'linux-ip-ss-dig-tcpdump',
          description: 'Diagnose DNS, port binding, and firewall drops systematically.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'When an API is unreachable on a Linux server, troubleshoot layer by layer: check interfaces and routes with `ip addr` / `ip route`, verify the process is listening on `0.0.0.0` (not only `127.0.0.1`) using `ss -tulpn`, test DNS resolution with `dig`, and inspect live packets with `tcpdump`.',
          codeExample:
            'ip addr show\nss -tulpn | grep :5000\ndig api.example.com +short',
          diagram: {
            type: 'flow',
            title: 'Linux Network Triage Checklist',
            nodes: [
              { label: '1. ip addr / route', sublabel: 'Interface & gateway' },
              { label: '2. dig / nslookup', sublabel: 'DNS resolution' },
              { label: '3. ss -tulpn', sublabel: 'Listening socket', highlight: true },
              { label: '4. tcpdump / ufw', sublabel: 'Packets & firewall' },
            ],
          },
          learningObjectives: [
            'Distinguish localhost 127.0.0.1 binding from 0.0.0.0',
            'Verify open listening sockets with ss',
          ],
          importantConcepts: ['Socket Binding', 'DNS Records (A, CNAME)', 'iptables / nftables'],
          prerequisites: ['Linux', 'TCP/IP'],
          skills: ['Linux Networking', 'Linux'],
          resources: [
            { title: 'Red Hat: Linux Networking Commands', provider: 'Red Hat', url: 'https://www.redhat.com/sysadmin/beginners-guide-network-troubleshooting-linux', resourceType: 'article', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'threat-awareness': [
    {
      title: 'Credential Hygiene & Supply-Chain Security',
      slug: 'credential-hygiene-supply-chain',
      description: 'Phishing defense, secret rotation, dependency auditing, and MFA.',
      topics: [
        {
          title: 'Secret Management, MFA & Dependency Auditing',
          slug: 'secret-management-mfa-npm-audit',
          description: 'Prevent accidental credential leaks in Git repositories and CI pipelines.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'Never hardcode API keys, database passwords, or JWT secrets in source code or client-side bundles (`VITE_*`). Use `.gitignore` to exclude `.env` files, enable Multi-Factor Authentication (MFA) on GitHub and cloud accounts, rotate any key if accidentally exposed, and audit third-party packages regularly.',
          diagram: {
            type: 'layers',
            title: 'Developer Security Hygiene',
            nodes: [
              { label: 'Backend .env + .gitignore', sublabel: 'Secrets never committed', highlight: true },
              { label: 'MFA & Least Privilege', sublabel: 'Protect GitHub & Cloud' },
              { label: 'Dependency Audits', sublabel: 'Patch known CVEs' },
            ],
          },
          learningObjectives: [
            'Keep secrets strictly in backend environment variables',
            'Respond safely to an exposed credential by rotating immediately',
          ],
          importantConcepts: ['Secret Rotation', 'Phishing & MFA', 'Supply-Chain CVEs'],
          prerequisites: [],
          skills: ['Threat Awareness', 'Cybersecurity'],
          resources: [
            { title: 'OWASP Cheat Sheet: Secrets Management', provider: 'OWASP', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  android: [
    {
      title: 'Kotlin, Activities & Jetpack Compose',
      slug: 'kotlin-jetpack-compose',
      description: 'Android lifecycle, declarative Compose UI, and ViewModel state.',
      topics: [
        {
          title: 'Activity Lifecycle & Declarative UI in Jetpack Compose',
          slug: 'android-lifecycle-compose',
          description: 'Handle configuration changes and render reactive UIs in Kotlin.',
          difficulty: 'intermediate',
          estimatedMinutes: 30,
          lessonContent:
            'Android Activities transition through `onCreate`, `onStart`, `onResume`, `onPause`, `onStop`, and `onDestroy`. Screen rotations recreate the Activity, so store UI state inside a lifecycle-aware `ViewModel` using `StateFlow`, and render declarative composable functions with Jetpack Compose.',
          diagram: {
            type: 'cycle',
            title: 'Android Activity Lifecycle',
            nodes: [
              { label: 'onCreate / onStart', sublabel: 'Initialize UI' },
              { label: 'onResume', sublabel: 'Active foreground', highlight: true },
              { label: 'onPause / onStop', sublabel: 'Backgrounded' },
              { label: 'onDestroy', sublabel: 'Cleanup' },
            ],
          },
          learningObjectives: [
            'Preserve UI state across screen rotations using ViewModel',
            'Build reactive components with Jetpack Compose',
          ],
          importantConcepts: ['Activity Lifecycle', 'ViewModel + StateFlow', 'Composable Functions'],
          prerequisites: ['OOP'],
          skills: ['Android'],
          resources: [
            { title: 'Android Developers: Jetpack Compose Tutorial', provider: 'Android', url: 'https://developer.android.com/jetpack/compose/tutorial', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  flutter: [
    {
      title: 'Dart, Widget Trees & State Management',
      slug: 'flutter-widgets-state',
      description: 'Stateless vs Stateful widgets, layout trees, and async Futures in Dart.',
      topics: [
        {
          title: 'Stateless vs Stateful Widgets & BuildContext',
          slug: 'flutter-stateless-stateful',
          description: 'Compose cross-platform mobile UIs from immutable Flutter widget trees.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'In Flutter, everything is a widget. `StatelessWidget` renders UI purely from immutable constructor parameters, while `StatefulWidget` holds mutable `State` that triggers a rebuild when `setState()` is called. Flutter compiles Dart ahead-of-time (AOT) to native ARM code for smooth 60/120fps rendering.',
          diagram: {
            type: 'tree',
            title: 'Flutter Widget Tree',
            nodes: [
              { label: 'MaterialApp', sublabel: 'Root theme & routes', highlight: true },
              { label: 'Scaffold', sublabel: 'AppBar + Body' },
              { label: 'Column / ListView', sublabel: 'Layout widgets' },
            ],
          },
          learningObjectives: [
            'Choose between StatelessWidget and StatefulWidget',
            'Use ListView.builder for memory-efficient scrolling lists',
          ],
          importantConcepts: ['Widget Tree', 'setState()', 'Dart Future & async/await'],
          prerequisites: ['OOP'],
          skills: ['Flutter'],
          resources: [
            { title: 'Flutter Official Docs: Learn Flutter', provider: 'Flutter.dev', url: 'https://docs.flutter.dev/get-started/learn-flutter', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'mobile-architecture': [
    {
      title: 'MVVM, Offline Caching & Performance',
      slug: 'mobile-mvvm-offline',
      description: 'Clean separation of UI, ViewModel, Repository, and local SQLite/AsyncStorage cache.',
      topics: [
        {
          title: 'MVVM & Offline-First Repository Pattern',
          slug: 'mobile-mvvm-repository',
          description: 'Keep mobile apps responsive even on flaky cellular connections.',
          difficulty: 'advanced',
          estimatedMinutes: 30,
          lessonContent:
            'The MVVM (Model-View-ViewModel) + Repository pattern decouples mobile screens from network details. The View observes state from the ViewModel; the Repository coordinates between a local cache (SQLite / Room / AsyncStorage) and remote REST APIs so users see cached data immediately while fresh data syncs in the background.',
          diagram: {
            type: 'layers',
            title: 'Mobile MVVM + Repository Architecture',
            nodes: [
              { label: 'View (Screen)', sublabel: 'Renders state & user events' },
              { label: 'ViewModel', sublabel: 'Holds UI state', highlight: true },
              { label: 'Repository', sublabel: 'Local Cache + Remote API' },
            ],
          },
          learningObjectives: [
            'Separate UI rendering from API fetching using a Repository',
            'Design optimistic updates and offline fallbacks',
          ],
          importantConcepts: ['MVVM', 'Repository Pattern', 'Optimistic UI'],
          prerequisites: ['React Native or Android or Flutter'],
          skills: ['Mobile Architecture'],
          resources: [
            { title: 'Android Guide to App Architecture', provider: 'Android', url: 'https://developer.android.com/topic/architecture', resourceType: 'documentation', difficulty: 'intermediate' },
          ],
        },
      ],
    },
  ],
  'logical-reasoning': [
    {
      title: 'Deduction, Syllogisms & Seating Arrangements',
      slug: 'syllogisms-seating-arrangements',
      description: 'Venn-diagram syllogisms, circular/linear arrangements, and blood relations.',
      topics: [
        {
          title: 'Syllogisms & Multi-Constraint Seating Arrangements',
          slug: 'syllogisms-seating-basics',
          description: 'Solve campus placement logic puzzles accurately using structured diagrams.',
          difficulty: 'beginner',
          estimatedMinutes: 25,
          lessonContent:
            'For syllogisms ("All A are B; Some B are C"), draw minimal Venn diagrams to test whether a conclusion MUST hold in all valid diagrams, not merely in one diagram. For linear or circular seating puzzles, anchor definite positional clues first before branching on conditional clues.',
          diagram: {
            type: 'flow',
            title: 'Structured Puzzle-Solving Method',
            nodes: [
              { label: '1. Definite Clues', sublabel: 'Fix known positions first', highlight: true },
              { label: '2. Relative Clues', sublabel: 'Link adjacent neighbors' },
              { label: '3. Eliminate Cases', sublabel: 'Check contradictions' },
            ],
          },
          learningObjectives: [
            'Avoid assuming converse statements in syllogisms',
            'Solve 6-to-8 person circular arrangement puzzles cleanly',
          ],
          importantConcepts: ['Venn Diagrams', 'Possibility vs Certainty', 'Relative Direction'],
          prerequisites: [],
          skills: ['Logical Reasoning'],
          resources: [
            { title: 'Khan Academy: Logic & Reasoning Practice', provider: 'Khan Academy', url: 'https://www.khanacademy.org/test-prep/lsat', resourceType: 'practice', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'verbal-ability': [
    {
      title: 'Reading Comprehension & Grammar Precision',
      slug: 'rc-grammar-precision',
      description: 'Main-idea inference, subject-verb agreement, modifiers, and para-jumbles.',
      topics: [
        {
          title: 'Para-Jumbles & Subject-Verb Agreement Rules',
          slug: 'para-jumbles-subject-verb',
          description: 'Identify mandatory sentence pairs and eliminate common grammar traps.',
          difficulty: 'beginner',
          estimatedMinutes: 20,
          lessonContent:
            'In para-jumbles, look for opening sentences that introduce a noun/concept without dangling pronouns ("it", "they", "however"), then link mandatory pairs via cause-and-effect or pronoun-antecedent cues. In grammar correction, match the verb to the true subject—ignoring intervening prepositional phrases like "along with" or "as well as".',
          diagram: {
            type: 'flow',
            title: 'Para-Jumble Solving Strategy',
            nodes: [
              { label: 'Find Opener', sublabel: 'Independent topic sentence' },
              { label: 'Mandatory Pairs', sublabel: 'Pronoun & transition links', highlight: true },
              { label: 'Verify Flow', sublabel: 'Chronology & conclusion' },
            ],
          },
          learningObjectives: [
            'Spot pronoun-antecedent links in para-jumbles',
            'Resolve tricky collective-noun subject-verb agreement',
          ],
          importantConcepts: ['Mandatory Pairs', 'Dangling Modifiers', 'Tone & Main Idea'],
          prerequisites: [],
          skills: ['Verbal Ability'],
          resources: [
            { title: 'Purdue OWL: Subject-Verb Agreement', provider: 'Purdue OWL', url: 'https://owl.purdue.edu/owl/general_writing/grammar/subject_verb_agreement.html', resourceType: 'documentation', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
  'analytical-reasoning': [
    {
      title: 'Data Interpretation & Multi-Variable Puzzles',
      slug: 'data-interpretation-puzzles',
      description: 'Charts, percentage growth comparisons, and constraint-satisfaction grids.',
      topics: [
        {
          title: 'Table & Chart Data Interpretation Shortcuts',
          slug: 'data-interpretation-shortcuts',
          description: 'Estimate ratios and percentage changes quickly without long division.',
          difficulty: 'intermediate',
          estimatedMinutes: 25,
          lessonContent:
            'In placement Data Interpretation sets, you rarely need 4-decimal precision. Convert fractions to benchmark percentages (`1/3 = 33.3%`, `1/6 = 16.67%`, `1/8 = 12.5%`) and compare ratios by cross-multiplying (`a/b` vs `c/d` -> compare `a*d` vs `c*b`) to save valuable seconds.',
          diagram: {
            type: 'flow',
            title: 'Fast Data Interpretation Workflow',
            nodes: [
              { label: 'Scan Units & Axes', sublabel: 'Thousands vs Millions' },
              { label: 'Benchmark Fractions', sublabel: '1/4, 1/5, 1/8 approximations', highlight: true },
              { label: 'Eliminate Options', sublabel: 'Order-of-magnitude check' },
            ],
          },
          learningObjectives: [
            'Compare ratios rapidly via cross-multiplication',
            'Avoid unit-scale traps in multi-series bar and pie charts',
          ],
          importantConcepts: ['Percentage Change', 'Ratio Comparison', 'Constraint Grids'],
          prerequisites: ['Quantitative Aptitude'],
          skills: ['Analytical Reasoning'],
          resources: [
            { title: 'Khan Academy: Ratios & Percentages', provider: 'Khan Academy', url: 'https://www.khanacademy.org/math/cc-sixth-grade-math/cc-6th-ratios-prop-topic', resourceType: 'course', difficulty: 'beginner' },
          ],
        },
      ],
    },
  ],
};
