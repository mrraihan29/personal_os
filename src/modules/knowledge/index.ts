/**
 * Knowledge Base Module Exports
 */

// Server Actions
export {
  createPage,
  updatePage,
  deletePage,
  movePage,
  saveBlocks,
  createTag,
  deleteTag,
  attachTag,
  detachTag,
  type ActionResult,
} from './actions';

// Queries
export {
  getPageTree,
  getPage,
  getPageById,
  searchPages,
  getRecentPages,
  getFavoritePages,
  getTags,
  type PageTreeNode,
  type PageWithBlocks,
  type SearchResult,
} from './queries';
