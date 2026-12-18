// Every word on the site lives here.
// Rules: no client names or details a person in the industry could trace, no invented numbers,
// research status exactly as published. See PRODUCT.md.

export const person = {
  name: 'Sanah Naik',
  headline: ['I write the code.', 'Then I keep it alive.'],
  intro:
    'Full-stack engineer at Dassault Systèmes in Pune. I build software end to end, and I run the servers it lives on.',
  email: 'sanahnaik5@gmail.com',
  resume: 'resume.pdf',
  links: {
    github: 'https://github.com/sanah-naik',
    linkedin: 'https://www.linkedin.com/in/sanah-naik-',
    fluentNotes: 'https://github.com/sanah-naik/Fluent-Notes/releases/latest',
  },
}

export const sections = [
  { id: 'personal', label: 'Personal projects', short: 'Personal' },
  { id: 'client-work', label: 'Client work', short: 'Client work' },
  { id: 'tools', label: 'Tools I built', short: 'Tools' },
]

export const personal = {
  title: 'Built on my own, for myself',
  fluentNotes: {
    name: 'Fluent Notes',
    what: 'A desktop sticky-notes app for Windows.',
    body: [
      'Notes dock to the edge of the screen and slide out when I hover. Clicks pass straight through them, so they never get in the way of what I am working on underneath. Checklists, colour themes and keyboard shortcuts, all saved on my own disk.',
      'I built it for myself, and I use it every day.',
    ],
    stack: ['Electron', 'Plain JavaScript', 'Windows installer and portable build'],
  },
  alohomora: {
    name: 'Alohomora',
    what: 'A password manager with private and shared vaults.',
    body: [
      'Passwords and notes are encrypted in your browser with AES-256, using a key made from your master password. The key is never stored, and the server only ever holds the encrypted data.',
      'My team uses it too.',
    ],
    features: [
      'Encrypted in your browser, with a key from your master password',
      'Private vaults, and shared ones for a team',
      'Password generator and strength check',
      'Folders, search and an admin console',
    ],
    stack: ['React and TypeScript', 'Node and Express', 'SQL Server or SQLite'],
  },
  ecg: {
    name: 'ECG research',
    what: 'My final-year project: teaching a model to read paper ECGs.',
    body: [
      'Many clinics still print ECGs on paper, and reading them well takes a specialist. We photographed 12-lead printouts, removed the grid, pulled each lead out as a clean signal, and trained an ensemble of KNN, SVM and random forest models to vote on the result.',
      'It sorts a trace into four groups: normal, abnormal heartbeat, a heart attack in progress, or a past heart attack. Accuracy was around 95%.',
    ],
    papers: [
      {
        title: 'ECG signal classification via ensemble learning: addressing intra and inter-patient variations',
        venue: 'International Journal of Information Technology, Springer, 2024',
        href: 'https://doi.org/10.1007/s41870-024-02086-4',
      },
      {
        title: 'A Machine Learning Framework for the Classification of ECG Signals',
        venue: 'INDIACom 2024, IEEE',
        href: 'https://doi.org/10.23919/INDIACom61295.2024.10498810',
      },
    ],
  },
}

export const clientWork = {
  title: 'My day job',
  intro:
    'Since June 2024 I have been a Technical Consultant at Dassault Systèmes, delivering 3DEXPERIENCE, its enterprise platform, for large clients. I write the custom code and I run the servers. Client names stay private.',
  cases: [
    {
      client: 'A maritime classification body',
      context: 'Their engineers and surveyors work in custom web apps built on the platform.',
      results: [
        { figure: '30 → 5 min', label: 'per deployment, after the pipeline' },
        { figure: '46', label: 'priority issues fixed and shipped' },
      ],
      infra: [
        'Built a Jenkins pipeline that automates each release: build the services, back up the database, stop, deploy and restart.',
        'Wrote the Linux deployment guide the team now follows.',
      ],
      code: [
        'Took over an inherited Spring Boot application and fixed 46 priority issues, through user testing to the client’s sign-off.',
        'Made the interface changes the client asked for.',
      ],
    },
    {
      client: 'A large automotive manufacturer',
      context: 'Their supplier-sourcing workflow moved to a new platform version and had to talk to SAP.',
      results: [
        { figure: '70 s → 1.1 s', label: 'dashboard load time' },
        { figure: 'Daily', label: 'production deployments' },
      ],
      infra: [
        'Ran daily production deployments inside a fixed two-hour evening window, with backups and a rollback plan for each one.',
      ],
      code: [
        'Wrote the SAP integration with a colleague: systems exchange messages over ActiveMQ queues, supplier data is checked against SAP and internal records, and approved data is pushed back.',
        'Rewrote the slow query behind a dashboard with a colleague, taking it from about 70 seconds to about 1.1.',
      ],
    },
  ],
  lessons: {
    title: 'What this work taught me',
    items: [
      {
        name: 'Systems end to end',
        body: 'Servers, databases, networking, deployment and the application on top. I set them up and keep them running, so I know what my code is standing on.',
      },
      {
        name: 'Debugging in production',
        body: 'When something breaks for real users, the cause can sit in any layer. I follow it down the stack until I find it.',
      },
      {
        name: 'Working with clients directly',
        body: 'I hear the problem in their words, turn it into something buildable, and ship it in their environment.',
      },
    ],
  },
}

