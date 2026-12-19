// Single source of truth for every word on the site.
// Content is taken from Pratham_Gangola_CV_2026.pdf - edit here, not in components.

export const YEAR = new Date().getFullYear()

export const profile = {
  name: 'Pratham Singh Gangola',
  shortName: 'Pratham Gangola',
  initials: 'PG',
  role: 'Software Engineer',
  location: 'Noida, India',
  timezone: 'Asia/Kolkata',
  email: 'prathamgangola121@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pratham-gangola-3ba16a219',
  available: true,
  resume: { file: 'Pratham_Gangola_Resume.pdf', label: 'Download CV' }, // lives in public/
  headline: ['Engineering', 'enterprise systems', 'that quietly', 'just work.'],
  about: [
    'I work where business rules meet code - the scoring logic that decides a loan, the license check that decides who gets in, the dashboard permission that decides what someone sees.',
    'My comfort zone is full-stack delivery: Java, JavaScript and SQL on the ground, Python, MongoDB and Google ADK on the current platform. I own features end-to-end, from requirement analysis through UAT, SIT and production - and I write the documentation so the next person doesn’t have to guess.',
  ],
}

export const stack = ['Java', 'JavaScript', 'SQL', 'MongoDB', 'React', 'Go', 'Azure']

export const experience = [
  {
    company: 'HCLTech',
    role: 'Specialist',
    period: 'Oct 2025 - Present',
    location: 'Noida, Uttar Pradesh',
    summary:
      'Building core platform capabilities for an enterprise cybersecurity management product.',
  },
  {
    company: 'Newgen Software',
    role: 'Application Engineer',
    period: 'Jan 2023 - Sep 2025',
    location: 'Noida, Uttar Pradesh',
    summary:
      'Full-stack delivery on Newgen’s low-code platform for banking and lending clients.',
    note: 'Pinnacle Performance Award - for dedication and effective issue management.',
  },
]

