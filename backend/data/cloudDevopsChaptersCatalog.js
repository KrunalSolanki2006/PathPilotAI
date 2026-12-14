const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const makeChapter = ({
  title,
  description,
  difficulty = 'beginner',
  estimatedMinutes = 35,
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
        `Understand the concepts behind ${title}`,
        `Apply ${title} in cloud & DevOps workflows`,
      ],
      importantConcepts: [title],
      prerequisites: ['Basic command line & networking fundamentals'],
      difficulty,
      estimatedMinutes,
      skills,
      resources,
    },
  ],
});

const dockerCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['Docker'],
    resources: [
      {
        title: `Docker Official Docs: ${title}`,
        provider: 'Docker Docs',
        description: `Official Docker Engine documentation for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

const linuxCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['Linux'],
    resources: [
      {
        title: `Linux Tutorial & Reference: ${title}`,
        provider: extra.provider || 'Ubuntu / Linux Docs',
        description: `Hands-on Linux command and system administration guide for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

const awsCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['AWS'],
    resources: [
      {
        title: `AWS Official Docs: ${title}`,
        provider: 'Amazon Web Services',
        description: `Official AWS documentation covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const azureCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Azure'],
    resources: [
      {
        title: `Microsoft Learn: ${title}`,
        provider: 'Microsoft Learn',
        description: `Official Microsoft Azure documentation and training for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const gcpCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Google Cloud'],
    resources: [
      {
        title: `Google Cloud Docs: ${title}`,
        provider: 'Google Cloud',
        description: `Official GCP documentation covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const k8sCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['Kubernetes'],
    resources: [
      {
        title: `Kubernetes Official Docs: ${title}`,
        provider: 'Kubernetes.io',
        description: `Official Kubernetes documentation for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const cicdCh = (title, description, docUrl, provider = 'GitHub Docs', extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'intermediate',
    skills: ['CI/CD'],
    resources: [
      {
        title: `${provider}: ${title}`,
        provider,
        description: `Official CI/CD pipeline documentation for ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'intermediate',
        isOfficial: true,
      },
    ],
  });

const gitCh = (title, description, docUrl, extra = {}) =>
  makeChapter({
    title,
    description,
    difficulty: extra.difficulty || 'beginner',
    skills: ['Git', 'GitHub'],
    resources: [
      {
        title: `Git Official Reference: ${title}`,
        provider: extra.provider || 'Git-SCM / GitHub Docs',
        description: `Official version control guide covering ${title}.`,
        url: docUrl,
        resourceType: 'documentation',
        difficulty: extra.difficulty || 'beginner',
        isOfficial: true,
      },
    ],
  });

export const CLOUD_DEVOPS_CHAPTERS_CATALOG = {
  'cloud-and-devops:docker': [
    dockerCh('Introduction to Containers and Docker', 'Containers vs virtual machines, isolation, and portability.', 'https://docs.docker.com/get-started/docker-overview/'),
    dockerCh('Docker Architecture', 'Docker daemon, CLI client, containerd, registries, and namespaces.', 'https://docs.docker.com/get-started/docker-overview/#docker-architecture'),
    dockerCh('Docker Installation and Configuration', 'Installing Docker Desktop / Docker Engine and verifying hello-world.', 'https://docs.docker.com/get-started/get-docker/'),
    dockerCh('Docker Images and Containers', 'Read-only image layers, copy-on-write container layers, and tags.', 'https://docs.docker.com/get-started/workshop/02_our_app/'),
    dockerCh('Dockerfile Fundamentals', 'FROM, WORKDIR, COPY, RUN, ENV, EXPOSE, CMD, and ENTRYPOINT.', 'https://docs.docker.com/reference/dockerfile/'),
    dockerCh('Docker Image Building', 'docker build, .dockerignore, and layer caching optimization.', 'https://docs.docker.com/build/building/best-practices/', { difficulty: 'intermediate' }),
    dockerCh('Container Lifecycle and Commands', 'run, ps, exec, logs, stop, rm, and inspecting containers.', 'https://docs.docker.com/reference/cli/docker/container/'),
    dockerCh('Docker Volumes and Persistent Storage', 'Named volumes vs bind mounts for databases and uploads.', 'https://docs.docker.com/engine/storage/volumes/', { difficulty: 'intermediate' }),
    dockerCh('Docker Networking', 'Bridge, host, none networks, and container-to-container DNS.', 'https://docs.docker.com/engine/network/', { difficulty: 'intermediate' }),
    dockerCh('Docker Compose', 'Defining multi-container stacks (app + DB) with compose.yaml.', 'https://docs.docker.com/compose/', { difficulty: 'intermediate' }),
    dockerCh('Multi-stage Builds', 'Separating build tools from minimal production runtime images.', 'https://docs.docker.com/build/building/multi-stage/', { difficulty: 'advanced' }),
    dockerCh('Container Registries', 'Tagging and pushing images to Docker Hub and GitHub Container Registry.', 'https://docs.docker.com/docker-hub/repos/', { difficulty: 'intermediate' }),
    dockerCh('Container Security and Best Practices', 'Non-root users, minimal base images (Alpine), and vulnerability scanning.', 'https://docs.docker.com/build/building/best-practices/', { difficulty: 'advanced' }),
    dockerCh('Docker in Development and Deployment', 'Dev containers, hot reload, and shipping containers to production.', 'https://docs.docker.com/get-started/workshop/', { difficulty: 'intermediate' }),
  ],

  'cloud-and-devops:linux': [
    linuxCh('Introduction to Linux Operating System', 'Open-source kernel, GNU utilities, and why Linux powers cloud servers.', 'https://ubuntu.com/tutorials/command-line-for-beginners'),
    linuxCh('Linux Architecture and Distributions', 'Kernel, shell, user space, and Ubuntu, Debian, RHEL, Alpine distros.', 'https://ubuntu.com/tutorials/command-line-for-beginners'),
    linuxCh('Linux Installation and Environment', 'WSL2, VMs, cloud Linux instances, and terminal navigation.', 'https://learn.microsoft.com/en-us/windows/wsl/install', { provider: 'Microsoft Learn' }),
    linuxCh('File System Hierarchy', '/, /bin, /etc, /var, /home, /usr, and /tmp directory conventions.', 'https://man7.org/linux/man-pages/man7/hier.7.html', { provider: 'Linux man-pages' }),
    linuxCh('Basic Linux Commands', 'pwd, ls, cd, cat, less, grep, find, and piping (|).', 'https://ubuntu.com/tutorials/command-line-for-beginners'),
    linuxCh('File and Directory Management', 'mkdir, cp, mv, rm, ln (symlinks), tar, and gzip.', 'https://ubuntu.com/tutorials/command-line-for-beginners'),
    linuxCh('Permissions and Ownership', 'rwx bits, chmod (755/644), chown, and chgrp.', 'https://man7.org/linux/man-pages/man1/chmod.1.html', { provider: 'Linux man-pages' }),
    linuxCh('User and Group Management', 'useradd, usermod, passwd, sudoers, and /etc/passwd.', 'https://man7.org/linux/man-pages/man8/useradd.8.html', { provider: 'Linux man-pages', difficulty: 'intermediate' }),
    linuxCh('Process and Service Management', 'ps, top/htop, kill, and systemd (systemctl start/enable/status).', 'https://man7.org/linux/man-pages/man1/systemctl.1.html', { provider: 'Linux man-pages', difficulty: 'intermediate' }),
    linuxCh('Package Management', 'apt, dnf, yum, and keeping server packages updated.', 'https://ubuntu.com/server/docs/package-management'),
    linuxCh('Shell Scripting and Bash', 'Shebangs, variables, conditionals, loops, and cron automation.', 'https://www.gnu.org/software/bash/manual/bash.html', { provider: 'GNU Bash Manual', difficulty: 'intermediate' }),
    linuxCh('Environment Variables', 'export, PATH, ~/.bashrc, and printenv.', 'https://www.gnu.org/software/bash/manual/bash.html', { provider: 'GNU Bash Manual' }),
    linuxCh('Networking Commands', 'ip addr, ss, ping, traceroute, dig, curl, and netstat.', 'https://ubuntu.com/server/docs/network-configuration', { difficulty: 'intermediate' }),
    linuxCh('Log Management and System Monitoring', 'journalctl, /var/log, df -h, free -m, and tail -f.', 'https://man7.org/linux/man-pages/man1/journalctl.1.html', { provider: 'Linux man-pages', difficulty: 'intermediate' }),
    linuxCh('SSH and Remote Administration', 'SSH key pairs, ~/.ssh/authorized_keys, scp, and port forwarding.', 'https://ubuntu.com/server/docs/openssh-server', { difficulty: 'intermediate' }),
    linuxCh('Linux Security Fundamentals', 'ufw firewall, Fail2ban, disabling root SSH login, and least privilege.', 'https://ubuntu.com/server/docs/security-introduction', { difficulty: 'advanced' }),
  ],

  'cloud-and-devops:aws': [
    awsCh('Introduction to Cloud Computing and AWS', 'IaaS/PaaS/SaaS, on-demand elasticity, and AWS core services.', 'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html', { difficulty: 'beginner' }),
    awsCh('AWS Global Infrastructure', 'Regions, Availability Zones (AZs), and Edge Locations.', 'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/global-infrastructure.html', { difficulty: 'beginner' }),
    awsCh('AWS Shared Responsibility Model', 'Security OF the cloud (AWS) vs security IN the cloud (Customer).', 'https://aws.amazon.com/compliance/shared-responsibility-model/', { difficulty: 'beginner' }),
    awsCh('IAM and Access Management', 'Users, groups, roles, policies, MFA, and least privilege.', 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html'),
    awsCh('EC2 and Compute Services', 'Instance types, AMIs, key pairs, and launching virtual servers.', 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html'),
    awsCh('S3 and Object Storage', 'Buckets, objects, storage classes, versioning, and static hosting.', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html'),
    awsCh('EBS and Storage Services', 'Block storage volumes, snapshots, EFS, and S3 comparison.', 'https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html'),
    awsCh('VPC, Subnets and Security Groups', 'Public/private subnets, route tables, Internet Gateways, and NACLs.', 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html', { difficulty: 'advanced' }),
    awsCh('Route 53 and DNS', 'Hosted zones, A/CNAME/Alias records, and health-checked routing.', 'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html'),
    awsCh('RDS and Database Services', 'Managed PostgreSQL/MySQL, Multi-AZ backups, and read replicas.', 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html'),
    awsCh('Lambda and Serverless Computing', 'Event-driven functions, triggers, cold starts, and IAM execution roles.', 'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html'),
    awsCh('Load Balancing and Auto Scaling', 'Application Load Balancers (ALB) and horizontal Auto Scaling Groups.', 'https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html', { difficulty: 'advanced' }),
    awsCh('CloudWatch and Monitoring', 'Metrics, logs, alarms, and dashboards for AWS workloads.', 'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html'),
    awsCh('AWS Networking and Security', 'KMS encryption, Secrets Manager, WAF, and VPC security.', 'https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html', { difficulty: 'advanced' }),
    awsCh('AWS Deployment and Cost Management', 'AWS Budgets, Cost Explorer, Free Tier alerts, and Elastic Beanstalk.', 'https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html'),
  ],

  'cloud-and-devops:azure': [
    azureCh('Introduction to Microsoft Azure', 'Azure portal, CLI, subscriptions, and cloud service models.', 'https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/overview', { difficulty: 'beginner' }),
    azureCh('Azure Global Infrastructure', 'Regions, Availability Zones, and Region Pairs.', 'https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview', { difficulty: 'beginner' }),
    azureCh('Azure Resource Management', 'Resource Groups, Azure Resource Manager (ARM), and Bicep.', 'https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview', { difficulty: 'beginner' }),
    azureCh('Microsoft Entra ID and Identity', 'Users, RBAC roles, Managed Identities, and SSO.', 'https://learn.microsoft.com/en-us/entra/fundamentals/whatis'),
    azureCh('Azure Virtual Machines', 'Provisioning Linux/Windows VMs, sizes, and SSH access.', 'https://learn.microsoft.com/en-us/azure/virtual-machines/overview'),
    azureCh('Azure Storage and Blob Storage', 'Storage accounts, containers, Hot/Cool/Archive tiers.', 'https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction'),
    azureCh('Azure Virtual Networks', 'VNets, subnets, Network Security Groups (NSGs), and peering.', 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview', { difficulty: 'advanced' }),
    azureCh('Azure App Service', 'Deploying managed Node.js, Python, and .NET web apps.', 'https://learn.microsoft.com/en-us/azure/app-service/overview'),
    azureCh('Azure SQL Database', 'Managed relational cloud SQL with automated backups and scaling.', 'https://learn.microsoft.com/en-us/azure/azure-sql/database/sql-database-paas-overview'),
    azureCh('Azure Functions', 'Serverless event-driven compute with HTTP and queue triggers.', 'https://learn.microsoft.com/en-us/azure/azure-functions/functions-overview'),
    azureCh('Azure Kubernetes Service', 'Managed AKS clusters for containerized microservices.', 'https://learn.microsoft.com/en-us/azure/aks/intro-kubernetes', { difficulty: 'advanced' }),
    azureCh('Azure Monitor', 'Application Insights, Log Analytics, and alert rules.', 'https://learn.microsoft.com/en-us/azure/azure-monitor/overview'),
    azureCh('Azure Security and Governance', 'Azure Policy, Key Vault, and Microsoft Defender for Cloud.', 'https://learn.microsoft.com/en-us/azure/security/fundamentals/overview', { difficulty: 'advanced' }),
    azureCh('Azure Deployment and Cost Management', 'Azure Cost Management, budgets, and deployment slots.', 'https://learn.microsoft.com/en-us/azure/cost-management-billing/cost-management-billing-overview'),
  ],

  'cloud-and-devops:google-cloud': [
    gcpCh('Introduction to Google Cloud Platform', 'GCP console, gcloud CLI, and core compute/data services.', 'https://cloud.google.com/docs/overview', { difficulty: 'beginner' }),
    gcpCh('GCP Projects and Resource Hierarchy', 'Organizations, folders, projects, and billing accounts.', 'https://cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy', { difficulty: 'beginner' }),
    gcpCh('IAM and Access Management', 'Principals, predefined/custom roles, and service accounts.', 'https://cloud.google.com/iam/docs/overview'),
    gcpCh('Compute Engine', 'Managed VMs, machine types, and startup scripts.', 'https://cloud.google.com/compute/docs/instances'),
    gcpCh('Cloud Storage', 'Object buckets, Standard/Nearline/Coldline/Archive classes.', 'https://cloud.google.com/storage/docs/introduction'),
    gcpCh('Virtual Private Cloud', 'Global VPC networks, subnets, firewall rules, and Cloud NAT.', 'https://cloud.google.com/vpc/docs/overview', { difficulty: 'advanced' }),
    gcpCh('Cloud SQL and Databases', 'Managed PostgreSQL/MySQL and Firestore NoSQL.', 'https://cloud.google.com/sql/docs/introduction'),
    gcpCh('Google Kubernetes Engine', 'Autopilot and Standard GKE clusters.', 'https://cloud.google.com/kubernetes-engine/docs/concepts/kubernetes-engine-overview', { difficulty: 'advanced' }),
    gcpCh('Cloud Run and Serverless Computing', 'Deploying stateless containers with automatic scale-to-zero.', 'https://cloud.google.com/run/docs/overview/what-is-cloud-run'),
    gcpCh('Cloud Functions', 'Event-driven lightweight serverless functions.', 'https://cloud.google.com/functions/docs/concepts/overview'),
    gcpCh('BigQuery Fundamentals', 'Serverless petabyte-scale SQL data warehouse.', 'https://cloud.google.com/bigquery/docs/introduction'),
    gcpCh('Cloud Monitoring and Logging', 'Cloud Operations dashboards, uptime checks, and log explorer.', 'https://cloud.google.com/monitoring/docs/monitoring-overview'),
    gcpCh('Security and Networking', 'Secret Manager, Cloud Armor, and VPC Service Controls.', 'https://cloud.google.com/security/overview', { difficulty: 'advanced' }),
    gcpCh('Deployment and Cost Management', 'Cloud Build, pricing calculator, and budget alerts.', 'https://cloud.google.com/billing/docs/how-to/budgets'),
  ],

  'cloud-and-devops:kubernetes': [
    k8sCh('Introduction to Kubernetes and Container Orchestration', 'Why orchestration is needed for scaling, self-healing, and rollouts.', 'https://kubernetes.io/docs/concepts/overview/', { difficulty: 'beginner' }),
    k8sCh('Kubernetes Architecture', 'Declarative state reconciliation and control loop model.', 'https://kubernetes.io/docs/concepts/architecture/', { difficulty: 'beginner' }),
    k8sCh('Cluster, Nodes and Control Plane', 'API Server, etcd, Scheduler, Controller Manager, kubelet, and kube-proxy.', 'https://kubernetes.io/docs/concepts/architecture/nodes/'),
    k8sCh('Pods and Containers', 'Smallest deployable unit, multi-container pods, and YAML manifests.', 'https://kubernetes.io/docs/concepts/workloads/pods/', { difficulty: 'beginner' }),
    k8sCh('Deployments and ReplicaSets', 'Rolling updates, rollbacks, and maintaining desired replica counts.', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/'),
    k8sCh('Services and Networking', 'ClusterIP, NodePort, LoadBalancer, and pod-to-pod networking.', 'https://kubernetes.io/docs/concepts/services-networking/service/'),
    k8sCh('Namespaces', 'Logical cluster isolation for dev, staging, and production teams.', 'https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/'),
    k8sCh('ConfigMaps and Secrets', 'Decoupling non-sensitive config and base64/encrypted secrets from images.', 'https://kubernetes.io/docs/concepts/configuration/configmap/'),
    k8sCh('Persistent Volumes and Storage', 'PV, PVC, and StorageClasses for stateful workloads.', 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/', { difficulty: 'advanced' }),
    k8sCh('Ingress Controllers', 'HTTP/HTTPS path-based routing and TLS termination.', 'https://kubernetes.io/docs/concepts/services-networking/ingress/', { difficulty: 'advanced' }),
    k8sCh('Health Checks and Probes', 'livenessProbe, readinessProbe, and startupProbe configuration.', 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/'),
    k8sCh('Configuring Autoscaling', 'HorizontalPodAutoscaler (HPA) based on CPU/memory metrics.', 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/', { difficulty: 'advanced' }),
    k8sCh('Helm Charts', 'Templating, versioning, and installing Kubernetes applications with Helm.', 'https://helm.sh/docs/intro/using_helm/', { difficulty: 'advanced' }),
    k8sCh('Kubernetes Security', 'RBAC, ServiceAccounts, NetworkPolicies, and Pod Security Standards.', 'https://kubernetes.io/docs/concepts/security/overview/', { difficulty: 'advanced' }),
    k8sCh('Monitoring and Troubleshooting', 'kubectl logs, describe, events, and CrashLoopBackOff debugging.', 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/'),
  ],

  'cloud-and-devops:cicd': [
    cicdCh('Introduction to Continuous Integration and Continuous Delivery', 'Automating build, test, and release cycles reliably.', 'https://docs.github.com/en/actions/about-github-actions/understanding-github-actions', 'GitHub Docs', { difficulty: 'beginner' }),
    cicdCh('DevOps Lifecycle', 'Plan, Code, Build, Test, Release, Deploy, Operate, and Monitor.', 'https://www.atlassian.com/devops', 'Atlassian', { difficulty: 'beginner' }),
    cicdCh('CI/CD Pipeline Architecture', 'Triggers, runners, jobs, steps, artifacts, and gates.', 'https://docs.github.com/en/actions/using-workflows/about-workflows'),
    cicdCh('Source Code Management Integration', 'Branch triggers, pull-request checks, and status badges.', 'https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows'),
    cicdCh('Build Automation', 'Caching dependencies and producing reproducible build artifacts.', 'https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/storing-and-sharing-data-from-a-workflow'),
    cicdCh('Automated Testing in Pipelines', 'Running lint, unit tests, and API integration tests on every PR.', 'https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing'),
    cicdCh('Continuous Deployment', 'Automated staging and production releases with approval gates.', 'https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment'),
    cicdCh('GitHub Actions Fundamentals', 'YAML workflow syntax, marketplace actions, and matrix builds.', 'https://docs.github.com/en/actions/writing-workflows/quickstart', 'GitHub Docs', { difficulty: 'beginner' }),
    cicdCh('Jenkins Fundamentals', 'Jenkinsfiles, Declarative Pipelines, agents, and plugins.', 'https://www.jenkins.io/doc/book/pipeline/', 'Jenkins Docs'),
    cicdCh('Pipeline Configuration', 'Reusable workflows, conditional steps, and matrix strategies.', 'https://docs.github.com/en/actions/sharing-automations/reusing-workflows', 'GitHub Docs', { difficulty: 'advanced' }),
    cicdCh('Environment and Secret Management', 'Encrypted repository secrets, OIDC tokens, and environment scoping.', 'https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions'),
    cicdCh('Docker Integration', 'Building and pushing container images inside CI pipelines.', 'https://docs.docker.com/build/ci/github-actions/', 'Docker Docs', { difficulty: 'advanced' }),
    cicdCh('Deployment Strategies', 'Rolling, Blue-Green, and Canary deployments with zero downtime.', 'https://martinfowler.com/bliki/BlueGreenDeployment.html', 'martinfowler.com', { difficulty: 'advanced' }),
    cicdCh('Pipeline Security', 'Pinning third-party actions, minimal permissions, and SBOMs.', 'https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions', 'GitHub Docs', { difficulty: 'advanced' }),
    cicdCh('Monitoring and Pipeline Optimization', 'Dependency caching, parallel jobs, and reducing build times.', 'https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/caching-dependencies-to-speed-up-workflows'),
  ],

  'cloud-and-devops:git-and-github': [
    gitCh('Introduction to Version Control', 'Centralized vs distributed version control and tracking code history.', 'https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control'),
    gitCh('Git Installation and Configuration', 'Installing Git and setting user.name, user.email, and SSH keys.', 'https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup'),
    gitCh('Git Repository Fundamentals', 'Working directory, staging area (index), and local repository (.git).', 'https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F'),
    gitCh('Git Init, Clone, Add and Commit', 'Initializing repos, staging changes, and writing clear commit messages.', 'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository'),
    gitCh('Git Status and Log', 'Inspecting modified files, diffs, and commit history graphs.', 'https://git-scm.com/docs/git-log'),
    gitCh('Branching and Branch Management', 'Lightweight feature branches, git switch, and git branch.', 'https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell'),
    gitCh('Merging and Merge Conflicts', 'Fast-forward vs 3-way merges and resolving conflict markers cleanly.', 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging', { difficulty: 'intermediate' }),
    gitCh('Rebase and Cherry-Pick', 'Replaying linear history with git rebase and picking single commits.', 'https://git-scm.com/book/en/v2/Git-Branching-Rebasing', { difficulty: 'advanced' }),
    gitCh('Remote Repositories', 'Adding origin remotes and working with upstream repositories.', 'https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes'),
    gitCh('Git Push, Pull and Fetch', 'Synchronizing local branches safely without overwriting teammate work.', 'https://git-scm.com/docs/git-fetch'),
    gitCh('GitHub Repository Management', 'READMEs, .gitignore, licenses, and release tags.', 'https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories', { provider: 'GitHub Docs' }),
    gitCh('Pull Requests and Code Reviews', 'Opening PRs, inline review comments, and squash merges.', 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests', { provider: 'GitHub Docs' }),
    gitCh('GitHub Issues and Projects', 'Tracking bugs, feature requests, milestones, and Kanban boards.', 'https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues', { provider: 'GitHub Docs' }),
    gitCh('GitHub Actions Basics', 'Automating tests and checks on push and pull_request events.', 'https://docs.github.com/en/actions/writing-workflows/quickstart', { provider: 'GitHub Docs', difficulty: 'intermediate' }),
    gitCh('Branch Protection and Collaboration', 'Requiring PR reviews and passing status checks before merging to main.', 'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches', { provider: 'GitHub Docs', difficulty: 'intermediate' }),
    gitCh('Git Best Practices', 'Atomic commits, never committing .env secrets, and clean branching workflows.', 'https://git-scm.com/book/en/v2/Distributed-Git-Contributing-to-a-Project', { difficulty: 'intermediate' }),
  ],

  'cloud-and-devops:deployment': [
    makeChapter({ title: 'Introduction to Application Deployment', description: 'Moving code from localhost to reliable public production URLs.', skills: ['Deployment'], resources: [{ title: 'MDN: Deploying a Simple App', provider: 'MDN Web Docs', description: 'Overview of hosting, build artifacts, and production servers.', url: 'https://developer.mozilla.org/en-US/docs/Learn/Common_questions/Tools_and_setup/Upload_files_to_a_web_server', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Deployment Architecture', description: 'Static CDN edge hosting vs backend API servers vs managed databases.', skills: ['Deployment'], resources: [{ title: 'Vercel Architecture & Edge Network', provider: 'Vercel Docs', description: 'How modern frontend apps and edge networks serve traffic globally.', url: 'https://vercel.com/docs/edge-network/overview', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Domain Names and DNS', description: 'A, CNAME, TXT records, DNS propagation, and custom domain binding.', skills: ['Deployment', 'Networking'], resources: [{ title: 'Cloudflare Learning: DNS Records', provider: 'Cloudflare', description: 'Practical guide to A, CNAME, MX, and TXT DNS records.', url: 'https://www.cloudflare.com/learning/dns/dns-records/', resourceType: 'article' }] }),
    makeChapter({ title: 'Hosting Fundamentals', description: 'Shared hosting, VPS, PaaS (Render/Vercel), and serverless hosting.', skills: ['Deployment'], resources: [{ title: 'Render Official Docs: Web Services', provider: 'Render', description: 'Deploying managed Node.js, Python, and Docker web services.', url: 'https://render.com/docs/web-services', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Frontend Deployment', description: 'Deploying Vite/React SPAs with SPA rewrite rules on Vercel or Netlify.', skills: ['Deployment', 'React'], resources: [{ title: 'Vercel Docs: Deploying Vite', provider: 'Vercel Docs', description: 'Zero-config Vite React deployment and preview URLs.', url: 'https://vercel.com/docs/frameworks/vite', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Backend Deployment', description: 'Running Express/Node APIs in production with health checks and graceful shutdown.', skills: ['Deployment', 'Node.js'], resources: [{ title: 'Render Docs: Deploy Node.js Express App', provider: 'Render', description: 'Step-by-step backend API deployment guide.', url: 'https://render.com/docs/deploy-node-express-app', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Database Deployment and Connectivity', description: 'Connecting production backends to MongoDB Atlas or managed PostgreSQL.', difficulty: 'intermediate', skills: ['Deployment', 'Databases'], resources: [{ title: 'MongoDB Atlas: Connect to Your Cluster', provider: 'MongoDB', description: 'IP allowlists, SRV connection strings, and TLS in production.', url: 'https://www.mongodb.com/docs/atlas/tutorial/connect-to-your-cluster/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Environment Configuration', description: 'Injecting production secrets safely via platform env vars.', skills: ['Deployment'], resources: [{ title: 'Vercel Docs: Environment Variables', provider: 'Vercel Docs', description: 'Managing Preview vs Production environment variables securely.', url: 'https://vercel.com/docs/projects/environment-variables', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'HTTPS and SSL Certificates', description: 'TLS encryption, Let’s Encrypt, automatic certificate renewal, and HSTS.', difficulty: 'intermediate', skills: ['Deployment', 'Security'], resources: [{ title: 'Let’s Encrypt: How It Works', provider: 'Let’s Encrypt', description: 'Automated free TLS/SSL certificates via ACME protocol.', url: 'https://letsencrypt.org/how-it-works/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Reverse Proxies and Load Balancers', description: 'Nginx reverse proxy, SSL termination, and distributing backend traffic.', difficulty: 'intermediate', skills: ['Deployment', 'Networking'], resources: [{ title: 'NGINX Reverse Proxy Guide', provider: 'NGINX Docs', description: 'Official guide to proxying HTTP requests to backend servers.', url: 'https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Docker-based Deployment', description: 'Deploying containerized full-stack apps consistently across environments.', difficulty: 'intermediate', skills: ['Docker', 'Deployment'], resources: [{ title: 'Render Docs: Deploy with Docker', provider: 'Render', description: 'Deploying any Dockerfile-backed service to production.', url: 'https://render.com/docs/docker', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Cloud Deployment', description: 'Deploying workloads on AWS EC2/ECS, Azure App Service, or GCP Cloud Run.', difficulty: 'advanced', skills: ['AWS', 'Deployment'], resources: [{ title: 'Google Cloud Run Quickstart', provider: 'Google Cloud', description: 'Deploying containerized apps to serverless Cloud Run.', url: 'https://cloud.google.com/run/docs/quickstarts/deploy-container', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'CI/CD-Based Deployment', description: 'Triggering automatic preview and production builds from Git branches.', difficulty: 'intermediate', skills: ['CI/CD', 'Deployment'], resources: [{ title: 'GitHub Docs: Deploying with GitHub Actions', provider: 'GitHub Docs', description: 'Automating continuous deployment workflows.', url: 'https://docs.github.com/en/actions/how-tos/deploy', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Production Monitoring and Logging', description: 'Structured logs, error tracking, uptime alerts, and latency monitoring.', difficulty: 'intermediate', skills: ['Deployment'], resources: [{ title: 'Render Docs: Logs & Metrics', provider: 'Render', description: 'Monitoring production CPU, memory, and HTTP logs.', url: 'https://render.com/docs/logs', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Backup and Recovery', description: 'Automated database snapshots, point-in-time recovery, and rollback plans.', difficulty: 'intermediate', skills: ['Deployment', 'Databases'], resources: [{ title: 'MongoDB Atlas: Cloud Backups', provider: 'MongoDB', description: 'Configuring automated snapshots and point-in-time restore.', url: 'https://www.mongodb.com/docs/atlas/backup/cloud-backup/overview/', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Scaling and Performance Optimization', description: 'Vertical vs horizontal scaling, CDN caching, and DB connection pooling.', difficulty: 'advanced', skills: ['Deployment', 'Performance'], resources: [{ title: 'Vercel Docs: Caching & CDN', provider: 'Vercel Docs', description: 'Optimizing Cache-Control headers and edge caching.', url: 'https://vercel.com/docs/edge-network/caching', resourceType: 'documentation', isOfficial: true }] }),
    makeChapter({ title: 'Deployment Security and Troubleshooting', description: 'CORS origins, cookie SameSite/Secure flags, 502/504 debugging, and rollbacks.', difficulty: 'advanced', skills: ['Deployment', 'Security'], resources: [{ title: 'Express Production Best Practices: Security', provider: 'ExpressJS.com', description: 'Hardening production Node/Express deployments.', url: 'https://expressjs.com/en/advanced/best-practice-security.html', resourceType: 'documentation', isOfficial: true }] }),
  ],
};
