import type { Resume } from '@/types/resume'
import type { Job } from '@/types/job'
import type { MatchResult, Recommendation } from '@/types/match'

export const mockResume: Resume = {
  id: 'res_2091',
  fileName: 'anika_verma_resume.pdf',
  fileType: 'pdf',
  fileSizeBytes: 184_320,
  uploadedAt: '2026-08-12T09:41:00Z',
  parseStatus: 'parsed',
  contact: {
    name: 'Anika Verma',
    email: 'anika.verma@proton.me',
    phone: '+91 98765 43210',
    location: 'Bengaluru, KA',
    linkedin: 'linkedin.com/in/anikaverma',
    github: 'github.com/anikaverma',
  },
  summary:
    'Data-focused software engineer with three years building analytics pipelines and internal tooling. Comfortable moving between SQL, Python, and product stakeholders; most recent work centers on turning raw event data into decisions teams actually act on.',
  skills: [
    { category: 'Languages', skills: ['Python', 'SQL', 'TypeScript', 'Bash'] },
    { category: 'Data & Analytics', skills: ['Pandas', 'dbt', 'Airflow', 'Looker'] },
    { category: 'Infrastructure', skills: ['AWS Redshift', 'Docker', 'Git', 'PostgreSQL'] },
    { category: 'Collaboration', skills: ['Jira', 'Confluence', 'Figma (reviewer)'] },
  ],
  projects: [
    {
      id: 'proj_1',
      title: 'Churn Signal Pipeline',
      description:
        'Built a nightly ETL pipeline that scores accounts on churn risk using product usage events, surfaced through a Looker dashboard used weekly by the CS team.',
      technologies: ['Python', 'Airflow', 'dbt', 'Redshift'],
      dateRange: '2025',
    },
    {
      id: 'proj_2',
      title: 'Internal Metrics CLI',
      description:
        'Shipped a command-line tool that lets engineers pull deploy and incident metrics without leaving the terminal, cutting a recurring manual reporting task.',
      technologies: ['Python', 'Click', 'PostgreSQL'],
      dateRange: '2024',
    },
  ],
  experience: [
    {
      id: 'exp_1',
      role: 'Software Engineer, Data',
      organization: 'Meridian Labs',
      location: 'Bengaluru, KA',
      startDate: '2023-06',
      endDate: 'Present',
      highlights: [
        'Own the ingestion layer for product analytics, processing roughly 40M events per day.',
        'Reduced dashboard load time by 65% by restructuring warehouse tables and query patterns.',
        'Partnered with the CS team to define the churn-risk scoring model now used in quarterly reviews.',
      ],
    },
    {
      id: 'exp_2',
      role: 'Software Engineering Intern',
      organization: 'Fenwick Systems',
      location: 'Pune, MH',
      startDate: '2022-05',
      endDate: '2022-08',
      highlights: [
        'Built internal QA tooling that flagged malformed records before they reached production tables.',
      ],
    },
  ],
  education: [
    {
      id: 'edu_1',
      institution: 'VIT Vellore',
      degree: 'B.Tech',
      fieldOfStudy: 'Computer Science',
      startDate: '2019',
      endDate: '2023',
      gpa: '8.4',
    },
  ],
  certifications: [
    { id: 'cert_1', name: 'AWS Certified Data Analytics – Specialty', issuer: 'Amazon Web Services', date: '2024' },
  ],
  achievements: [
    { id: 'ach_1', title: 'Spot award for the churn-signal pipeline launch', description: 'Recognized company-wide for measurable CS team adoption.' },
  ],
  leadership: [
    { id: 'lead_1', role: 'Mentor', organization: 'Meridian Labs Grad Mentorship Program', description: 'Mentors two early-career engineers on data tooling.' },
  ],
}

export const mockJob: Job = {
  id: 'job_5521',
  title: 'Data Analyst',
  company: 'Cognizant',
  description:
    'We are looking for a Data Analyst to join our enterprise analytics team. You will build dashboards in Tableau and Power BI, write advanced SQL and Excel VBA macros to automate recurring reports, and partner with business stakeholders to translate raw data into recommendations. 2+ years of experience with BI tooling required. Experience with Python for data cleaning is a plus.',
  createdAt: '2026-08-12T09:52:00Z',
  extractedKeywords: ['Tableau', 'Power BI', 'Excel VBA', 'SQL', 'dashboards', 'stakeholders', 'Python'],
  requiredSkills: ['SQL', 'Tableau', 'Power BI', 'Excel VBA'],
  preferredSkills: ['Python'],
}

