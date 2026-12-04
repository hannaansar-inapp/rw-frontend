import {
  ARTICLE_PAGE_LOADED,
  ARTICLE_PAGE_UNLOADED,
  ADD_COMMENT,
  DELETE_COMMENT,
  READING_LIST_ADDED,
  READING_LIST_REMOVED
} from '../constants/actionTypes';

export default (state = {}, action) => {
  switch (action.type) {
    case ARTICLE_PAGE_LOADED:
      return {
        ...state,
        article: action.payload[0].article,
        comments: action.payload[1].comments
      };
    case ARTICLE_PAGE_UNLOADED:
      return {};
    case ADD_COMMENT:
      return {
        ...state,
        commentErrors: action.error ? action.payload.errors : null,
        comments: action.error ?
          null :
          (state.comments || []).concat([action.payload.comment])
      };
    case DELETE_COMMENT:
      const commentId = action.commentId
      return {
        ...state,
        comments: state.comments.filter(comment => comment.id !== commentId)
      };
    case READING_LIST_ADDED:
      if (action.error) {
        // Error: leave state unchanged, surface error
        return {
          ...state,
          error: action.payload.errors
        };
      }
      // Success: update inReadingList in place
      const addedSlug = action.payload && action.payload.article && action.payload.article.slug;
      if (state.article && state.article.slug === addedSlug) {
        return {
          ...state,
          article: {
            ...state.article,
            inReadingList: true
          }
        };
      }
      return state;
    case READING_LIST_REMOVED:
      if (action.error) {
        // Error: leave state unchanged, surface error
        return {
          ...state,
          error: action.payload.errors
        };
      }
      // Success: update inReadingList in place
      const removedSlug = action.payload && action.payload.slug;
      if (state.article && state.article.slug === removedSlug) {
        return {
          ...state,
          article: {
            ...state.article,
            inReadingList: false
          }
        };
      }
      return state;
    default:
      return state;
  }
};
