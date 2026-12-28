import { Component } from 'react';
import StateMessage from './StateMessage';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="bb-page bb-wrap">
        <StateMessage
          title="This page stopped working"
          text="Reload it to try again. Anything already saved to your account is safe."
          action={{ label: 'Reload page', onClick: () => window.location.reload() }}
        />
      </div>
    );
  }
}