export const projects = [
  {
    id: '01',
    prototype: 'cybersecurity-platform', // folder under src/projects/
    tab: 'licenses', // which tab the shared prototype opens on
    title: 'Enterprise License Management',
    org: 'HCLTech',
    period: 'Oct 2025 - Present',
    tags: ['Licensing', 'Python', 'MongoDB', 'On-prem'],
    lede: 'A contract-based license system that controls who can run an on-premise cybersecurity platform.',
    points: [
      'Redeem-license flow: the platform will not run or let anyone log in without a valid license.',
      'Licenses generated from the contract (duration and number of users), bound to one client’s installation ID.',
      'Tamper-resistant: a signed payload, so editing or renaming a license makes it fail.',
      'Validation logic enforcing expiry, active status and maximum users per licensed client.',
      'Redemption tracking: when each license was redeemed and how many users are in use.',
    ],
    caseStudy: {
      role: 'Sole developer of the license system, end to end.',
      team: 'Solo: I built the license system on my own.',
      stack: ['Python', 'MongoDB'],
      problem:
        'The platform is deployed on-premise in client environments, and nothing controlled how it was used. There was no licensing at all, so there was no way to tie usage to what a client had actually contracted for.',
      ownership: [
        'Designed and built the redeem-license flow: the platform must have a valid license redeemed before anyone can run it or log in.',
        'Licenses are generated from the contract: the agreed duration (in years) and the agreed number of users.',
        'Bound each license to the installation ID of one client deployment, so it works only for that client’s installation.',
        'Made licenses tamper-resistant: editing a license file, or renaming it, makes it stop working.',
        'Signed the license payload (client, expiry and user limit), so changing any of it fails signature verification.',
        'Validated expiry and user count on the server side, not on the client.',
        'Kept license data hashed or encrypted in storage rather than in plain form.',
        'Made an expired license report itself as expired, so the state is clear to the user.',
        'Built a collection that tracks every redemption: when it was redeemed (date and time) and how many of the licensed users are in use.',
      ],
      outcome: 'Shipped. On-prem client deployments now run under a contract-based license instead of with no usage control.',
      decisions: [
        'Signed the payload so the license carries its own proof: any edit breaks the signature, with no need to trust the file.',
        'Enforced limits on the server, because anything checked only on the client can be bypassed.',
      ],
      approach: [
        {
          title: 'Start from the contract',
          text: 'A license is the contract in a form the software can check, so it carries the two things a contract fixes: how long it lasts and how many users it covers.',
        },
        {
          title: 'Tie it to the installation',
          text: 'Each on-prem deployment has its own installation ID. The license is generated from that ID, so a license issued for one client can’t be reused on another install.',
        },
        {
          title: 'Gate access at redemption',
          text: 'The platform won’t run or let anyone log in until a valid license is redeemed, so licensing is enforced at the front door, not left to trust.',
        },
        {
          title: 'Make usage visible',
          text: 'Redemptions are recorded with their date and time and the users in use against the licensed total, so entitlement and actual usage can be checked.',
        },
        {
          title: 'Renew against the installation ID',
          text: 'To renew, the client gives us their installation ID and we generate a new license against it, so renewal stays bound to the same installation.',
        },
      ],
    },
  },
  {
    id: '02',
    slug: 'dashboard-builder-agent', // URL slug; defaults to `prototype` when omitted
    prototype: 'cybersecurity-platform', // shares the platform prototype
    tab: 'builder',
    title: 'Dashboard Builder Agent',
    org: 'HCLTech',
    period: 'Oct 2025 - Present',
    tags: ['Google ADK', 'LLM Agent', 'Dashboards', 'RBAC'],
    lede: 'An agent that turns a plain-language request into a dashboard, built from the platform’s existing widgets.',
    points: [
      'Built with Google ADK: users describe what they need in natural language and choose the LLM from a dropdown.',
      'Uses LLM knowledge and live platform data to suggest which of the platform’s existing widgets fit the request.',
      'Creates a new dashboard persona and adds the chosen widgets, or adds them to an existing dashboard.',
      'Shows a preview of how the widgets will look before anything goes live, with one click to push it on or delete it.',
      'Agent-created dashboards are user-based: visible only to their owner until made role-based.',
      'Guard-rails by design: the agent cannot edit or delete role-based dashboards, and can delete only the user’s own.',
    ],
    caseStudy: {
      role: 'Sole developer of the dashboard builder agent, end to end.',
      team: 'Solo: I built the agent on my own.',
      stack: ['Google ADK'],
      problem:
        'To build a dashboard, users had to search for widgets by hand to see whether one existed, then create a dashboard or add the widget to an existing one manually. And there was no way to have a persona just for yourself: dashboards were only shared through roles, so anything personal was visible more widely than intended.',
      ownership: [
        'Built the agent with Google ADK so users can ask for dashboards in natural language.',
        'Made it suggest widgets by combining LLM knowledge with the platform’s own data, so it only offers widgets that already exist in the system.',
        'Let the user pick from the suggestions; the agent then either creates a new dashboard and adds the widgets, or adds them to one of the user’s own existing dashboards.',
        'Added a model dropdown, so users choose which of the available LLMs answers their query.',
        'Gave the agent a small set of tools: list widgets, list dashboards, create a dashboard, add widgets to an existing one, and delete a dashboard.',
        'Built a preview step: before a dashboard goes live, the user sees how the widgets will look, then deletes it or pushes it through with one click.',
        'Kept everything the agent creates user-based: only the owner sees it until it is deliberately made role-based, after which the role sees its changes.',
        'Limited what the agent may touch: it cannot edit or delete role-based dashboards, and it can delete only dashboards the current user created. It can only see that user’s own dashboards, so it has no way to reach anyone else’s.',
      ],
      approach: [
        { title: 'Understand the request', text: 'The user states what they need in plain language, and the agent works out which kind of dashboard and widgets that implies.' },
        { title: 'Suggest from what exists', text: 'Ask for “firewall widgets” and the agent uses its knowledge of what is related to firewalls, then lists only the matching widgets that are present in the platform today, rather than inventing new ones.' },
        { title: 'Let the user choose', text: 'The user selects the widgets and decides whether they go on a new dashboard or an existing one.' },
        { title: 'Preview before it goes live', text: 'Instead of making the persona live straight away, the agent shows how the widgets will look on the dashboard. The user then deletes it or pushes it forward.' },
        { title: 'Act within the user’s scope', text: 'The agent creates the dashboard or adds the widgets. What it makes is user-based, so it stays private to that user.' },
      ],
      outcome: 'Shipped and used by our internal team of around 30–40 people: building a dashboard now takes a plain-language request instead of a manual search and setup.',
      decisions: [
        'A preview comes before anything goes live, so the user sees the result and approves it instead of discovering it afterwards.',
        'Agent output is user-based by default, so an AI-generated dashboard never reaches other people without a deliberate promotion to role-based.',
        'The agent is read-only on role-based dashboards: shared views are controlled by people, not by the agent.',
        'Deletion is limited to the current user’s own dashboards, and the agent can’t even see other users’ dashboards, so a bad prompt can’t remove anyone else’s work.',
      ],
    },
  },
  {
    id: '03',
    slug: 'rbac-dashboard-improvements',
    prototype: 'cybersecurity-platform', // shares the platform prototype
    tab: 'access',
    title: 'Dashboard Access & RBAC Improvements',
    org: 'HCLTech',
    period: 'Oct 2025 - Present',
    tags: ['RBAC', 'MongoDB', 'Indexing', 'Dashboards'],
    lede: 'Client-aware filtering, safer dashboard visibility rules and faster loading on the platform’s access-control screens.',
    points: [
      'Role-based access control now filters dynamically by client: client, then datasets, then devices, then widgets and dashboards.',
      'Once a dashboard is role-based it cannot be switched back to user-based.',
      'User-based and agent-based dashboards stay out of other users’ sidebar and manage-rights lists.',
      'Closed a functionality gap: widgets and personas are auto-selected under settings because they are already mapped to their dataset.',
      'Indexed the filter fields and streamed large data, cutting load time from around 10 seconds to 2–4 seconds.',
    ],
    caseStudy: {
      role: 'Developer of these improvements to the platform’s dashboards and RBAC.',
      team: 'Mostly solo. The indexing work was done with a teammate, with the idea coming from me.',
      stack: ['MongoDB'],
      problem:
        'The access-control screens listed everything in the database: every dataset, client, dashboard and widget, whether or not it applied to the client being configured. A widget or persona a user had just created also had to be ticked again in settings even though it was already mapped to its dataset, and large datasets made the UI slow to load.',
      ownership: [
        'Made RBAC filter dynamically by client, with both a backend query change and a UI change: for a client only its applicable datasets show, only the devices those datasets apply to, and only the widgets and dashboards that follow from them.',
        'Restricted dashboard settings so a dashboard set to role-based can never be changed back to user-based.',
        'Kept user-based and agent-based dashboards out of other users’ view, including the sidebar and the manage-rights list.',
        'Fixed the functionality gap where a newly created widget or persona had to be ticked again in settings: it is auto-selected because it is already mapped to its dataset.',
        'Proposed indexing the fields used to filter large data, and implemented it with a teammate together with streaming the data, cutting load time from around 10 seconds to 2–4 seconds.',
      ],
      approach: [
        { title: 'Map the dependencies', text: 'A deployment has several clients, and datasets map the data from its source, either shared or created to a client’s requirements. Client, datasets, devices, widgets and dashboards depend on each other, and I used that mapping to decide what is applicable to a given client.' },
        { title: 'Filter by client', text: 'The access-control UI now shows only what applies to the selected client, so it is much clearer than listing everything that exists.' },
        { title: 'Lock the dashboard scope', text: 'Visibility rules were tightened: role-based is one-way, and user-based and agent-based dashboards stay private to their owner.' },
        { title: 'Remove the manual step', text: 'Because new widgets and personas are already mapped to a dataset, they are auto-selected instead of needing a second tick.' },
        { title: 'Speed up the data', text: 'Loading large data lagged, so I proposed indexing the fields it filters on. With a teammate we built it and streamed the data, cutting load time from around 10 seconds to 2–4 seconds.' },
      ],
      outcome: 'Shipped. The access-control screens are clearer, show only what applies to each client, and make the work faster, and large data loads in 2–4 seconds instead of around 10.',
      decisions: [
        'Filter by what applies to a client instead of listing everything: it is both clearer for users and less data to load.',
        'Make role-based a one-way setting, so a shared dashboard can’t quietly be turned private again.',
      ],
    },
  },
  {
    id: '04',
    slug: 'coe-credit-scoring',
    prototype: 'lending', // credit scoring + COE 2.0 tabs
    title: 'COE 2.0 & Credit Scoring',
    org: 'Newgen Software',
    period: 'Jul 2023 - Sep 2025',
    tags: ['Lending', 'Scoring', 'Java', 'JavaScript', 'SQL'],
    lede: 'Replacing a paper-based credit assessment with an automated scoring engine and straight-through loan processing for a bank.',
    points: [
      'Credit scoring from the bank’s own metrics: age, education and income, weighted by loan type, with salary a key factor.',
      'Risk prediction from past data and an existing customer’s banking history, plus the bureau score for an accurate, current result.',
      'COE 2.0: dynamic scoring that re-weights on the bureau score and reallocates when it is zero; new banking-history fields feed the enhanced model.',
      'STLA (Straight Through Loan Application): classification on credit score, loan amount, adverse checks and deviations. A qualifying score skips the next steps.',
      'Templates are auto-dispatched at initiation, submission and other key stages.',
      'Replaced a manual, in-branch calculation, speeding up a bank’s high-volume day-to-day work.',
    ],
    caseStudy: {
      role: 'Developer on the credit scoring module and its COE 2.0 enhancements.',
      team: 'Credit Scoring: part of a team of 5-6 developers, each owning their own functionality. COE 2.0: two of us working together.',
      duration: 'Jul 2023 - Sep 2025',
      stack: ['JavaScript', 'Java', 'SQL'],
      problem:
        'The bank had no system for this at all: credit assessment was entirely on paper and manual. A customer visited the branch and a member of staff worked out the score by hand from the bank’s metrics, which was slow in a domain with very high application volumes.',
      ownership: [
        'Built the scoring around the bank’s own metrics: age, education and income weighted by loan type, with salary a key deciding factor.',
        'Implemented the risk algorithms that analyse past data, including an existing customer’s banking history, and fetched the bureau score so results are accurate and current.',
        'Delivered COE 2.0: dynamic scoring that re-weights on the bureau score and reallocates the weight when it is zero, with new banking-history fields feeding the enhanced model.',
        'Delivered STLA: applications are classified on credit score, loan amount, adverse checks and deviations, and a qualifying score skips the next steps.',
        'Optimised templates that are auto-dispatched at initiation, submission and other key stages.',
        'Wrote the front end in JavaScript, and the back-end services in Java and SQL that read and process the data.',
      ],
      approach: [
        { title: 'Treat the bank’s rules as the spec', text: 'The scoring factors, weights and thresholds came from the bank. We were the layer that turned the requirements they shared into a working solution, so we built to their metrics instead of inventing our own.' },
        { title: 'Score from the factors and history', text: 'Factors such as age, education and income are weighted by loan type, and an existing customer’s banking history and the bureau score are brought in to predict risk.' },
        { title: 'Keep the score meaningful when data is missing', text: 'With COE 2.0, the weights re-balance on the bureau score, and when it is zero its weight is reallocated instead of dragging the result down.' },
        { title: 'Let good applications go straight through', text: 'STLA classifies on score, amount, adverse checks and deviations, so applications that meet the bank’s criteria skip the following steps.' },
        { title: 'Automate the paperwork', text: 'Templates are dispatched automatically at the key stages of an application.' },
      ],
      outcome:
        'Shipped to the bank. The paper-based, manual process was replaced, making scoring much faster and easing the day-to-day work of banking staff.',
    },
  },
  {
    id: '05',
    slug: 'copy-data',
    prototype: 'copy-data', // folder under src/projects/
    title: 'Copy Data',
    org: 'Newgen Software',
    period: 'Nov 2023 - Jan 2024',
    tags: ['Banking', 'JavaScript', 'SQL', 'Stored procedures'],
    lede: 'One click to bring a customer\u2019s earlier application into a new one, across bank units.',
    points: [
      'Copy button that auto-populates a new application from an earlier one, so staff no longer re-enter data or request it from another unit.',
      'Finds the right record from a combination of identifiers: loan number, name, age, unique ID and the earlier application number.',
      'A SQL stored procedure fetches the matching data from the source tables when the button is pressed.',
      'Documents attached to the earlier application are carried over too.',
      'If nothing matches, staff get a message that no related information was found for that customer and loan number.',
      'Shipped and in use in the banking sector.',
    ],
    caseStudy: {
      role: 'Sole developer of the Copy Data feature.',
      team: 'Solo: I built it on my own.',
      duration: 'Nov 2023 - Jan 2024',
      stack: ['JavaScript', 'SQL'],
      problem:
        'A bank\u2019s units each hold their own application for the same customer. When the collection branch needed an application for someone who already had a retail loan, it had to request the details from the other unit or type them in again, and then re-check that they were correct.',
      ownership: [
        'Built the Copy button: staff enter the identifying details and the new application fills itself from the earlier one.',
        'Wrote the front-end validation in JavaScript, so the identifying details are checked in the UI before anything is fetched.',
        'Triggered a SQL stored procedure on the button press, which reads the matching columns from the source tables.',
        'Carried over the documents attached to the earlier application, so they do not have to be collected again.',
        'Handled the no-match case: if nothing is found, a message tells staff that no related information was found for that customer with that loan number, and nothing is copied.',
      ],
      approach: [
        { title: 'Start from the manual step', text: 'Staff were asking another unit for a customer\u2019s details, or entering them by hand and double-checking them. The feature replaces that with one action.' },
        { title: 'Identify the right record', text: 'The earlier loan number, first and last name, age, unique ID and earlier application number are used together to find the matching application.' },
        { title: 'Validate before fetching', text: 'JavaScript checks the identifying details in the UI, so a malformed request never reaches the database.' },
        { title: 'Fetch in the database', text: 'Pressing Copy runs a stored procedure that reads the relevant columns from the respective tables and returns them to populate the form, along with the earlier application\u2019s documents.' },
      ],
      decisions: [
        'Use a combination of identifiers rather than a single key. The combination pins down one earlier application, so a lookup returns one record or none, never several.',
        'Do the fetch in a stored procedure, so the data access stays in the database and the UI only receives what it needs to fill the form.',
      ],
      outcome:
        'Shipped and in use in the banking sector. Staff no longer re-enter the data, wait on another unit for it, or re-check it by hand.',
    },
  },
]

