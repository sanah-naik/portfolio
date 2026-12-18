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
    linkedin: 'https://www.linkedin.com/in/sanah-naik-/',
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
    'Since June 2024 I have been a Technical Consultant at Dassault Systèmes. We deliver 3DEXPERIENCE, its enterprise platform, to large clients: I build the software around it and I run the servers.',
  cases: [
    {
      client: 'A maritime classification body',
      kind: 'Web app + integration',
      flow: 'survey',
      context:
        'When a ship comes in for survey, inspectors measure how much steel is left in its hull plating. I built the web app surveyors use to enter those readings, and it turns them into an accurate thickness certificate. The app runs on its own servers, separate from 3DEXPERIENCE.',
      results: [],
      groups: [
        {
          label: 'Code',
          items: [
            'Built the surveyor app: Spring Boot services behind an API gateway, the measurement forms, the rule checks, and the certificate it produces.',
            'Now building a two-way link with the ship’s virtual twin: the app pulls the ship’s compartments and survey scope from the 3D model, and sends the measurements back onto it.',
          ],
        },
        {
          label: 'Infrastructure',
          items: [
            'Wrote the Linux deployment guide the team now follows.',
          ],
        },
      ],
    },
    {
      client: 'A large automotive manufacturer',
      kind: 'Integration',
      flow: 'sap',
      context:
        'The client’s buyers decide where each part is sourced in 3DEXPERIENCE, but purchasing runs in SAP. I built the two-way integration between them.',
      results: [
        { figure: '19', label: 'message queues between the two systems' },
        { figure: '2', label: 'directions: 3DEXPERIENCE to SAP, and back' },
      ],
      groups: [
        {
          label: 'Code',
          items: [
            'A Spring Boot middleware on ActiveMQ, with separate queues in each direction.',
            'Out to SAP: approved sourcing decisions, with the parts, suppliers and costs behind them.',
            'Back from SAP: supplier details, part categories, import duty and landing costs, and the class library.',
            'Before anything is saved, parts lists and supplier records are checked against SAP and the client’s own records.',
          ],
        },
      ],
    },
    {
      client: 'A large engineering and shipbuilding company',
      kind: 'Infrastructure',
      flow: 'install',
      context:
        'I was their infrastructure consultant: I installed and configured the full platform across four environments, from development to production, and wrote the documentation and procedures their team runs it by.',
      results: [
        { figure: '4', label: 'environments installed and upgraded, with no rollbacks' },
        { figure: '2', label: 'major platform releases rolled out' },
      ],
      groups: [
        {
          label: 'Infrastructure',
          items: [
            'Installed two major releases across development, QA, user testing and production, following the client’s own rollout plan: every service, web app, search index and dashboard.',
            'Ran environment refreshes, copying production into test environments with database backup and restore.',
            'Upgraded the Apache web server, and ran regular hardware, resource and health checks on every environment.',
          ],
        },
        {
          label: 'Troubleshooting',
          items: [
            'Tracked down slow search, thumbnails that would not generate, proxy errors and desktop apps that could not connect.',
            'Wrote the operation guides and procedures their team uses for user setup and refreshes.',
          ],
        },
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
  title: 'Small problems I noticed, and fixed.',
  intro: 'I build these alongside my client work, whenever I see the team losing time to the same job. The screens use demo data.',
  items: [
    {
      id: 'infrainsight',
      name: 'InfraInsight',
      what: 'A real-time operations dashboard for a multi-server enterprise stack.',
      body: 'Live CPU, memory and disk for every machine, start and stop services, follow logs, watch the database, and read licence and session reports, all from one screen. I built it for 3DEXPERIENCE environments, and it replaced five smaller tools I had written before.',
      stack: ['React and TypeScript', 'Node, Express and Socket.io', 'PowerShell and SSH'],
      shot: {
        src: 'shots/infrainsight.webp',
        w: 1508,
        h: 512,
        alt: 'InfraInsight health view on demo data: four machines with live CPU and memory, one flagged critical',
      },
    },
    {
      id: 'pcs',
      name: 'PCS Monitoring',
      what: 'Performance, capacity and scalability monitoring, with nothing installed on the servers.',
      body: 'It reads Windows and Linux machines over WinRM and SSH. Give it host names and it works out what runs on each one, then keeps a year of history for capacity planning.',
      stack: ['Spring Boot', 'React', 'SQLite'],
      shot: {
        src: 'shots/pcs.webp',
        w: 1512,
        h: 668,
        alt: 'PCS Monitoring overview on demo data: one service down, two warnings, uptime and the four main applications',
      },
    },
    {
      id: 'skills',
      name: 'Skills Intelligence Platform',
      what: 'A skill matrix and readiness dashboards for our team.',
      body: 'People rate their own skills, managers see how ready the team is for upcoming work, and reports go out on a schedule.',
      stack: ['React and TypeScript', 'Node and Express', 'LDAP sign-in and scheduled PDF reports'],
      shot: {
        src: 'shots/skills.webp',
        w: 1234,
        h: 669,
        alt: 'Team skill matrix on demo data: eight people rated against a target level, with gaps highlighted',
      },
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
  // oldest first: the line down the page runs into it from the top
  timeline: [
    { when: '2020 to 2024', what: 'B.E. Computer Engineering', note: 'Bharati Vidyapeeth College of Engineering for Women, Pune' },
    {
      when: 'Feb to Aug 2023',
      what: 'Software engineer intern, Garg Group',
      note: 'Built pages for a warehousing business that show where each item is stored.',
    },
    { when: 'Feb 2024', what: 'AWS Certified Cloud Practitioner' },
    { when: '2024', what: 'ECG papers published', note: 'INDIACom 2024 (IEEE) and the International Journal of Information Technology (Springer)' },
    { when: 'Feb to Jun 2024', what: 'Intern, Industry Process Consultant, Dassault Systèmes' },
    { when: 'Jun 2024 to now', what: 'Technical Consultant, Dassault Systèmes' },
    {
      when: '2025',
      what: 'Dassault Systèmes certifications',
      note: 'Infrastructure Consultant; 3DEXPERIENCE Architecture Fundamentals, Level 1; 3DEXPERIENCE Installation Fundamentals, Level 1',
    },
  ],
}

export const contact = {
  title: 'Say hello.',
  body: 'I am open to full-stack and platform engineering roles. Email is the fastest way to reach me.',
}