export const tools = {
  title: 'Nobody asked for these. The team uses them anyway.',
  intro: 'Built on my own initiative, on top of my client work. Screens show demo data.',
  items: [
    {
      id: 'infrainsight',
      name: 'InfraInsight',
      what: 'A real-time operations dashboard for a multi-server enterprise stack.',
      body: 'Live CPU, memory and disk for every machine, start and stop services, follow logs, watch the database, and read licence and session reports, all from one screen. I built it for 3DEXPERIENCE environments, and it replaced five smaller tools I had written before.',
      stack: ['React and TypeScript', 'Node, Express and Socket.io', 'PowerShell and SSH'],
      shot: null,
    },
    {
      id: 'pcs',
      name: 'PCS Monitoring',
      what: 'Performance, capacity and scalability monitoring, with nothing installed on the servers.',
      body: 'It reads Windows and Linux machines over WinRM and SSH. Give it host names and it works out what runs on each one, then keeps a year of history for capacity planning.',
      stack: ['Spring Boot', 'React', 'SQLite'],
      shot: {
        src: 'shots/pcs.webp',
        w: 1506,
        h: 740,
        alt: 'PCS Monitoring overview on demo data: one service down, two warnings, uptime and the four main applications',
      },
    },
    {
      id: 'skills',
      name: 'Skills Intelligence Platform',
      what: 'A skill matrix and readiness dashboards for our team.',
      body: 'People rate their own skills, managers see how ready the team is for upcoming work, and reports go out on a schedule.',
      stack: ['React and TypeScript', 'Node and Express', 'LDAP sign-in and scheduled PDF reports'],
      shot: null,
    },
  ],
}

export const about = {
  stack: [
    { group: 'Languages', items: 'Java, TypeScript, JavaScript, Python, SQL' },
    { group: 'Front end', items: 'React, Electron' },
    { group: 'Back end', items: 'Spring Boot, Node.js, Express, Socket.io, ActiveMQ' },
    { group: 'Data', items: 'Oracle, SQL Server, SQLite' },
    { group: 'Infrastructure', items: 'Linux (RHEL), Windows Server, TomEE, Apache, HAProxy, Jenkins' },
  ],
  timeline: [
    { when: 'Jun 2024 to now', what: 'Technical Consultant, Dassault Systèmes' },
    { when: 'Feb to Jun 2024', what: 'Intern, Industry Process Consultant, Dassault Systèmes' },
    { when: 'Feb to Aug 2023', what: 'Software engineer intern, Garg Group' },
    { when: '2020 to 2024', what: 'B.E. Computer Engineering, Bharati Vidyapeeth College of Engineering for Women, Pune' },
  ],
  credentials: [
    { name: 'Infrastructure Consultant Certification', by: 'Dassault Systèmes, 2025' },
    { name: '3DEXPERIENCE Architecture Fundamentals, Level 1', by: 'Dassault Systèmes, 2025' },
    { name: '3DEXPERIENCE Installation Fundamentals, Level 1', by: 'Dassault Systèmes, 2025' },
    { name: 'AWS Certified Cloud Practitioner', by: 'Amazon Web Services, 2024' },
  ],
}

export const contact = {
  title: 'Say hello.',
  body: 'I am open to full-stack and platform engineering roles. Email is the fastest way to reach me.',
}
