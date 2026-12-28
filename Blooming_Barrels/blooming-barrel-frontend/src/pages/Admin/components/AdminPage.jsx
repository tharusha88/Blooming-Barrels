import './AdminPage.css';

/** The heading of a working page: what it is, and the one or two things you can do from it. */
export default function AdminPage({ title, intro, actions, children }) {
  return (
    <>
      <title>{`${title} | Blooming Barrels`}</title>
      <header className="admin-head">
        <div>
          <h1 className="admin-title">{title}</h1>
          {intro && <p className="admin-intro">{intro}</p>}
        </div>
        {actions && <div className="admin-head-actions">{actions}</div>}
      </header>
      {children}
    </>
  );
}
