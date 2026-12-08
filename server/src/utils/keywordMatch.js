// Free, offline matcher used when the AI is not set up or fails.
// It looks for known skills in the job description and checks which appear in the resume.

const SKILLS = [
  // Languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'golang', 'rust', 'ruby', 'php', 'kotlin', 'swift', 'scala', 'sql', 'html', 'css', 'sass', 'bash',
  // Frontend
  'react', 'react native', 'next.js', 'vue', 'angular', 'svelte', 'redux', 'tailwind', 'bootstrap', 'material ui', 'webpack', 'vite', 'jquery', 'responsive design',
  // Backend
  'node.js', 'express', 'nestjs', 'django', 'flask', 'fastapi', 'spring', 'spring boot', 'laravel', 'rails', '.net', 'graphql', 'rest api', 'microservices', 'websockets', 'socket.io',
  // Databases
  'mongodb', 'mongoose', 'mysql', 'postgresql', 'sqlite', 'redis', 'firebase', 'dynamodb', 'elasticsearch', 'prisma', 'sequelize', 'oracle',
  // Cloud & DevOps
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'github actions', 'jenkins', 'terraform', 'linux', 'nginx', 'vercel', 'netlify', 'heroku', 'serverless',
  // Testing & tools
  'jest', 'mocha', 'cypress', 'playwright', 'selenium', 'unit testing', 'git', 'github', 'jira', 'postman', 'figma',
  // Concepts
  'data structures', 'algorithms', 'system design', 'oop', 'agile', 'scrum', 'jwt', 'oauth', 'authentication', 'machine learning', 'deep learning',
  'nlp', 'pandas', 'numpy', 'tensorflow', 'pytorch', 'data analysis', 'power bi', 'tableau', 'excel', 'communication', 'teamwork', 'problem solving',
];

const ALIASES = {
  'node.js': ['nodejs', 'node js', 'node'],
  'next.js': ['nextjs', 'next js'],
  'express': ['express.js', 'expressjs'],
  'react': ['react.js', 'reactjs'],
  'vue': ['vue.js', 'vuejs'],
  'mongodb': ['mongo db', 'mongo'],
  'postgresql': ['postgres'],
  'rest api': ['rest apis', 'restful', 'rest'],
  'ci/cd': ['cicd', 'ci cd', 'continuous integration'],
  'javascript': ['js', 'es6'],
  'typescript': ['ts'],
  'golang': ['go lang'],
  'oop': ['object oriented', 'object-oriented'],
  'machine learning': ['ml'],
  'gcp': ['google cloud'],
  'aws': ['amazon web services'],
  'tailwind': ['tailwindcss', 'tailwind css'],
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Match whole words only, so "go" doesn't match "google" and "java" doesn't match "javascript".
function contains(text, term) {
  return new RegExp(`(^|[^a-z0-9+#.])${escape(term)}(?=$|[^a-z0-9+#])`, 'i').test(text);
}

function hasSkill(text, skill) {
  return [skill, ...(ALIASES[skill] || [])].some((t) => contains(text, t));
}

const DISPLAY = {
  javascript: 'JavaScript', typescript: 'TypeScript', 'node.js': 'Node.js', 'next.js': 'Next.js', 'react native': 'React Native',
  mongodb: 'MongoDB', postgresql: 'PostgreSQL', mysql: 'MySQL', sqlite: 'SQLite', dynamodb: 'DynamoDB', graphql: 'GraphQL',
  nestjs: 'NestJS', fastapi: 'FastAPI', 'rest api': 'REST APIs', 'socket.io': 'Socket.IO', websockets: 'WebSockets',
  github: 'GitHub', 'github actions': 'GitHub Actions', 'ci/cd': 'CI/CD', 'c++': 'C++', 'c#': 'C#', '.net': '.NET', php: 'PHP',
  'power bi': 'Power BI', numpy: 'NumPy', pytorch: 'PyTorch', tensorflow: 'TensorFlow', jquery: 'jQuery', 'material ui': 'Material UI',
};
const UPPER = new Set(['aws', 'gcp', 'sql', 'html', 'css', 'jwt', 'oop', 'nlp']);
const pretty = (s) => DISPLAY[s] || (UPPER.has(s) ? s.toUpperCase() : s.replace(/\b[a-z]/g, (c) => c.toUpperCase()));

// The known skills found in a piece of text (used to list the skills on a resume).
export const findSkills = (text) => SKILLS.filter((s) => hasSkill(text, s)).map(pretty);

export function keywordMatch(resumeText, jobDescription) {
  const required = SKILLS.filter((s) => hasSkill(jobDescription, s));
  if (required.length === 0) {
    return {
      score: 0,
      summary: 'No recognisable skills were found in the job description. Add more detail to the description, or set up AI matching for a better analysis.',
      matchedSkills: [],
      missingSkills: [],
      suggestions: ['Paste the full job description, including the requirements section.'],
      source: 'keyword',
    };
  }
  const matched = required.filter((s) => hasSkill(resumeText, s));
  const matchedSkills = matched.map(pretty);
  const missingSkills = required.filter((s) => !matched.includes(s)).map(pretty);
  const score = Math.round((matchedSkills.length / required.length) * 100);

  const suggestions = [];
  if (missingSkills.length) {
    suggestions.push(`If you have experience with ${missingSkills.slice(0, 3).join(', ')}, add it to your resume.`);
    suggestions.push('Mirror the exact wording of the job description where it truthfully fits your experience.');
  }
  if (score >= 70) suggestions.push('Strong overlap: highlight a project that uses these skills at the top of your resume.');

  return {
    score,
    summary: `Your resume mentions ${matchedSkills.length} of the ${required.length} skills found in this job description.`,
    matchedSkills,
    missingSkills,
    suggestions,
    source: 'keyword',
  };
}
