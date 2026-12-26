import {
  type RoadmapCatalog,
  type RoadmapNode,
  type RoadmapResource,
  type RoadmapTrack,
  trackById,
  allTrackIds,
} from './types';

function resource(
  title: string,
  url: string,
  source: string,
  type: RoadmapResource['type'] = 'docs'
): RoadmapResource {
  return { title, url, source, type };
}

function node(
  id: string,
  title: string,
  description: string,
  resources: RoadmapResource[],
  opts: { estimatedMinutes?: number; prerequisites?: string[] } = {}
): RoadmapNode {
  return { id, title, description, resources, ...opts };
}

const frontend: RoadmapTrack = {
  id: 'frontend-developer',
  title: 'Frontend developer',
  role: 'Build interfaces that run in the browser',
  summary:
    'Learn to structure pages with HTML, style them with CSS, add interactivity with JavaScript, and ship a component-based portfolio site.',
  nodes: [
    node(
      'html-semantics',
      'HTML: page structure',
      'Start with semantic HTML so pages are meaningful to browsers, assistive technology, and search engines. Learn headings, sections, lists, links, images, and forms.',
      [
        resource(
          'HTML — MDN Web Docs',
          'https://developer.mozilla.org/en-US/docs/Web/HTML',
          'MDN Web Docs'
        ),
      ],
      { estimatedMinutes: 60 }
    ),
    node(
      'css-box-model',
      'CSS: layout and the box model',
      'Control how elements are sized and placed. Learn the box model, cascade, specificity, and modern layout with flexbox and grid.',
      [
        resource(
          'CSS — MDN Web Docs',
          'https://developer.mozilla.org/en-US/docs/Web/CSS',
          'MDN Web Docs'
        ),
      ],
      { estimatedMinutes: 90 }
    ),
    node(
      'responsive-design',
      'Responsive design',
      'Make pages work on phones, tablets, and desktops with media queries, fluid units, and flexible images.',
      [
        resource(
          'Responsive design — MDN Web Docs',
          'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries',
          'MDN Web Docs'
        ),
      ],
      { estimatedMinutes: 45 }
    ),
    node(
      'javascript-basics',
      'JavaScript fundamentals',
      'Add behavior to the page. Learn variables, functions, conditionals, loops, and the Document Object Model (DOM).',
      [
        resource(
          'JavaScript — MDN Web Docs',
          'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
          'MDN Web Docs'
        ),
      ],
      { estimatedMinutes: 90 }
    ),
    node(
      'javascript-async',
      'JavaScript in the browser',
      'Respond to user input, fetch data without reloading, and handle asynchronous work with promises and async/await.',
      [
        resource(
          'Using Fetch — MDN Web Docs',
          'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch',
          'MDN Web Docs'
        ),
      ],
      { estimatedMinutes: 60, prerequisites: ['javascript-basics'] }
    ),
    node(
      'git-basics',
      'Version control with Git',
      'Track changes and share code with commits, branches, and remotes.',
      [resource('Git documentation', 'https://git-scm.com/doc', 'Git SCM')],
      { estimatedMinutes: 45 }
    ),
    node(
      'react-basics',
      'A component framework (React)',
      'Build UIs from reusable components using props, state, and events.',
      [resource('React documentation', 'https://react.dev/learn', 'React')],
      { estimatedMinutes: 90, prerequisites: ['javascript-async'] }
    ),
  ],
  project: {
    title: 'Milestone: personal portfolio',
    description:
      'Build a responsive portfolio site with a project gallery and a contact form. Publish it and link the source code.',
    resources: [
      resource(
        'Publish your site — MDN',
        'https://developer.mozilla.org/en-US/docs/Learn/HTML/Howto/Publish_a_website',
        'MDN Web Docs'
      ),
    ],
    estimatedMinutes: 180,
  },
};

