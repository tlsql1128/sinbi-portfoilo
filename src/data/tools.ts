import toolCap from '../assets/images/tools/tool-cap.webp'
import toolClu from '../assets/images/tools/tool-clu.webp'
import toolCur from '../assets/images/tools/tool-cur.webp'
import toolFig from '../assets/images/tools/tool-fig.webp'
import toolGit from '../assets/images/tools/tool-git.webp'
import toolGmi from '../assets/images/tools/tool-gmi.webp'
import toolGpt from '../assets/images/tools/tool-gpt.webp'
import toolPho from '../assets/images/tools/tool-pho.webp'

export interface ToolItem {
  id: string
  name: string
  category: string
  description: string
  tags: string[]
  icon: string
}

/** Dock tool order: gpt → gmi → clu → fig → pho → cur → git → cap */
export const tools: ToolItem[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'IDEATION · IMAGE · PLANNING',
    description:
      '프로젝트 초기 단계에서 아이디어를 구체화하고,\n디자인 콘셉트와 방향성을 설정하는 데 활용합니다.\n\n이미지 생성과 콘텐츠 기획, 다양한 시각적 표현을 탐색하며\n창의적인 작업의 가능성을 확장합니다.',
    tags: ['아이디어 발상', '콘셉트 기획', '이미지 생성'],
    icon: toolGpt,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    category: 'VIDEO · RESEARCH · CREATIVE',
    description:
      '프로젝트에 필요한 정보를 탐색하고,\n주제와 콘셉트를 발전시키는 데 활용합니다.\n\nAI 영상 생성과 시각적 레퍼런스 분석을 통해\n아이디어를 구체적인 비주얼 콘텐츠로 발전시킵니다.',
    tags: ['AI 영상 제작', '정보 리서치', '비주얼 기획'],
    icon: toolGmi,
  },
  {
    id: 'claude',
    name: 'Claude',
    category: 'STRATEGY · STRUCTURE · SYSTEM',
    description:
      '프로젝트의 전체적인 흐름과 정보 구조를 설계하고,\n사용자 경험을 체계적으로 정리하는 데 활용합니다.\n\n디자인 시스템과 콘텐츠 구성, 기능별 요구사항을 구체화하여\n일관성 있는 프로젝트를 기획합니다.',
    tags: ['프로젝트 기획', '정보 구조 설계', '디자인 시스템'],
    icon: toolClu,
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'UI/UX · DESIGN · PROTOTYPE',
    description:
      '사용자 경험을 고려한 화면 구성과\n인터페이스 디자인을 제작합니다.\n\n와이어프레임부터 시각적 디자인, 컴포넌트 구성까지\n일관된 디자인을 구축하고 프로토타입으로 흐름을 검토합니다.',
    tags: ['UI/UX 디자인', '프로토타이핑', '디자인 시스템'],
    icon: toolFig,
  },
  {
    id: 'photoshop',
    name: 'Photoshop',
    category: 'VISUAL · EDITING · GRAPHIC',
    description:
      '프로젝트의 완성도를 높이기 위한\n이미지 보정과 그래픽 작업에 활용합니다.\n\n사진 합성, 색감 조정, 이미지 편집을 통해\n디자인 콘셉트에 적합한 비주얼을 구현합니다.',
    tags: ['이미지 보정', '사진 합성', '그래픽 제작'],
    icon: toolPho,
  },
  {
    id: 'cursor',
    name: 'Cursor',
    category: 'DEVELOP · AI CODING · INTERACTION',
    description:
      '디자인 시안을 실제 웹사이트로 구현하고,\nAI 기반 코딩으로 개발 과정을 효율적으로 진행합니다.\n\n반응형 레이아웃과 인터랙션을 구현하며\n디자인과 개발 사이의 완성도를 높입니다.',
    tags: ['웹사이트 개발', 'AI 코딩', '인터랙션 개발'],
    icon: toolCur,
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'VERSION · CODE · WORKFLOW',
    description:
      '프로젝트의 소스 코드를 체계적으로 관리하고,\n개발 과정에서 발생하는 변경 사항을 기록합니다.\n\n버전 관리로 작업 이력을 정리하고,\n프로젝트를 안정적으로 유지·관리하는 데 활용합니다.',
    tags: ['버전 관리', '변경 이력 관리', '프로젝트 관리'],
    icon: toolGit,
  },
  {
    id: 'capcut',
    name: 'CapCut',
    category: 'VIDEO · MOTION · CONTENT',
    description:
      '프로젝트에 활용되는 영상 콘텐츠를 편집하고\n시각적인 흐름을 구성합니다.\n\n장면 전환과 자막, 모션 효과를 조정하여\n콘텐츠의 전달력과 완성도를 높입니다.',
    tags: ['영상 편집', '모션 효과', '콘텐츠 제작'],
    icon: toolCap,
  },
]
