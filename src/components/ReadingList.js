import ArticleList from './ArticleList';
import React from 'react';
import { connect } from 'react-redux';
import { push } from 'react-router-redux';
import {
  READING_LIST_PAGE_LOADED,
  READING_LIST_PAGE_UNLOADED,
  SET_PAGE
} from '../constants/actionTypes';
import agent from '../agent';

const mapStateToProps = state => ({
  articles: state.readingList.articles,
  articlesCount: state.readingList.articlesCount,
  currentPage: state.readingList.currentPage,
  loading: state.readingList.loading,
  errors: state.readingList.errors,
  currentUser: state.common.currentUser
});

const mapDispatchToProps = dispatch => ({
  onLoad: (pager) => {
    dispatch({
      type: READING_LIST_PAGE_LOADED,
      payload: pager(0),
      pager
    });
  },
  onUnload: () =>
    dispatch({ type: READING_LIST_PAGE_UNLOADED }),
  onSetPage: (page, payload) =>
    dispatch({ type: SET_PAGE, page, payload }),
  onRedirect: (path) =>
    dispatch(push(path))
});

class ReadingList extends React.Component {
  componentDidMount() {
    // Redirect if not signed in
    if (!this.props.currentUser) {
      this.props.onRedirect('/login');
      return;
    }
    
    const pager = page => agent.Articles.readingList(page);
    this.props.onLoad(pager);
  }

  componentWillUnmount() {
    this.props.onUnload();
  }

  componentDidUpdate(prevProps) {
    // Handle in-place removal: if page becomes empty and currentPage > 0, load previous page
    if (
      this.props.articles.length === 0 &&
      this.props.articlesCount > 0 &&
      this.props.currentPage > 0 &&
      prevProps.articles.length > this.props.articles.length
    ) {
      const pager = page => agent.Articles.readingList(page);
      this.props.onSetPage(this.props.currentPage - 1, pager(this.props.currentPage - 1));
    }
  }

  render() {
    // Redirect if not signed in
    if (!this.props.currentUser) {
      return (
        <div className="page">
          <div className="container page">
            <div className="row">
              <div className="col-md-10 offset-md-1">
                <p>Please <a href="/login">sign in</a> to view your reading list.</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Loading state
    if (this.props.loading) {
      return (
        <div className="page">
          <div className="container page">
            <div className="row">
              <div className="col-md-10 offset-md-1">
                <div className="article-preview">Loading...</div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Error state
    if (this.props.errors) {
      return (
        <div className="page">
          <div className="container page">
            <div className="row">
              <div className="col-md-10 offset-md-1">
                <ul className="error-messages">
                  <li>{this.props.errors.message || 'Failed to load reading list'}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Empty state
    if (this.props.articlesCount === 0) {
      return (
        <div className="page">
          <div className="container page">
            <div className="row">
              <div className="col-md-10 offset-md-1">
                <p>Your reading list is empty.</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Populated list with count
    const countText = this.props.articlesCount === 1
      ? '1 saved article'
      : `${this.props.articlesCount} saved articles`;

    return (
      <div className="page">
        <div className="container page">
          <div className="row">
            <div className="col-md-10 offset-md-1">
              <div className="reading-list-header">
                <h1 className="reading-list-count">{countText}</h1>
              </div>
              <ArticleList
                articles={this.props.articles}
                articlesCount={this.props.articlesCount}
                currentPage={this.props.currentPage}
                pager={page => agent.Articles.readingList(page)}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export { ReadingList };
export default connect(mapStateToProps, mapDispatchToProps)(ReadingList);
