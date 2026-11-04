/**
 * DESIGN SYSTEM for detail-page projects.
 * Colors sampled from each project's full-page preview (all-*.webp).
 * Fonts: no Figma/PSD/CSS source found for detail pages — keep unverified.
 */

export type DetailDesignColor = {
  hex: string
  role: 'Primary' | 'Accent' | 'Background' | 'Surface' | 'Text' | 'Secondary'
}

export type DetailTypographyLevel = {
  label: string
  description: string
}

export type DetailDesignSystem = {
  colors: DetailDesignColor[]
  /** Confirmed font family from source files; null if unverified */
  fontName: string | null
  typography: DetailTypographyLevel[]
}

const defaultTypography: DetailTypographyLevel[] = [
  {
    label: 'Headline',
    description: '주요 메시지를 강조하는 큰 제목',
  },
  {
    label: 'Subheading',
    description: '섹션을 구분하는 중간 제목',
  },
  {
    label: 'Body',
    description: '제품 설명과 정보 전달용 본문',
  },
]

const systems: Record<string, DetailDesignSystem> = {
  leo: {
    colors: [
      { hex: '#78C0FC', role: 'Primary' },
      { hex: '#5484CC', role: 'Accent' },
      { hex: '#FCF0D8', role: 'Surface' },
      { hex: '#FFFFFF', role: 'Background' },
      { hex: '#2A2A2A', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  tumbler: {
    colors: [
      { hex: '#549090', role: 'Primary' },
      { hex: '#3C5448', role: 'Accent' },
      { hex: '#D8E4E4', role: 'Surface' },
      { hex: '#F0FCF0', role: 'Background' },
      { hex: '#181818', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  furniture: {
    colors: [
      { hex: '#9C9078', role: 'Primary' },
      { hex: '#6C6048', role: 'Accent' },
      { hex: '#D8C0B4', role: 'Surface' },
      { hex: '#FCF0E4', role: 'Background' },
      { hex: '#3D3D3D', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  interior: {
    colors: [
      { hex: '#A88460', role: 'Primary' },
      { hex: '#78543C', role: 'Accent' },
      { hex: '#E4D8CC', role: 'Surface' },
      { hex: '#FCF0E4', role: 'Background' },
      { hex: '#3D3D3D', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  cauliflower: {
    colors: [
      { hex: '#60C048', role: 'Primary' },
      { hex: '#243C18', role: 'Accent' },
      { hex: '#CCE4C0', role: 'Surface' },
      { hex: '#FFFFFF', role: 'Background' },
      { hex: '#2A2A2A', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  roomspray: {
    colors: [
      { hex: '#9C9C84', role: 'Primary' },
      { hex: '#60483C', role: 'Accent' },
      { hex: '#CCCCB4', role: 'Surface' },
      { hex: '#E4E4D8', role: 'Background' },
      { hex: '#0C0C0C', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  'crystal-glass': {
    colors: [
      { hex: '#84C0F0', role: 'Primary' },
      { hex: '#60A8D8', role: 'Accent' },
      { hex: '#C0D8F0', role: 'Surface' },
      { hex: '#FFFFFF', role: 'Background' },
      { hex: '#787878', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  lacquerware: {
    colors: [
      { hex: '#D8C0A8', role: 'Primary' },
      { hex: '#242424', role: 'Accent' },
      { hex: '#F0E4D8', role: 'Surface' },
      { hex: '#FFFFFF', role: 'Background' },
      { hex: '#0C0C0C', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  'preservative-wood': {
    colors: [
      { hex: '#60483C', role: 'Primary' },
      { hex: '#D8A86C', role: 'Accent' },
      { hex: '#C0B4A8', role: 'Surface' },
      { hex: '#FCF0E4', role: 'Background' },
      { hex: '#0C0C0C', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
  'deo-tissue': {
    colors: [
      { hex: '#60A8FC', role: 'Primary' },
      { hex: '#189CFC', role: 'Accent' },
      { hex: '#D8E4FC', role: 'Surface' },
      { hex: '#FFFFFF', role: 'Background' },
      { hex: '#2A2A2A', role: 'Text' },
    ],
    fontName: null,
    typography: defaultTypography,
  },
}

export function getDetailDesignSystem(projectId: string): DetailDesignSystem | null {
  return systems[projectId] ?? null
}
