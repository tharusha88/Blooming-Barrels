import Photo from '../../components/Photo';

export default function TemplateGrid({ layouts, onPick }) {
  return (
    <ul className="layouts-grid">
      {layouts.map((layout, index) => (
        <li key={layout.id}>
          <button type="button" className="layout" onClick={() => onPick(layout)}>
            <span className="layout-frame"><Photo src={layout.photo} srcSet={layout.photoSizes} sizes={index === 0 ? '100vw' : '(min-width: 40rem) 50vw, 100vw'} /></span>
            <span className="layout-name">{layout.title}</span>
            <span className="layout-facts">{layout.facts.slice(0, 3).map(([, value]) => value).join(', ')}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
