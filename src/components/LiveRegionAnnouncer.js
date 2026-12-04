import React from 'react';
import { connect } from 'react-redux';

const LiveRegionAnnouncer = props => {
  return (
    <div
      className="sr-only"
      aria-live="polite"
      aria-atomic="true"
    >
      {props.announcement}
    </div>
  );
};

export default connect(state => ({
  announcement: state.readingList ? state.readingList.announcement : ''
}))(LiveRegionAnnouncer);