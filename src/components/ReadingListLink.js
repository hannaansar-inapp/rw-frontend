import React from 'react';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';

const ReadingListLink = props => {
  // Signed-out users see nothing
  if (!props.currentUser) {
    return null;
  }

  return (
    <li className="nav-item">
      <Link to="/reading-list" className="nav-link" activeClassName="active">
        <i className="ion-bookmark"></i>&nbsp;Reading list
      </Link>
    </li>
  );
};

export default connect(state => ({
  currentUser: state.common.currentUser
}))(ReadingListLink);
