import './AdminTable.css';

/**
 * A real table that turns into labelled rows when its container is narrow.
 * columns: [{ key, title, numeric, render(row) }]. The first column names the row. `actions(row)` returns buttons.
 * The explicit roles keep table semantics when the narrow layout changes `display`.
 */
export default function AdminTable({ caption, columns, rows, actions, busy = false, empty = 'Nothing here yet.' }) {
  if (rows.length === 0) return <p className="admin-table-empty">{empty}</p>;
  const [nameColumn, ...rest] = columns;
  const show = (column, row) => (column.render ? column.render(row) : row[column.key]);
  const cellClass = (column) => (column.numeric ? 'admin-cell admin-cell--number' : 'admin-cell');

  return (
    <div className="admin-table-wrap" aria-busy={busy}>
      <table className="admin-table" role="table">
        <caption className="visually-hidden">{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => (
              <th key={column.key} scope="col" role="columnheader" className={cellClass(column)}>{column.title}</th>
            ))}
            {actions && <th scope="col" role="columnheader" className="admin-cell"><span className="visually-hidden">Actions</span></th>}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row) => (
            <tr key={row.id} role="row">
              <th scope="row" role="rowheader" className="admin-cell admin-cell--name">{show(nameColumn, row)}</th>
              {rest.map((column) => (
                <td key={column.key} role="cell" className={cellClass(column)} data-label={column.title}>
                  <span>{show(column, row)}</span>
                </td>
              ))}
              {actions && <td role="cell" className="admin-cell admin-cell--actions"><div className="admin-row-actions">{actions(row)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
