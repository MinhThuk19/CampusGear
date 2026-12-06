
export function normalizeText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
}

export function searchText(
    source: string,
    keyword: string
): boolean {
    return normalizeText(source).includes(normalizeText(keyword));
}
