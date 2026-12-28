import { useCallback, useEffect, useState } from 'react';
import PageHero from '../components/PageHero';
import StateMessage from '../components/StateMessage';
import { getDesignTemplates } from '../utils/api';
import PhotoPlanner from './design/PhotoPlanner';
import TemplateDialog from './design/TemplateDialog';
import TemplateGrid from './design/TemplateGrid';
import { toLayout } from './design/layouts';
import './Design.css';

export default function Design() {
  const [state, setState] = useState({ status: 'loading', layouts: [], error: '' });
  const [chosen, setChosen] = useState(null);

  const load = useCallback(async () => {
    const result = await getDesignTemplates();
    setState(result.success
      ? { status: 'ready', layouts: result.templates.map(toLayout), error: '' }
      : { status: 'failed', layouts: [], error: result.error });
  }, []);
  useEffect(() => { load(); }, [load]);

  const { status, layouts, error } = state;
  return (
    <>
      <title>Garden design | Blooming Barrels</title>
      <PageHero photo="desert-path" position="50% 62%" title="See the garden before you dig." text="Pick a layout to build yourself, or ask our gardening team to build it." />

      <section className="bb-wrap layouts" aria-labelledby="layouts-title">
        <h2 id="layouts-title" className="layouts-title">Garden layouts</h2>
        {status === 'loading' && <StateMessage busy title="Fetching the layouts" />}
        {status === 'failed' && <StateMessage title="The layouts could not load" text={error} action={{ label: 'Try again', onClick: load }} />}
        {status === 'ready' && layouts.length === 0 && <StateMessage title="No layouts to show yet" text="New ones will appear here once they are ready." />}
        {layouts.length > 0 && <TemplateGrid layouts={layouts} onPick={setChosen} />}
      </section>

      <PhotoPlanner onPick={setChosen} />
      {chosen && <TemplateDialog key={chosen.id} layout={chosen} onClose={() => setChosen(null)} />}
    </>
  );
}
