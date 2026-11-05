/**
 * ABOUT ME profile data — resume-backed Korean content.
 * Skill `level` is 0–100 (self-assessed portfolio proficiency).
 */

import profileImage from '../assets/images/aboutme/sinbi.jpg'
import certificateCheongyeon from '../assets/images/aboutme/testimonial-cheongyeon.png'
import certificatePoppi from '../assets/images/aboutme/testimonial-poppi.png'
import toolClu from '../assets/images/tools/tool-clu.webp'
import toolCur from '../assets/images/tools/tool-cur.webp'
import toolFig from '../assets/images/tools/tool-fig.webp'
import toolGit from '../assets/images/tools/tool-git.webp'
import toolGmi from '../assets/images/tools/tool-gmi.webp'
import toolGpt from '../assets/images/tools/tool-gpt.webp'
import toolPho from '../assets/images/tools/tool-pho.webp'
import { dockActions } from './dockActions'
import { projects, type Project } from './projects'

export type AboutSectionId =
  | 'profile'
  | 'skills'
  | 'experience'
  | 'education'
  | 'projects'
  | 'license'
  | 'awards'
  | 'growth'
  | 'contact'

export type AboutNavItem = {
  id: AboutSectionId
  label: string
}

export type AboutSkillMeter = {
  name: string
  icon?: string
  /** 0–100; null = hide percentage / progress fill */
  level: number | null
  description?: string
  monogram?: string
}

export type AboutSkillChip = {
  name: string
  icon?: string
  description?: string
  monogram?: string
}

export type AboutExperience = {
  id: string
  period: string
  title: string
  role?: string
  summary?: string
  competencies?: string[]
}

export type AboutProjectExperience = {
  id: string
  title: string
  role: string
  summary: string[]
  keywords: string[]
  image?: string
  /** Existing projects window id — never invent */
  projectId?: string
  /** Short badge for team awards — keep concise */
  awardBadge?: string
}

export type AboutEducation = {
  id: string
  period: string
  school: string
  detail?: string
  status?: string
  featured?: boolean
  tags?: string[]
  highlights?: string[]
}

export type AboutLicense = {
  id: string
  year: string
  name: string
  issuer?: string
}

export type AboutAward = {
  id: string
  name: string
  projectName: string
  projectType: string
  teamName: string
  org: string
  date: string
  summary: string
  isTeamAward: boolean
  projectId?: string
  /** Optional certificate asset — only set when a real file exists */
  certificateImage?: string
}

export type AboutGrowthTimelineStep = {
  title: string
  body: string
}

export type AboutLearningGrowth = {
  title: string
  /** PC ABOUT ME intro line */
  intro: string
  /** PC ABOUT ME 3-step timeline */
  timeline: AboutGrowthTimelineStep[]
  /** Legacy copy kept for touch ABOUT consumers */
  paragraphs: string[]
  steps: string[]
}

export type AboutContact = {
  id: string
  label: string
  value: string
  href?: string
}

const contactEmail = 'tlsql11282@gmail.com'
const kakaoQr = dockActions.contact.qr

/** Only projects that already exist in PROJECTS. Order is display order. */
const ABOUT_PROJECT_IDS = ['poppi', 'cheongyeon', 'sentinel', 'washfactory'] as const

const PROJECT_AWARD_BADGES: Partial<Record<(typeof ABOUT_PROJECT_IDS)[number], string>> = {
  poppi: '팀 프로젝트 최우수상',
  cheongyeon: '팀 프로젝트 최우수상',
}

function localizeRole(project: Project) {
  const source = project.role?.length ? project.role.join(' · ') : project.disciplines
  return source
    .replace(/UI\/UX Design/gi, 'UI/UX 디자인')
    .replace(/Front-end Development/gi, '프론트엔드 구현')
    .replace(/Publishing/gi, '퍼블리싱')
    .replace(/Interaction/gi, '인터랙션')
}

