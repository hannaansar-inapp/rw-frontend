import React from 'react';
import { connect } from 'react-redux';
import agent from '../agent';
import { READING_LIST_ADDED, READING_LIST_REMOVED } from '../constants/actionTypes';

const mapDispatchToProps = dispatch => ({
  addToReadingList: slug => dispatch({
    type: READING_LIST_ADDED,
    payload: agent.Articles.addToReadingList(slug)
  }),
  removeFromReadingList: slug => dispatch({
    type: READING_LIST_REMOVED,
    payload: agent.Articles.removeFromReadingList(slug)
  })
});

const mapStateToProps = (state, ownProps) => ({
  currentUser: state.common.currentUser,
  article: ownProps.article
});

const unsavedStyle = {
  color: 'var(--fg)',
  borderColor: 'var(--border)',
  backgroundColor: 'transparent'
};

const savedStyle = {
  color: 'var(--accent-on)',
  backgroundColor: 'var(--accent)',
  borderColor: 'var(--accent)'
};

const pendingStyle = {
  color: 'var(--muted)',
  backgroundColor: 'var(--surface-warm)',
  borderColor: 'var(--border-soft)',
  cursor: 'not-allowed',
  opacity: 0.6
};

const SaveToggle = props => {
  const [pending, setPending] = React.useState(false);
  const { article, currentUser } = props;

  // Signed-out users see nothing
  if (!currentUser || !article) {
    return null;
  }

  const isInList = !!article.inReadingList;

  const handleClick = ev => {
    ev.preventDefault();
    if (pending) return;

    setPending(true);
    if (isInList) {
      props.removeFromReadingList(article.slug);
    } else {
      props.addToReadingList(article.slug);
    }
    // Clear pending after a short delay for optimistic UI
    setTimeout(() => {
      setPending(false);
    }, 1000);
  };

  const buttonStyle = pending
    ? pendingStyle
    : (isInList ? savedStyle : unsavedStyle);

  return (
    <button
      className="btn btn-sm save-toggle"
      aria-pressed={isInList}
      disabled={pending}
      onClick={handleClick}
      style={buttonStyle}
      title={isInList ? 'Remove from reading list' : 'Save to reading list'}
    >
      <i className="ion-bookmark"></i>{' '}
      {isInList ? 'Saved' : 'Save'}
    </button>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(SaveToggle);
