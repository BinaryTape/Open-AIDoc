import { DocsTypeConfig, DOCS_TYPES } from '../docs.config';
import { SiteLocaleConfig } from '../locales.config';
import generateSidebar from '../config/sidebar.config';
import { splitLocalePath } from '../../../shared/content-paths';

/**
 * 根据相对路径获取侧栏标题
 * @param relativePath 文档的相对路径
 * @returns 侧栏标题或undefined
 */
export function getSidebarTitle(relativePath: string): string | undefined {
  if (!relativePath) return undefined;

  const { locale, contentPath } = splitLocalePath(relativePath);
  const pathWithoutExt = contentPath.replace(/\.md$/, '');
  const parts = pathWithoutExt.split('/').filter(Boolean);

  const section = parts[0];
  if (!section || !DOCS_TYPES.includes(section)) return undefined;

  const docType = DocsTypeConfig[section];
  if (!docType) return undefined;

  const localeConfig = SiteLocaleConfig[locale];
  if (!localeConfig) return undefined;

  const sidebarConfig = generateSidebar(localeConfig, docType, { withStatus: false });
  const rest = parts.slice(1).join('/');
  return findTitleInSidebar(sidebarConfig, `/${section}/${rest}`);
}

/**
 * The page path of a site link in the sidebar, `/ja/sqldelight/index.md` →
 * `/ja/sqldelight/index`; null for a link to another site.
 */
function linkPath(link: string): string | null {
  if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(link)) return null;
  return link.replace(/[?#].*$/, '').replace(/\/$/, '/index').replace(/\.(md|html)$/, '');
}

/**
 * 在侧栏配置中递归查找标题
 * @param items 侧栏项目
 * @param path 查找路径：文档类型起的页面路径，如 `/sqldelight/index`（P2-90：不能只比结尾，`index` 会配到别的 index 页）
 * @returns 找到的标题或undefined
 */
function findTitleInSidebar(items: any[], path: string): string | undefined {
  if (!items || !Array.isArray(items)) return undefined;

  for (const item of items) {
    // 直接匹配当前项
    const itemPath = item.link ? linkPath(item.link) : null;
    if (itemPath && (itemPath === path || itemPath.endsWith(path) && itemPath.slice(0, -path.length).split('/').length === 2)) {
      return item.text;
    }

    // 检查子项
    if (item.items && Array.isArray(item.items)) {
      const foundInChild = findTitleInSidebar(item.items, path);
      if (foundInChild) return foundInChild;
    }
  }

  return undefined;
}