function buildProjectExperience(): AboutProjectExperience[] {
  return ABOUT_PROJECT_IDS.map((id) => projects.find((project) => project.id === id))
    .filter((project): project is Project => Boolean(project))
    .map((project) => {
      const summary = (project.description || project.subtitle || '')
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
      const keywords = (project.tools?.length ? project.tools : project.tags ?? []).slice(0, 4)
      const awardBadge =
        PROJECT_AWARD_BADGES[project.id as (typeof ABOUT_PROJECT_IDS)[number]] ?? undefined

      return {
        id: project.id,
        title: project.name,
        role: localizeRole(project),
        summary: summary.length > 0 ? summary : ['PROJECTS에 등록된 프로젝트입니다.'],
        keywords,
        image: project.image,
        projectId: project.id,
        awardBadge,
      }
    })
}

const designSkills = [
  {
    name: 'Figma',
    icon: toolFig,
    level: 85,
    description: 'UI/UX 디자인, 와이어프레임, 프로토타입',
  },
  {
    name: 'Photoshop',
    icon: toolPho,
    level: 80,
    description: '웹 그래픽 및 이미지 편집',
  },
] as AboutSkillMeter[]

const publishingSkills = [
  {
    name: 'HTML5',
    icon: '',
    level: 85,
    monogram: 'H5',
    description: '웹페이지 마크업',
  },
  {
    name: 'CSS3',
    icon: '',
    level: 85,
    monogram: 'C3',
    description: '레이아웃, 반응형, 스타일링',
  },
  {
    name: 'JavaScript',
    icon: '',
    level: 70,
    monogram: 'Js',
    description: '웹 인터랙션',
  },
  {
    name: 'jQuery',
    icon: '',
    level: 65,
    monogram: 'jq',
    description: 'DOM 조작 및 인터랙션',
  },
  {
    name: 'Bootstrap',
    icon: '',
    level: 70,
    monogram: 'Bs',
    description: '반응형 UI 구성',
  },
  {
    name: 'Tailwind CSS',
    icon: '',
    level: 65,
    monogram: 'Tw',
    description: '유틸리티 기반 스타일링',
  },
] as AboutSkillMeter[]

const frontendSkills = [
  {
    name: 'React',
    icon: '',
    level: 65,
    monogram: 'Re',
    description: '컴포넌트 기반 웹 구현',
  },
  {
    name: 'Vite',
    icon: '',
    level: 65,
    monogram: 'Vi',
    description: '개발 환경 구성',
  },
] as AboutSkillMeter[]

const workflowSkills = [
  {
    name: 'Git / GitHub',
    icon: toolGit,
    level: 65,
    description: '버전 관리 및 프로젝트 관리',
  },
  {
    name: 'Cursor',
    icon: toolCur,
    level: 90,
    description: 'AI 기반 개발 및 디버깅',
  },
  {
    name: 'ChatGPT',
    icon: toolGpt,
    level: 95,
    description: '아이디어 구체화 및 개발 문제 해결',
  },
  {
    name: 'Gemini',
    icon: toolGmi,
    level: 75,
    description: 'AI 활용 워크플로',
  },
  {
    name: 'Claude',
    icon: toolClu,
    level: 75,
    description: '코드 분석 및 개발 보조',
  },
] as AboutSkillMeter[]

export const aboutNavItems: AboutNavItem[] = [
  { id: 'profile', label: '자기소개' },
  { id: 'skills', label: '보유 기술' },
  { id: 'experience', label: '경력 사항' },
  { id: 'education', label: '학력 및 교육' },
  { id: 'projects', label: '프로젝트 경험' },
  { id: 'license', label: '자격증' },
  { id: 'awards', label: '수상 내역' },
  { id: 'growth', label: '성장 과정' },
  { id: 'contact', label: '연락처' },
]

export const aboutSectionTitles: Record<AboutSectionId, string> = {
  profile: '자기소개',
  skills: '보유 기술',
  experience: '경력 사항',
  education: '학력 및 교육',
  projects: '프로젝트 경험',
  license: '자격증',
  awards: '수상 내역',
  growth: '성장 과정',
  contact: '연락처',
}