/**
 * Not rendered. Projects taken off the site (Licensing Service, Onboarding Portal), kept with
 * their case-study drafts so they can be re-added by moving an entry back into `projects`.
 */
export const archivedProjects = [
  {
    id: '04',
    slug: 'licensing-service', // no `prototype`: this one is a real service, linked via `links`
    title: 'Licensing Service',
    org: 'Personal project',
    period: 'Dec 2026',
    tags: ['Python', 'FastAPI', 'React', 'Ed25519'],
    lede: 'An open, generic take on contract-based licensing for on-premise software, with an admin dashboard.',
    points: [
      'REST API that issues licenses bound to one installation ID, with a user limit and an expiry.',
      'Licenses are signed with Ed25519, so editing any field fails verification.',
      'Expiry, revocation and user limits are enforced on the server, and every redemption attempt is audited.',
      'React admin dashboard: issue, renew and revoke licenses, view usage and logs, and try a redemption.',
      '15 automated API tests; the README documents the threat model, including what it does not stop.',
    ],
    caseStudy: {
      role: 'Designed and built the service and its admin dashboard.',
      team: 'Solo personal project.',
      stack: ['Python', 'FastAPI', 'SQLite', 'React', 'Vite'],
      problem:
        'Software installed at a customer’s site is easy to copy or tamper with, and nothing ties its use to what was contracted. I wanted to rebuild that licensing idea in the open, so the design and the code can be read.',
      ownership: [
        'Designed the API: issue, renew, revoke and redeem, plus an audit log and a public key endpoint.',
        'Signed license payloads (tenant, installation, user limit, expiry) with Ed25519 so any edit invalidates them.',
        'Bound each license to an installation ID and checked it on every redemption.',
        'Kept the rules in a service layer free of HTTP, so they are tested directly with an injectable clock.',
        'Wrote 15 tests covering binding, tampering, expiry, user limits, revocation, renewal, audit and admin auth.',
        'Built the React admin dashboard, including a panel that plays the product so a visitor can try a redemption.',
        'Wrote a threat model that states which attacks are stopped and which are not.',
      ],
      approach: [
        { title: 'Start from the threats', text: 'I listed what a customer might try: editing a license, using it on another machine, rolling the clock back, keeping a revoked license. Each one maps to a check or an honest limitation.' },
        { title: 'Make the license prove itself', text: 'The payload is signed with a private key that stays in the service, so the product ships only the public key and can’t forge licenses.' },
        { title: 'Check state on the server', text: 'Revocation, expiry against the server clock and user counts are all checked server-side, because a signed file alone can’t be revoked.' },
        { title: 'Keep the rules testable', text: 'The rules live in a service with an injectable clock, so expiry tests move time forward instead of waiting.' },
        { title: 'Give operators a dashboard', text: 'The React dashboard shows usage against each limit and a log of every attempt, and lets an operator renew or revoke.' },
      ],
      decisions: [
        'Ed25519 key pair rather than a shared HMAC secret: anything that can verify with a shared secret can also forge.',
        'Server clock for expiry: this gives up fully offline operation in exchange for resisting clock changes.',
        'SQLite for zero-setup; the data layer is isolated so moving to Postgres is a contained change.',
        'A failed-signature attempt is logged without a license ID, because an unverified payload can’t be trusted to name one.',
      ],
    },
  },
  {
    id: '05',
    prototype: 'onboarding-portal', // folder under src/projects/
    title: 'Global Customer Onboarding Portal',
    org: 'Newgen Software',
    period: 'Feb 2024 - Sep 2024',
    tags: ['Portal', 'Java', 'JavaScript', 'SQL'],
    lede: 'A custom portal widget with a secure pipeline into the bank’s back office.',
    points: [
      'Designed and built a custom widget to the client’s exact portal requirements.',
      'Portal and back-office validation in JavaScript and Java.',
      'SQL pipeline capturing portal input and transferring it securely to back-office staff.',
    ],
  },
]

export const education = {
  school: 'DIT University',
  degree: 'Bachelor of Technology',
  place: 'Dehradun, Uttarakhand',
}

export const certifications = [
  { name: 'Microsoft Certified: Azure AI Fundamentals', issuer: 'Microsoft', issued: 'May 2026' },
  { name: 'Microsoft Certified: Azure Fundamentals', issuer: 'Microsoft', issued: 'Aug 2025' },
]
