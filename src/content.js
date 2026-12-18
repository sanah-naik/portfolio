// Every word on the site lives here, so the immersive and classic views can never drift apart.
// Rules (see PRODUCT.md): no customer names, no invented numbers, statuses exactly as published.

export const person = {
  name: 'Sanah Naik',
  role: 'Full-stack engineer',
  place: 'Pune, India',
  headline: ['I write the code.', 'Then I keep it alive.'],
  intro:
    'I build software end to end, from the interface down to the servers it runs on. I learned the bottom half the hard way, two years inside a large enterprise platform, and I bring that depth to everything I make.',
  email: 'sanahnaik5@gmail.com',
  links: {
    github: 'https://github.com/sanah-naik',
    linkedin: 'https://www.linkedin.com/in/sanah-naik-',
    fluentNotes: 'https://github.com/sanah-naik/Fluent-Notes/releases/latest',
  },
  // set to 'resume.pdf' once a copy without the phone number is in public/
  resume: null,
}

// Real lines from her repositories (hostnames, paths and secrets removed).
// `to` says which object the fragment compiles into.
export const codeFragments = [
  { to: 'notes', text: "mainWindow.setIgnoreMouseEvents(true, { forward: true });" },
  { to: 'notes', text: "mainWindow.setAlwaysOnTop(true, 'screen-saver');" },
  { to: 'notes', text: "ipcMain.handle('save-notes-to-disk', ...)" },
  { to: 'notes', text: "globalShortcut.register('CommandOrControl+Alt+N', ...)" },
  { to: 'vault', text: 'const PBKDF2_ITERATIONS = 100000;' },
  { to: 'vault', text: 'const key = CryptoJS.PBKDF2(password, saltWords, {' },
  { to: 'vault', text: "router.post('/credentials', requireAuth, ...)" },
  { to: 'vault', text: 'export function generateSalt(): string {' },
  { to: 'tools', text: "app.get('/api/system-metrics/all', (req, res) => {" },
  { to: 'tools', text: "app.post('/api/services/:id/:action', async (req, res) => {" },
  { to: 'tools', text: 'public Overview overview() {' },
  { to: 'tools', text: 'RemoteExecutor.Output runOn(String server, String script, ...)' },
  { to: 'tools', text: 'public void update(Inventory inventory) {' },
  { to: 'ecg', text: "VotingClassifier(estimators=[knn, svm, rf], voting='soft')" },
  { to: 'ecg', text: 'GridSearchCV(model, params, cv=5)' },
  { to: 'ecg', text: 'signal = minmax(trace[lead])' },
  { to: 'deploy', text: "stage('Build Microservices (Parallel)') {" },
  { to: 'deploy', text: "stage('Take MSSQL Backup') {" },
  { to: 'deploy', text: "stage('Stopping Microservices') {" },
  { to: 'deploy', text: "sh 'systemctl restart httpd'" },
  { to: 'deploy', text: '@GetMapping("/page-all")' },
  { to: 'deploy', text: 'SELECT sql_id, elapsed_time FROM v$sql ORDER BY 2 DESC' },
]

export const build = [
  {
    id: 'notes',
    name: 'Fluent Notes',
    kind: 'Personal product, built with Electron',
    lede: 'Sticky notes that stay out of my way.',
    body: [
      'Notes dock to the edge of the screen, slide out when I hover, and let clicks pass straight through when I am working underneath them. Checklists, themes, keyboard shortcuts, everything stored on my own disk.',
      'I built it because I wanted it. I use it every day.',
    ],
    facts: ['Electron, vanilla JS, ~7k lines', 'Windows installer and portable build', 'v1.0.0 released'],
    action: { label: 'Download Fluent Notes', href: person.links.fluentNotes },
  },
  {
    id: 'vault',
    name: 'Alohomora',
    kind: 'Team tool, React and Express',
    lede: 'A shared vault for the credentials a consulting team actually juggles.',
    body: [
      'Every environment we run has logins: servers, databases, license portals. They used to live in chats and spreadsheets. Alohomora gives each person a private vault and the team a shared one, with a password generator and strength checks built in.',
      'My team at DS uses it, and so do I.',
    ],
    facts: ['React 19, Express, SQLite or SQL Server', 'Private and shared vaults, admin console', 'Used by my team'],
    interaction: 'Turn the dial',
  },
  {
    id: 'tools',
    name: 'The monitoring tools',
    kind: 'Internal tools I built on my own',
    lede: 'Nobody asked for these. The team uses them anyway.',
    items: [
      {
        name: 'InfraInsight',
        body: 'One screen for a whole 3DEXPERIENCE environment: live server metrics, start and stop services, tail logs, watch the Oracle database, read license and session reports. It grew out of five smaller tools I had written and merged into one.',
        facts: ['React, Express, Socket.io', 'PowerShell and SSH collection', '~19k lines'],
      },
      {
        name: 'PCS Monitoring',
        body: 'For performance, capacity and scalability work. Version one ran load tests and diagnostics in Python. Version two is the rebuild done properly: agentless over WinRM and SSH, it finds what runs on each machine by itself and keeps a year of history.',
        facts: ['Spring Boot 4, React 19, SQLite', 'TomEE over JMX, Oracle and SQL Server', 'Installs nothing on the servers'],
      },
      {
        name: 'Skills Intelligence Platform',
        body: 'A skill matrix for the whole practice: people rate themselves, managers see team readiness at a glance, and reports go out on a schedule.',
        facts: ['LDAP sign-in', 'Manager and readiness dashboards', 'Scheduled PDF reports'],
      },
    ],
    note: 'Screens shown here use demo data.',
  },
  {
    id: 'ecg',
    name: 'ECG research',
    kind: 'Final-year research, published twice',
    lede: 'Taught a model to read paper ECGs.',
    body: [
      'Many clinics still print ECGs on paper, and reading them well takes a specialist. We photographed 12-lead printouts, stripped the grid, pulled each lead out as a clean signal, and trained an ensemble of KNN, SVM and random forest to vote on the result.',
      'It sorts a trace into four conditions: normal, abnormal heartbeat, a heart attack in progress, or a history of one. Around 95% accuracy.',
    ],
    papers: [
      {
        title: 'ECG signal classification via ensemble learning: addressing intra and inter-patient variations',
        venue: 'International Journal of Information Technology (Springer), vol. 16, 2024',
        href: 'https://doi.org/10.1007/s41870-024-02086-4',
      },
      {
        title: 'A Machine Learning Framework for the Classification of ECG Signals',
        venue: 'IEEE, INDIACom 2024',
        href: 'https://doi.org/10.23919/INDIACom61295.2024.10498810',
      },
    ],
  },
]

