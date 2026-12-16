// Per-section error boundary: a crash in one view shows a retry alert instead of a blank app.
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Alert, AlertTitle, Button } from '@mui/material';

interface Props { label?: string; children: ReactNode }

export class ErrorBoundary extends Component<Props, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(e: Error, info: ErrorInfo) { console.error('[Cancer Companion] section crashed:', e, info); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <Alert severity="error" role="alert"
        action={<Button color="inherit" size="small" onClick={() => this.setState({ err: null })}>Try again</Button>}>
        <AlertTitle>{(this.props.label || 'This section') + ' couldn’t load'}</AlertTitle>
        Your saved entries and reminders are safe. Try again, or switch to another section.
      </Alert>
    );
  }
}
