import StateMessage from '../../../components/StateMessage';
import AdminNotice from './AdminNotice';

/** Shows a useRequest result: loading, failed with a way to retry, or `children(data)`. */
export default function RequestState({ request, loading, failed, children }) {
  const { data, error, reload } = request;
  if (data) {
    return (
      <>
        {error && <AdminNotice tone="error">This could not be refreshed, so it may be out of date. {error}</AdminNotice>}
        {children(data)}
      </>
    );
  }
  if (request.loading) return <StateMessage busy title={loading} />;
  return <StateMessage title={failed} text={error} action={{ label: 'Try again', onClick: reload }} />;
}
