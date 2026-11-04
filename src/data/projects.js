import { projectRecords } from './projects.source';
export const projectCategories = [
    { id: 'all', label: '전체', meta: 'ALL' },
    { id: 'detail', label: '상세페이지', meta: 'DETAIL PAGE' },
    { id: 'landing', label: '랜딩페이지', meta: 'LANDING' },
    { id: 'website', label: '웹사이트', meta: 'WEB SITE' },
    { id: 'team', label: '팀 프로젝트', meta: 'TEAM PROJECT' },
];
const projectImages = import.meta.glob('../assets/images/projects/*.{webp,png,svg}', {
    eager: true,
    import: 'default',
});
const imageByName = new Map();
for (const [path, url] of Object.entries(projectImages)) {
    const fileName = decodeURIComponent(path.split('/').pop() ?? '');
    const stem = fileName.replace(/\.(webp|png|svg)$/i, '').toLowerCase();
    if (!imageByName.has(stem))
        imageByName.set(stem, url);
}
function projectImage(legacyPath) {
    if (!legacyPath)
        return null;
    const fileName = decodeURIComponent(legacyPath.split('/').pop() ?? '');
    const stem = fileName.replace(/\.(webp|png|svg)$/i, '').toLowerCase();
    return imageByName.get(stem) ?? null;
}
const coverAliases = {
    leo: 'lemon',
    sentinel: 'sentinelarospace',
    'crystal-glass': 'crystal glass',
    'preservative-wood': 'preservative wood',
    'computational-platform': 'Computational Platform',
};
function coverImage(id, title) {
    const names = [coverAliases[id], id, title]
        .filter((name) => Boolean(name))
        .flatMap((name) => {
        const lower = name.trim().toLowerCase();
        return [lower, lower.replace(/[\s_-]+/g, '')];
    });
    for (const name of names) {
        const image = imageByName.get(name);
        if (image)
            return image;
    }
    return null;
}
function pad(value) {
    return String(value).padStart(2, '0');
}
function categoryOf(record) {
    const tags = record.tags ?? [];
    if (tags.some((tag) => tag.toLowerCase() === 'team project'))
        return 'team';
    if (record.type === 'detail')
        return 'detail';
    if (record.type === 'landing' || tags.some((tag) => tag.toLowerCase() === 'landing page'))
        return 'landing';
    return 'website';
}
function screenTitle(label) {
    return label.replace(/^\d+\.\s*/, '').trim() || label;
}
function toProject(record, index) {
    const mockup = projectImage(record.mockup);
    const overview = record.overview?.trim() ?? '';
    const features = record.features ?? [];
    const sections = [];
    if (record.type !== 'detail' && (overview || features.length > 0 || record.overviewHeadline)) {
        sections.push({
            type: 'overview',
            description: overview,
            keyMessage: record.overviewHeadline,
            highlight: record.overviewHighlight,
            keyPoints: features.slice(0, 3).map((feature) => ({ title: feature.title, text: feature.desc })),
        });
    }
    const devices = {
        desktop: projectImage(record.devices?.desktop),
        tablet: projectImage(record.devices?.tablet),
        mobile: projectImage(record.devices?.mobile),
    };
    const resolvedDevices = {
        ...(devices.desktop ? { desktop: devices.desktop } : {}),
        ...(devices.tablet ? { tablet: devices.tablet } : {}),
        ...(devices.mobile ? { mobile: devices.mobile } : {}),
    };
    const colors = (record.colors ?? []).filter(Boolean);
    const font = record.font?.trim() || 'Pretendard';
    const fontStyles = record.fontStyles?.length ? record.fontStyles : ['Bold', 'Medium', 'Regular'];
    if (record.type !== 'detail' && (colors.length > 0 || record.font || Object.keys(resolvedDevices).length > 0)) {
        sections.push({
            type: 'designSystem',
            ...(colors.length > 0 ? { colors } : {}),
            typography: { family: font, styles: fontStyles },
            ...(Object.keys(resolvedDevices).length > 0 ? { devices: resolvedDevices } : {}),
        });
    }
    const screens = (record.screens ?? [])
        .map((screen, screenIndex) => {
        const fullImage = projectImage(screen.fullImage);
        return {
            id: `${record.id}-screen-${screenIndex}`,
            title: screenTitle(screen.label),
            image: projectImage(screen.image),
            ...(fullImage ? { fullImage } : {}),
            ...(screen.objectPosition ? { objectPosition: screen.objectPosition } : {}),
        };
    })
        .filter((screen) => Boolean(screen.image));
    const detailImage = projectImage(record.detailImage);
    if (record.type !== 'detail' && screens.length > 0) {
        sections.push({
            type: 'screens',
            title: 'MAIN SCREENS',
            items: screens,
        });
    }
    const subtitle = (record.desc ?? []).map((line) => line.trim()).filter(Boolean).join('\n');
    const role = record.role
        ?.split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    return {
        id: record.id,
        number: pad(index + 1),
        name: record.title,
        subtitle,
        category: categoryOf(record),
        disciplines: role?.[0] ?? 'UI/UX',
        year: record.year ?? '',
        description: overview,
        overviewHeadline: record.overviewHeadline,
        overviewHighlight: record.overviewHighlight,
        period: record.period,
        role,
        tools: record.tools,
        tags: record.tags,
        team: record.team,
        website: record.website,
        concept: record.concept,
        keywords: record.keywords,
        accent: record.accent,
        features,
        colors,
        detailImage,
        zoom: record.zoom,
        heroMockup: mockup,
        image: coverImage(record.id, record.title) ?? undefined,
        featured: record.featured === true,
        featuredDescription: record.featuredDescription?.trim() || undefined,
        sections,
    };
}
const records = projectRecords;
export const projectsIntro = '사용자 중심의 경험을 설계한 UI/UX 프로젝트입니다.';
export const projects = records.map(toProject);
export function projectIdFromPath(pathname) {
    const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
    if (!match)
        return null;
    const id = decodeURIComponent(match[1]);
    return projects.some((project) => project.id === id) ? id : null;
}