const backend: RoadmapTrack = {
  id: 'backend-developer',
  title: 'Backend developer',
  role: 'Build servers and APIs that power applications',
  summary:
    'Learn HTTP, Python, databases, and API design. Finish by shipping a small JSON API backed by PostgreSQL.',
  nodes: [
    node(
      'http-basics',
      'HTTP and the web',
      'Understand how clients and servers talk: methods, status codes, headers, request and response bodies.',
      [
        resource(
          'HTTP — MDN Web Docs',
          'https://developer.mozilla.org/en-US/docs/Web/HTTP',
          'MDN Web Docs'
        ),
      ],
      { estimatedMinutes: 45 }
    ),
    node(
      'python-basics',
      'Python fundamentals',
      'Learn Python syntax, data structures, functions, and modules.',
      [
        resource(
          'Python tutorial',
          'https://docs.python.org/3/tutorial/',
          'Python Software Foundation'
        ),
      ],
      { estimatedMinutes: 90 }
    ),
    node(
      'python-web',
      'Serving HTTP in Python',
      'Handle requests and return responses with a minimal Python web framework or standard library server.',
      [
        resource(
          'Python tutorial',
          'https://docs.python.org/3/tutorial/',
          'Python Software Foundation'
        ),
      ],
      { estimatedMinutes: 60, prerequisites: ['python-basics'] }
    ),
    node(
      'sql-basics',
      'Databases and SQL',
      'Store and query data. Learn tables, rows, INSERT, SELECT, WHERE, and JOINs in PostgreSQL.',
      [resource('PostgreSQL documentation', 'https://www.postgresql.org/docs/', 'PostgreSQL')],
      { estimatedMinutes: 60 }
    ),
    node(
      'api-design',
      'API design',
      'Design resource-oriented URLs, return JSON, choose HTTP status codes, and version an API.',
      [],
      { estimatedMinutes: 45, prerequisites: ['http-basics', 'sql-basics'] }
    ),
    node(
      'auth-basics',
      'Authentication basics',
      'Verify who is calling the API with sessions or tokens, and store passwords safely.',
      [],
      { estimatedMinutes: 45, prerequisites: ['api-design'] }
    ),
  ],
  project: {
    title: 'Milestone: a JSON API',
    description:
      'Build a small API that creates, reads, updates, and deletes items stored in PostgreSQL. Document each endpoint.',
    resources: [
      resource('PostgreSQL documentation', 'https://www.postgresql.org/docs/', 'PostgreSQL'),
    ],
    estimatedMinutes: 180,
  },
};

const dataAnalyst: RoadmapTrack = {
  id: 'data-analyst',
  title: 'Data analyst',
  role: 'Turn data into answers',
  summary:
    'Learn spreadsheets, SQL, Python for analysis, and visualization. Finish by exploring a public dataset and presenting a summary.',
  nodes: [
    node(
      'spreadsheets',
      'Spreadsheets and data fundamentals',
      'Sort, filter, summarize with pivots, and write formulas. Understand rows, columns, and data types.',
      [],
      { estimatedMinutes: 45 }
    ),
    node(
      'sql-analyst',
      'SQL for analysts',
      'Extract answers from tables with SELECT, WHERE, GROUP BY, and joins.',
      [resource('PostgreSQL documentation', 'https://www.postgresql.org/docs/', 'PostgreSQL')],
      { estimatedMinutes: 60 }
    ),
    node(
      'python-data',
      'Python for data analysis',
      'Read CSV files, clean columns, and compute summaries with pandas.',
      [resource('pandas documentation', 'https://pandas.pydata.org/docs/', 'pandas')],
      { estimatedMinutes: 60 }
    ),
    node(
      'stats-basics',
      'Statistics basics',
      'Distributions, averages, and correlation so you can describe data without overstating it.',
      [],
      { estimatedMinutes: 45 }
    ),
    node(
      'visualization',
      'Data visualization',
      'Pick the right chart for the question and make it readable.',
      [],
      { estimatedMinutes: 45 }
    ),
  ],
  project: {
    title: 'Milestone: a data story',
    description:
      'Choose a public dataset, clean it, explore it with SQL or pandas, and present findings in a chart-backed summary.',
    resources: [resource('pandas documentation', 'https://pandas.pydata.org/docs/', 'pandas')],
    estimatedMinutes: 180,
  },
};

export const catalog: RoadmapCatalog = { tracks: [frontend, backend, dataAnalyst] };

export { trackById, allTrackIds };