export const deploy = {
  lede: 'Then it runs somewhere real.',
  intro:
    'Since 2024 I have worked at Dassault Systèmes on 3DEXPERIENCE, an enterprise platform big enough that no problem is ever one layer deep. It is where I learned infrastructure properly, and it changed how I build everything else.',
  lessons: [
    {
      name: 'Whole systems, end to end',
      body: 'Servers, databases, networking, deployment and the application on top. I set these up, tune them and keep them running, so I know what my code is standing on.',
    },
    {
      name: 'Debugging in production',
      body: 'When something breaks for real users, the cause can sit in any layer: a proxy setting, a slow query, a heap limit, a bad deploy. I have learned to follow it down the stack until it is found.',
    },
    {
      name: 'Tools that fix real problems',
      body: 'InfraInsight and PCS Monitoring started as things my team kept doing by hand. I built them on my own time and the team runs on them now.',
    },
    {
      name: 'Clients, not tickets',
      body: 'I work with clients directly: hearing the problem in their words, turning it into a design, and shipping something that works in their environment.',
    },
  ],
  missions: [
    {
      id: 'maritime',
      name: 'A ship-classification society',
      brief: 'Surveyors check hull plates for corrosion against class rules, and engineers review ship designs. Both run on custom web apps.',
      architecture:
        'Spring Boot microservices behind Apache with HTTP/2, a rule engine for the thickness checks, SQL Server underneath, Linux in production.',
      outcome: [
        'Built a Jenkins pipeline that takes a deployment from about 30 minutes to about 5.',
        'Fixed and deployed 46 priority issues on the thickness-measurement app.',
        'Shipped features on the design-review app and closed out a security test.',
      ],
    },
    {
      id: 'automotive',
      name: 'A large automotive manufacturer',
      brief: 'Parts and bills of materials need to reach SAP without anyone retyping them.',
      architecture: 'Java services and web services exposing material and BOM data to SAP, with test and production builds deployed daily.',
      outcome: ['Worked on the integration for material master and BOM data.', 'Supported daily build deployments to test and production.'],
    },
    {
      id: 'platform',
      name: 'Production, every day',
      brief: 'Every one of these apps needs an environment that stays up and stays fast.',
      architecture: 'TomEE, Apache and HAProxy in front; Oracle or SQL Server behind; Windows Server and RHEL underneath.',
      outcome: [
        'Install, configure and maintain environments from pre-checks to post-install tuning.',
        'Sizing work with senior architects: hardware validation and capacity notes.',
        'SOPs and deployment guides so the next person is not starting from zero.',
      ],
    },
  ],
}

export const alive = {
  lede: 'And it stays up.',
  body: 'That pulse you see is the whole point. Code is only finished when it is running somewhere, and someone is watching it.',
  credentials: [
    { name: 'Infrastructure Consultant Certification', by: 'Dassault Systèmes', when: '2025' },
    { name: '3DEXPERIENCE Architecture Fundamentals, Level 1', by: 'Dassault Systèmes', when: '2025' },
    { name: '3DEXPERIENCE Installation Fundamentals, Level 1', by: 'Dassault Systèmes', when: '2025' },
    { name: 'AWS Certified Cloud Practitioner', by: 'Amazon Web Services', when: '2024' },
  ],
  timeline: [
    { when: '2024 to now', what: 'Technical Consultant, Dassault Systèmes India' },
    { when: 'Feb to Jun 2024', what: 'Intern, Industry Process Consultant, Dassault Systèmes' },
    { when: 'Feb to Aug 2023', what: 'Software engineer intern, Garg Group' },
    { when: '2020 to 2024', what: 'B.E. Computer Engineering, Bharati Vidyapeeth College of Engineering for Women, Pune' },
  ],
  stack: ['Java, Spring Boot', 'TypeScript, React', 'Python', 'TCL', 'TomEE, Apache, HAProxy', 'Oracle, SQL Server', 'RHEL, Windows Server', 'Jenkins'],
}

export const contact = {
  lede: 'Say hello.',
  body: 'I am open to platform and software engineering roles. The fastest way to reach me is email.',
}

// The loading screen's log. Each step resolves when the real thing it names has finished.
export const bootLog = [
  { id: 'fonts', text: 'fetch fonts' },
  { id: 'scene', text: 'load scene' },
  { id: 'compile', text: 'compile shaders' },
  { id: 'racks', text: 'mount racks (3)' },
]
