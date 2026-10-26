/**
 * ABOUT ME profile data.
 * Fill fields later — empty arrays hide optional sections (e.g. awards).
 * Skill `level` is 0–100; leave null until you set real values (no fake %).
 */

import toolClu from '../assets/images/tools/tool-clu.webp'
import toolCur from '../assets/images/tools/tool-cur.webp'
import toolFig from '../assets/images/tools/tool-fig.webp'
import toolGit from '../assets/images/tools/tool-git.webp'
import toolGmi from '../assets/images/tools/tool-gmi.webp'
import toolGpt from '../assets/images/tools/tool-gpt.webp'
import toolPho from '../assets/images/tools/tool-pho.webp'

export type AboutSectionId =
  | 'profile'
  | 'skills'
  | 'experience'
  | 'education'
  | 'license'
  | 'awards'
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
  /** Optional monogram when no icon asset exists */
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
}

export type AboutEducation = {
  id: string
  period: string
  school: string
  detail?: string
  status?: string
}

export type AboutLicense = {
  id: string
  year: string
  name: string
  issuer?: string
}

export type AboutAward = {
  id: string
  year: string
  name: string
  org?: string
}

export type AboutContact = {
  id: string
  label: string
  value: string
  href?: string
}

export const aboutNavItems: AboutNavItem[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'license', label: 'License' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

export const aboutMeData = {
  profile: {
    nameKo: '',
    nameEn: '',
    role: 'UI/UX DESIGNER',
    description: '',
    /** Replace with imported image path when ready */
    image: '',
    email: '',
    location: '',
    github: '',
  },
  skills: {
    design: [
      { name: 'Figma', icon: toolFig, level: null as number | null },
      { name: 'Photoshop', icon: toolPho, level: null as number | null },
      { name: 'Illustrator', icon: '', level: null as number | null, monogram: 'Ai' },
    ] satisfies AboutSkillMeter[],
    development: [
      { name: 'HTML', icon: '', level: null as number | null, monogram: 'Ht' },
      { name: 'CSS', icon: '', level: null as number | null, monogram: 'Cs' },
      { name: 'JavaScript', icon: '', level: null as number | null, monogram: 'Js' },
      { name: 'React', icon: '', level: null as number | null, monogram: 'Re' },
      { name: 'GSAP', icon: '', level: null as number | null, monogram: 'Gs' },
    ] satisfies AboutSkillMeter[],
    workflow: [
      { name: 'ChatGPT', icon: toolGpt, description: 'Ideation · Image · Planning' },
      { name: 'Gemini', icon: toolGmi, description: 'Video · Research · Creative' },
      { name: 'Claude', icon: toolClu, description: 'Strategy · Structure · System' },
      { name: 'Cursor', icon: toolCur, description: 'Develop · AI Coding' },
      { name: 'GitHub', icon: toolGit, description: 'Version · Code · Workflow' },
    ] satisfies AboutSkillChip[],
  },
  experience: [] as AboutExperience[],
  education: [] as AboutEducation[],
  licenses: [] as AboutLicense[],
  awards: [] as AboutAward[],
  contact: {
    headline: "LET'S CONNECT.",
    blurb: '',
    links: [
      { id: 'email', label: 'Email', value: '', href: '' },
      { id: 'github', label: 'GitHub', value: '', href: '' },
      { id: 'portfolio', label: 'Portfolio', value: '', href: '' },
    ] satisfies AboutContact[],
  },
}

export function aboutSectionVisible(id: AboutSectionId): boolean {
  if (id === 'awards') return aboutMeData.awards.length > 0
  return true
}

export const visibleAboutNavItems = aboutNavItems.filter((item) => aboutSectionVisible(item.id))