export const aboutMeData = {
  profile: {
    nameKo: '최신비',
    nameEn: '',
    role: 'UI/UX 디자이너 · 웹 디자이너',
    headline: '사용자의 시선으로 고민하고, 결과물로 답합니다.',
    description:
      '사용자가 정보를 쉽게 이해하고 자연스럽게 이용할 수 있도록 화면의 구조와 흐름을 고민합니다. 보기 좋은 디자인에 그치지 않고, 실제 사용 환경에서 편리하게 작동하는 경험을 만드는 데 집중합니다.\n\n디자인부터 웹 구현까지 직접 경험하며 아이디어를 실제 화면으로 연결하는 역량을 길러왔습니다. 작은 간격과 문구 하나도 사용성에 영향을 줄 수 있다고 생각하며, 문제를 발견하면 직접 수정하고 개선해 완성도를 높이는 과정을 중요하게 여깁니다.',
    image: profileImage,
    email: contactEmail,
    location: '인천, 대한민국',
    github: '',
    keywords: [] as string[],
  },
  skills: {
    design: designSkills,
    publishing: publishingSkills,
    frontend: frontendSkills,
    workflow: workflowSkills,
    /** Combined — keeps older consumers working */
    development: [...publishingSkills, ...frontendSkills, ...workflowSkills],
  },
  experience: [
    {
      id: 'baumhaus',
      period: '2025.04 — 2025.10',
      title: '바움하우스',
      role: '매니저 · 매장 운영',
      summary: '신메뉴 개발, 음료 제조, 매장 운영, 고객 응대, 재고 및 위생 관리를 담당했습니다.',
      competencies: ['고객 경험 이해', '운영 관리', '책임감'],
    },
    {
      id: 'coupang-eats',
      period: '2021.11 — 2022.07',
      title: '쿠팡이츠 고객센터',
      role: 'CS 상담',
      summary: '인바운드 고객 상담과 문의 및 민원 응대 업무를 수행했습니다.',
      competencies: ['고객 요구 파악', '커뮤니케이션', '문제 해결'],
    },
    {
      id: 'hanil',
      period: '2020.09 — 2021.01',
      title: '한일종합건설',
      role: '사무직',
      summary: '방문 고객 응대, 매물 안내, 현장 동행, 계약 관련 서류 정리 및 행정업무를 지원했습니다.',
      competencies: ['정보 전달', '문서 관리', '꼼꼼함'],
    },
    {
      id: 'meetoo',
      period: '2017.01 — 2020.03',
      title: '미투커피',
      role: '바리스타 · 매장 운영',
      summary: '음료 제조, 고객 응대, 매장 운영, 재고 및 위생 관리 업무를 수행했습니다.',
      competencies: ['서비스 마인드', '협업', '지속적인 업무 수행'],
    },
  ] as AboutExperience[],
  projectExperience: buildProjectExperience(),
  education: [
    {
      id: 'ezen',
      period: '2026.02 — 2026.07',
      school: '이젠아카데미 DX 인천',
      detail: '[기업실무프로젝트] SEO 최적화 디지털 브랜딩 UI/UX 웹서비스 구현',
      featured: true,
      tags: [] as string[],
      highlights: [
        'Figma, Photoshop 기반 UI/UX 디자인',
        '카드뉴스 및 상세페이지 디자인',
        'HTML, CSS, JavaScript, jQuery',
        'Bootstrap, Tailwind CSS',
        'Cursor 기반 AI 활용 개발',
        'Git, GitHub',
        '반응형 웹사이트 및 랜딩페이지 제작',
        '웹사이트 등록 및 SEO 작업',
      ],
    },
    {
      id: 'baekseok',
      period: '2022.02 — 2022.06',
      school: '백석문화대학교',
      detail: '사회복지',
      status: '중퇴',
    },
  ] as AboutEducation[],
  learning: [] as { id: string; title: string; detail: string }[],
  licenses: [
    {
      id: 'driver',
      year: '2020.06',
      name: '2종 보통운전면허',
      issuer: '경찰청(운전면허시험관리단)',
    },
  ] as AboutLicense[],
  awards: [
    {
      id: 'poppi-award',
      name: '프로젝트 최우수상',
      projectName: 'POPPI DONUTS',
      projectType: '기업 브랜딩 웹사이트 UI/UX 디자인 프로젝트',
      teamName: '팝피어스',
      org: '이젠아카데미컴퓨터학원',
      date: '2026.06.18',
      summary:
        "기업 브랜딩 웹사이트 UI/UX 디자인 프로젝트 'POPPI DONUTS' 팀 프로젝트 발표회에서\n우수한 성과를 인정받아 프로젝트 최우수상을 수상했습니다.",
      isTeamAward: true,
      projectId: 'poppi',
      certificateImage: certificatePoppi,
    },
    {
      id: 'cheongyeon-award',
      name: '프로젝트 최우수상',
      projectName: '청연',
      projectType: 'SEO 최적화 반응형 UI/UX 웹 프로젝트',
      teamName: '청연',
      org: '이젠아카데미컴퓨터학원',
      date: '2026.07.07',
      summary:
        "SEO 최적화 반응형 UI/UX 웹 프로젝트 '청연' 팀 프로젝트 발표회에서\n우수한 성과를 인정받아 프로젝트 최우수상을 수상했습니다.",
      isTeamAward: true,
      projectId: 'cheongyeon',
      certificateImage: certificateCheongyeon,
    },
  ] as AboutAward[],
  learningGrowth: {
    title: '',
    intro: '서비스 현장의 경험을 바탕으로 디자인과 웹 구현으로 영역을 넓혀 왔습니다.',
    timeline: [
      {
        title: '사용자 요구 이해',
        body: '서비스 현장에서 고객과 소통하며 요구를 파악하고 문제를 해결하는 경험을 쌓았습니다.',
      },
      {
        title: '디자인·퍼블리싱 학습',
        body: 'UI/UX 교육과정에서 Figma, Photoshop과 HTML, CSS, JavaScript를 익히고 팀 프로젝트에 적용했습니다.',
      },
      {
        title: '팀·개인 프로젝트 구현',
        body: '팀 프로젝트와 React·Cursor 기반 개인 포트폴리오를 통해 디자인부터 구현까지 경험을 넓히고 있습니다.',
      },
    ],
    paragraphs: [
      '새로운 분야에 도전하며 디자인과 개발 기술을 익히고, 배운 내용을 실제 결과물로 연결해 왔습니다.',
      'Figma와 Photoshop을 활용한 UI 디자인부터 HTML, CSS, JavaScript를 통한 웹 구현까지 단계적으로 학습했으며, React를 활용한 개인 포트폴리오 제작으로 경험을 확장하고 있습니다.',
      '문제가 발생하면 원인을 찾아 수정하고, 더 나은 결과를 위해 반복적으로 개선하는 과정을 중요하게 생각합니다.',
    ],
    steps: [
      '꾸준한 학습',
      '문제 해결',
      '협업 경험',
      '디자인과 개발의 연결',
      '결과물 완성에 대한 책임감',
    ],
  } satisfies AboutLearningGrowth,
  activities: [] as { id: string; title: string; detail: string }[],
  contact: {
    headline: '연락처',
    blurb: '프로젝트와 협업에 관한 이야기를 나누고 싶다면 편하게 연락해 주세요.',
    links: [
      {
        id: 'email',
        label: '이메일',
        value: contactEmail,
        href: `mailto:${contactEmail}`,
      },
      { id: 'github', label: 'GitHub', value: '', href: '' },
    ] as AboutContact[],
    kakaoQr,
    kakaoHint: 'QR코드를 스캔해 카카오톡으로 연락할 수 있습니다.',
  },
}

export function aboutSectionVisible(id: AboutSectionId): boolean {
  if (id === 'awards') return aboutMeData.awards.length > 0
  if (id === 'growth') {
    return (
      aboutMeData.learningGrowth.timeline.length > 0 ||
      aboutMeData.learningGrowth.paragraphs.length > 0 ||
      aboutMeData.learningGrowth.steps.length > 0
    )
  }
  if (id === 'projects') return aboutMeData.projectExperience.length > 0
  return true
}

export const visibleAboutNavItems = aboutNavItems.filter((item) => aboutSectionVisible(item.id))
