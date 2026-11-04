/**
 * Detail-page project narratives for DPP sections 03–04.
 * Copy is tied to each product’s existing concept / features — no invented metrics.
 */

export type DetailStructureStep = {
  title: string
  body: string
}

export type DetailStrategyItem = {
  label: string
  title: string
  body: string
}

export type DetailPageNarrative = {
  structureHeadline: string
  structureLead: string
  structureSteps: DetailStructureStep[]
  strategyHeadline: string
  strategyLead: string
  strategyItems: DetailStrategyItem[]
}

const DEFAULT_STRUCTURE_STEPS: DetailStructureStep[] = [
  {
    title: '첫인상',
    body: '제품 비주얼과 핵심 메시지를 활용해 첫 화면에서 관심을 유도합니다.',
  },
  {
    title: '특징 전달',
    body: '제품의 주요 장점과 차별점을 명확하게 정리해 전달합니다.',
  },
  {
    title: '정보 제공',
    body: '제품 구성과 사용 정보를 이해하기 쉬운 순서로 배치합니다.',
  },
  {
    title: '신뢰 형성',
    body: 'FAQ와 배송·포장 정보를 제공해 구매 전 궁금증을 해소합니다.',
  },
]

const DEFAULT_STRATEGY_ITEMS: DetailStrategyItem[] = [
  {
    label: 'Visual Focus',
    title: '제품 중심의 이미지 배치',
    body: '제품을 가장 먼저 인식할 수 있도록 핵심 비주얼을 강조합니다.',
  },
  {
    label: 'Typography',
    title: '명확한 정보 위계',
    body: '헤드라인과 본문, 보조 정보의 크기와 굵기를 구분합니다.',
  },
  {
    label: 'Color System',
    title: '제품 콘셉트에 맞는 색상',
    body: '제품의 분위기를 전달하면서 정보 가독성을 유지합니다.',
  },
  {
    label: 'Visual Rhythm',
    title: '섹션별 여백과 흐름 조절',
    body: '긴 상세페이지에서도 시각적 피로도를 줄이도록 구성합니다.',
  },
]