export const mockMatchResult: MatchResult = {
  id: 'match_7743',
  resumeId: 'res_2091',
  jobId: 'job_5521',
  status: 'complete',
  overallScore: 61,
  createdAt: '2026-08-12T09:53:10Z',
  components: [
    {
      key: 'skills',
      label: 'Skills',
      score: 48,
      weight: 0.35,
      explanation: 'Resume covers SQL and Python strongly, but lists no evidence of Tableau, Power BI, or Excel VBA — three of the four required tools.',
      evidence: ['Skills section lists: Python, SQL, TypeScript, Bash, Pandas, dbt, Airflow, Looker.', 'Job requires: SQL, Tableau, Power BI, Excel VBA.'],
    },
    {
      key: 'experience',
      label: 'Experience',
      score: 78,
      weight: 0.25,
      explanation: 'Three years in a closely related data engineering/analytics role, meeting the stated 2+ years requirement.',
      evidence: ['"Software Engineer, Data" at Meridian Labs, 2023–Present (3.2 years).', 'Job requires 2+ years of experience with BI tooling.'],
    },
    {
      key: 'projects',
      label: 'Projects',
      score: 71,
      weight: 0.15,
      explanation: 'Churn Signal Pipeline project demonstrates dashboarding and stakeholder-facing analytics, though built in Looker rather than Tableau or Power BI.',
      evidence: ['Churn Signal Pipeline: "surfaced through a Looker dashboard used weekly by the CS team."'],
    },
    {
      key: 'education',
      label: 'Education',
      score: 82,
      weight: 0.1,
      explanation: 'B.Tech in Computer Science satisfies typical degree expectations for this role; no specific degree was named in the posting.',
      evidence: ['B.Tech, Computer Science, VIT Vellore, 2019–2023.'],
    },
    {
      key: 'keywords',
      label: 'Keywords',
      score: 44,
      weight: 0.15,
      explanation: '3 of 7 extracted keywords appear in the resume; the three highest-weight tool keywords are absent.',
      evidence: ['Matched: SQL, dashboards, stakeholders.', 'Missing: Tableau, Power BI, Excel VBA, Python (Python appears in skills but not tied to the job\'s "data cleaning" phrase).'],
    },
  ],
  matchedSkills: ['SQL', 'Python', 'Dashboards', 'Stakeholder communication'],
  missingSkills: ['Tableau', 'Power BI', 'Excel VBA'],
  strengths: [
    {
      id: 'str_1',
      statement: 'Directly relevant experience turning raw data into stakeholder-facing decisions.',
      evidence: 'Churn Signal Pipeline description explicitly ties data work to weekly CS team usage.',
    },
    {
      id: 'str_2',
      statement: 'Strong SQL and warehouse fundamentals exceed typical Data Analyst expectations.',
      evidence: 'Reduced dashboard load time by 65% by restructuring warehouse tables and query patterns.',
    },
  ],
  weaknesses: [
    {
      id: 'weak_1',
      statement: 'No evidence of Tableau or Power BI, the two BI tools named first in the posting.',
      evidence: 'Skills section and all project descriptions reference Looker, not Tableau or Power BI.',
    },
    {
      id: 'weak_2',
      statement: 'No Excel VBA experience listed anywhere in the resume.',
      evidence: 'Job description requires "Excel VBA macros to automate recurring reports"; term does not appear in resume.',
    },
  ],
  comparison: [
    { skill: 'SQL', required: true, matched: true, resumeEvidence: 'Listed under Languages; used across both listed projects.', jobEvidence: '"write advanced SQL"' },
    { skill: 'Tableau', required: true, matched: false, jobEvidence: '"build dashboards in Tableau and Power BI"' },
    { skill: 'Power BI', required: true, matched: false, jobEvidence: '"build dashboards in Tableau and Power BI"' },
    { skill: 'Excel VBA', required: true, matched: false, jobEvidence: '"Excel VBA macros to automate recurring reports"' },
    { skill: 'Python', required: false, matched: true, resumeEvidence: 'Listed under Languages; primary language in both projects.', jobEvidence: '"Python for data cleaning is a plus"' },
  ],
}

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec_1',
    priority: 'high',
    recommendation: 'Build one dashboard project in Tableau or Power BI and add it to the resume.',
    reason: 'Both tools are named first in the job description and neither appears anywhere in the resume or projects.',
    evidence: 'Job: "build dashboards in Tableau and Power BI." Resume: dashboarding experience is Looker-only.',
    skillsToLearn: ['Tableau', 'Power BI'],
    keywordsToAdd: ['Tableau', 'Power BI'],
  },
  {
    id: 'rec_2',
    priority: 'high',
    recommendation: 'Add an Excel VBA example, even a small one, to an existing project bullet.',
    reason: 'Excel VBA is a named requirement with zero matching evidence in the resume.',
    evidence: 'Job: "write advanced SQL and Excel VBA macros to automate recurring reports."',
    skillsToLearn: ['Excel VBA'],
    keywordsToAdd: ['Excel VBA', 'macros'],
  },
  {
    id: 'rec_3',
    priority: 'medium',
    recommendation: 'Reframe the Churn Signal Pipeline bullet to lead with stakeholder impact, not pipeline mechanics.',
    reason: 'The posting emphasizes "partner with business stakeholders" ahead of tooling; current bullet leads with Airflow/dbt internals.',
    evidence: 'Resume bullet opens with "Built a nightly ETL pipeline" rather than the CS team outcome.',
  },
  {
    id: 'rec_4',
    priority: 'medium',
    recommendation: 'Name Python explicitly next to a data-cleaning outcome.',
    reason: 'Python is listed as a plus tied specifically to "data cleaning," a phrase not echoed anywhere in the resume.',
    evidence: 'Job: "Experience with Python for data cleaning is a plus."',
    keywordsToAdd: ['data cleaning'],
  },
  {
    id: 'rec_5',
    priority: 'low',
    recommendation: 'Add the AWS Data Analytics certification date closer to the top of the resume.',
    reason: 'Certification is directly relevant but currently easy to miss below projects and experience.',
    evidence: 'AWS Certified Data Analytics – Specialty, 2024, currently listed last.',
  },
]

export const exampleJobDescription = `We are looking for a Data Analyst to join our enterprise analytics team...`