const narratives: Record<string, DetailPageNarrative> = {
  leo: {
    structureHeadline: '상큼한 첫인상부터 구매 확신까지',
    structureLead:
      '스파클링 워터의 청량함을 먼저 보여 주고, 원료·리뷰·활용 컷으로 이어지도록 상세 흐름을 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '바다와 레몬·오렌지 비주얼로 톡 쏘는 청량감을 첫 화면에서 전달합니다.',
      },
      {
        title: '특징 전달',
        body: '자연 유래 원료와 가벼운 수분 보충 포인트를 아이콘과 함께 정리합니다.',
      },
      {
        title: '정보 제공',
        body: '제품 구성과 맛의 조합을 짧은 블록으로 나눠 읽기 쉽게 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '평점·사용자 리뷰와 활용 컷으로 구매 전 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '청량함을 먼저, 정보는 또렷하게',
    strategyLead:
      '밝은 과일·바다 톤으로 제품을 강조하고, 헤드라인과 본문의 강약을 나눠 긴 페이지도 가볍게 읽히도록 했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '시원한 제품 히어로',
        body: '스파클링 보틀과 과일 컷을 중심에 두어 맛의 인상을 먼저 남깁니다.',
      },
      {
        label: 'Typography',
        title: '짧고 또렷한 메시지',
        body: '상큼한 헤드라인과 본문 크기를 구분해 핵심만 빠르게 읽히게 합니다.',
      },
      {
        label: 'Color System',
        title: '시트러스·스카이 팔레트',
        body: '레몬·오렌지·스카이 블루로 청량 콘셉트를 유지하며 본문 대비를 확보합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '리뷰·활용 컷의 호흡',
        body: '비주얼 섹션과 정보 블록을 번갈아 배치해 스크롤 피로를 줄입니다.',
      },
    ],
  },
  tumbler: {
    structureHeadline: '기능과 라이프스타일을 한 흐름으로',
    structureLead:
      '소재 디테일부터 사용 장면, 용량·보온 정보까지 일상 속 텀블러 선택이 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '미니멀한 제품 실루엣으로 프리미엄 무드를 먼저 보여 줍니다.',
      },
      {
        title: '특징 전달',
        body: '스테인리스·실리콘 마감과 보온·보냉 포인트를 클로즈업으로 전달합니다.',
      },
      {
        title: '정보 제공',
        body: '출근·운동·캠핑 장면과 용량·옵션 정보를 순서대로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '배송·리뷰·구매 옵션을 모아 결정에 필요한 정보를 마무리합니다.',
      },
    ],
    strategyHeadline: '미니멀한 톤 위의 명확한 정보',
    strategyLead:
      '따뜻한 뉴트럴 팔레트로 질감을 살리고, 기능 정보는 위계를 나눠 부담 없이 읽히게 했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '실루엣과 질감 강조',
        body: '제품 형태와 소재 클로즈업을 전면에 두어 품질을 먼저 인식시킵니다.',
      },
      {
        label: 'Typography',
        title: '기능 정보의 계층',
        body: '스펙·옵션 문구를 본문과 구분해 필요한 수치를 빠르게 찾게 합니다.',
      },
      {
        label: 'Color System',
        title: '웜 뉴트럴 팔레트',
        body: '차콜·베이지 톤으로 프리미엄 감성을 유지하며 가독성을 지킵니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '장면과 스펙의 교차',
        body: '라이프스타일 컷과 정보 블록을 번갈아 배치해 긴 페이지의 리듬을 만듭니다.',
      },
    ],
  },
  furniture: {
    structureHeadline: '공간 연출에서 선택 정보까지',
    structureLead:
      '모던 가구의 분위기 컷으로 시작해 라인업·소재·구매 정보가 자연스럽게 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '공간에 놓인 가구 연출로 브랜드 무드와 형태를 먼저 보여 줍니다.',
      },
      {
        title: '특징 전달',
        body: '라인업과 소재·마감의 차별점을 짧게 정리해 전달합니다.',
      },
      {
        title: '정보 제공',
        body: '사이즈·구성 등 선택에 필요한 정보를 읽기 쉬운 순서로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '구매·배송 관련 안내로 결정 전 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '공간 감성과 선택의 균형',
    strategyLead:
      '연출 이미지로 분위기를 잡고, 타이포와 여백으로 제품 정보를 또렷하게 읽히도록 설계했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '공간 속 제품 컷',
        body: '가구가 놓인 인테리어 장면을 중심에 두어 스케일과 분위기를 전달합니다.',
      },
      {
        label: 'Typography',
        title: '라인업 정보 위계',
        body: '제품명·스펙·보조 설명의 크기와 굵기를 구분해 비교를 쉽게 합니다.',
      },
      {
        label: 'Color System',
        title: '뉴트럴 공간 톤',
        body: '차분한 배경 톤으로 가구 형태가 돋보이게 하며 본문 대비를 유지합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '연출과 스펙의 호흡',
        body: '와이드 연출 섹션 사이에 정보 블록을 두어 스크롤 흐름을 조절합니다.',
      },
    ],
  },
  interior: {
    structureHeadline: '변화의 인상부터 시공 신뢰까지',
    structureLead:
      '리모델링 전후 인상, 패키지·과정, 고객 리뷰가 이어지도록 서비스 상세 흐름을 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '달라진 욕실 비주얼로 서비스의 완성된 결과를 먼저 보여 줍니다.',
      },
      {
        title: '특징 전달',
        body: '시공 비교와 패키지 포인트를 정리해 차별점을 전달합니다.',
      },
      {
        title: '정보 제공',
        body: '시공 과정과 선택 정보를 단계적으로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '고객 리뷰와 안내로 상담·시공 전 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '결과 이미지와 과정의 설득',
    strategyLead:
      '전후 대비 비주얼을 강조하고, 과정·패키지 정보는 위계를 나눠 신뢰감 있게 읽히게 했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '시공 결과 비주얼',
        body: '완성된 욕실 장면을 전면에 두어 변화의 인상을 먼저 남깁니다.',
      },
      {
        label: 'Typography',
        title: '과정·패키지 계층',
        body: '단계 제목과 본문을 구분해 시공 흐름을 따라가기 쉽게 합니다.',
      },
      {
        label: 'Color System',
        title: '클린한 서비스 톤',
        body: '밝고 정돈된 팔레트로 프리미엄 리모델링 이미지를 유지합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '비교와 리뷰의 리듬',
        body: '비주얼 비교 섹션과 텍스트 안내를 교차해 긴 페이지를 가볍게 만듭니다.',
      },
    ],
  },
  cauliflower: {
    structureHeadline: '신선함에서 메뉴·배송까지',
    structureLead:
      '콜리플라워 도시락의 재료 인상부터 영양·메뉴·배송 정보가 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '신선한 재료와 도시락 비주얼로 건강한 한 끼의 인상을 전달합니다.',
      },
      {
        title: '특징 전달',
        body: '영양 포인트와 메뉴 구성을 짧게 정리해 차별점을 보여 줍니다.',
      },
      {
        title: '정보 제공',
        body: '메뉴·구성 정보를 읽기 쉬운 순서로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '배송·보관 관련 안내로 주문 전 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '신선함을 시각으로, 정보는 명확하게',
    strategyLead:
      '재료의 생생한 컷을 강조하고, 영양·배송 정보는 타이포 위계로 빠르게 읽히게 했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '재료·도시락 히어로',
        body: '콜리플라워와 완성 도시락을 중심에 두어 신선함을 먼저 전달합니다.',
      },
      {
        label: 'Typography',
        title: '영양·메뉴 위계',
        body: '핵심 수치와 본문 설명을 구분해 필요한 정보를 바로 찾게 합니다.',
      },
      {
        label: 'Color System',
        title: '클린 그린 톤',
        body: '자연스러운 그린·화이트로 건강 콘셉트를 유지하며 가독성을 확보합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '비주얼과 메뉴 블록',
        body: '푸드 컷과 정보 섹션을 번갈아 배치해 스크롤 리듬을 만듭니다.',
      },
    ],
  },
  roomspray: {
    structureHeadline: '향의 분위기부터 사용 정보까지',
    structureLead:
      '룸 스프레이의 공간 무드 컷으로 시작해 향 노트·사용법·구매 정보가 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '공간에 스며드는 향의 분위기를 제품 비주얼로 먼저 보여 줍니다.',
      },
      {
        title: '특징 전달',
        body: '향 노트와 사용 장면을 정리해 제품의 매력을 전달합니다.',
      },
      {
        title: '정보 제공',
        body: '용량·사용법 등 실용 정보를 순서대로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '배송·보관 안내로 구매 전 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '감각적 무드와 또렷한 정보',
    strategyLead:
      '은은한 공간 연출로 향을 상상하게 하고, 타이포와 여백으로 제품 정보를 정돈했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '공간·제품 연출',
        body: '스프레이와 공간 컷을 강조해 향이 머무는 장면을 먼저 보여 줍니다.',
      },
      {
        label: 'Typography',
        title: '노트·사용법 계층',
        body: '향 설명과 사용 정보의 크기·굵기를 나눠 읽기 쉽게 합니다.',
      },
      {
        label: 'Color System',
        title: '소프트 아로마 톤',
        body: '부드러운 뉴트럴·그린 톤으로 프리미엄 향 콘셉트를 유지합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '무드와 스펙의 교차',
        body: '감성 컷 사이에 정보 블록을 두어 긴 페이지의 호흡을 조절합니다.',
      },
    ],
  },
  'crystal-glass': {
    structureHeadline: '빛의 인상부터 제작 스토리까지',
    structureLead:
      '크리스탈의 투명함과 반사를 먼저 보여 주고, 공정·품질·구매 정보가 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '빛 반사·굴절이 드러나는 제품 컷으로 투명함의 인상을 전달합니다.',
      },
      {
        title: '특징 전달',
        body: '클리어 톤과 골드 포인트로 고급스러움의 차별점을 정리합니다.',
      },
      {
        title: '정보 제공',
        body: '제작 공정과 품질 이야기를 읽기 쉬운 순서로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '관리·구매 관련 안내로 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '빛과 투명함을 중심에',
    strategyLead:
      '제품의 반사를 살린 비주얼을 강조하고, 타이포와 여백으로 럭셔리 상세의 리듬을 만들었습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '빛의 제품 컷',
        body: '굴절과 하이라이트가 보이는 글라스 이미지를 전면에 둡니다.',
      },
      {
        label: 'Typography',
        title: '스토리와 스펙 위계',
        body: '공정 스토리와 제품 정보의 강약을 나눠 읽기 흐름을 만듭니다.',
      },
      {
        label: 'Color System',
        title: '클리어·골드 톤',
        body: '투명한 베이스에 은은한 골드로 고급감을 유지하며 본문 대비를 지킵니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '클로즈업과 여백',
        body: '디테일 컷과 넓은 여백을 교차해 시각적 피로를 줄입니다.',
      },
    ],
  },
  lacquerware: {
    structureHeadline: '전통의 빛에서 작품 이해까지',
    structureLead:
      '나전칠기의 찬란한 표면으로 시작해 제작 스토리와 작품 정보가 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '자개의 빛과 문양이 드러나는 히어로 컷으로 작품의 인상을 전달합니다.',
      },
      {
        title: '특징 전달',
        body: '전통 기법과 마감의 차별점을 짧게 정리합니다.',
      },
      {
        title: '정보 제공',
        body: '작품·공정 정보를 이해하기 쉬운 순서로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '관리·소장 관련 안내로 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '전통 미감을 현대적으로',
    strategyLead:
      '자개의 광택을 살린 비주얼을 중심에 두고, 정보 텍스트는 절제된 위계로 정돈했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '자개 디테일 강조',
        body: '빛에 따라 달라지는 표면을 클로즈업해 작품성을 먼저 보여 줍니다.',
      },
      {
        label: 'Typography',
        title: '스토리텔링 위계',
        body: '작품 소개와 공정 설명의 크기·굵기를 구분해 읽기 쉽게 합니다.',
      },
      {
        label: 'Color System',
        title: '딥·펄 톤',
        body: '짙은 바탕과 진주빛 포인트로 전통 고급감을 유지합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '디테일과 여백',
        body: '화려한 컷 사이에 여백을 두어 시선이 쉬어 가도록 구성합니다.',
      },
    ],
  },
  'preservative-wood': {
    structureHeadline: '소재 신뢰부터 시공·보증까지',
    structureLead:
      '방부목 데크의 품질 인상으로 시작해 스펙·시공·보증 정보가 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '데크가 놓인 공간 컷으로 소재의 완성된 인상을 전달합니다.',
      },
      {
        title: '특징 전달',
        body: '내구성·품질 보증 포인트를 명확히 정리해 전달합니다.',
      },
      {
        title: '정보 제공',
        body: '스펙과 시공 관련 정보를 읽기 쉬운 순서로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '보증·문의 안내로 구매·시공 전 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '소재의 신뢰감을 시각화',
    strategyLead:
      '목재 질감과 시공 장면을 강조하고, 보증·스펙 정보는 또렷한 위계로 전달했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '데크·질감 컷',
        body: '방부목의 결감과 시공 결과를 전면에 두어 품질을 인식시킵니다.',
      },
      {
        label: 'Typography',
        title: '스펙·보증 계층',
        body: '핵심 보증 문구와 본문 설명을 구분해 신뢰를 빠르게 전달합니다.',
      },
      {
        label: 'Color System',
        title: '우드 내추럴 톤',
        body: '따뜻한 우드 톤으로 소재감을 살리며 본문 가독성을 유지합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '시공 컷과 정보 교차',
        body: '현장 비주얼과 스펙 블록을 번갈아 배치해 긴 페이지의 호흡을 만듭니다.',
      },
    ],
  },
  'deo-tissue': {
    structureHeadline: '쿨링 인상부터 사용·구매까지',
    structureLead:
      '데오티슈의 뽀송·쿨링 감각을 먼저 보여 주고, 사용 장면과 제품 정보가 이어지도록 구성했습니다.',
    structureSteps: [
      {
        title: '첫인상',
        body: '클린한 제품 비주얼로 쿨링·뽀송함의 인상을 전달합니다.',
      },
      {
        title: '특징 전달',
        body: '사용 순간의 장점을 짧게 정리해 차별점을 보여 줍니다.',
      },
      {
        title: '정보 제공',
        body: '구성·사용 정보를 이해하기 쉬운 순서로 배치합니다.',
      },
      {
        title: '신뢰 형성',
        body: '구매·보관 관련 안내로 궁금증을 해소합니다.',
      },
    ],
    strategyHeadline: '클린하고 가벼운 상세 경험',
    strategyLead:
      '밝은 제품 컷으로 청량감을 강조하고, 정보는 절제된 타이포로 빠르게 읽히게 했습니다.',
    strategyItems: [
      {
        label: 'Visual Focus',
        title: '클린 제품 히어로',
        body: '티슈·패키지 컷을 중심에 두어 사용 순간의 상쾌함을 전달합니다.',
      },
      {
        label: 'Typography',
        title: '짧은 기능 메시지',
        body: '헤드라인과 본문의 강약을 나눠 핵심만 남깁니다.',
      },
      {
        label: 'Color System',
        title: '쿨 화이트 톤',
        body: '밝은 베이스로 청결감을 유지하며 정보 대비를 확보합니다.',
      },
      {
        label: 'Visual Rhythm',
        title: '컷과 카피의 호흡',
        body: '비주얼 섹션과 짧은 정보 블록을 교차해 스크롤을 가볍게 합니다.',
      },
    ],
  },
}

const fallback: DetailPageNarrative = {
  structureHeadline: '제품의 특징을 이해하기 쉬운 흐름으로',
  structureLead:
    '제품에 대한 첫인상부터 특징, 사용 정보, 구매 전 궁금증까지 자연스럽게 이어지도록 상세페이지의 콘텐츠를 구성했습니다.',
  structureSteps: DEFAULT_STRUCTURE_STEPS,
  strategyHeadline: '시선을 끌고, 정보를 전달하는 디자인',
  strategyLead:
    '제품 이미지와 타이포그래피의 강약을 조절하고, 섹션별 시각적 리듬을 만들어 긴 상세페이지도 부담 없이 탐색할 수 있도록 디자인했습니다.',
  strategyItems: DEFAULT_STRATEGY_ITEMS,
}

export function getDetailPageNarrative(projectId: string): DetailPageNarrative {
  return narratives[projectId] ?? fallback
}
