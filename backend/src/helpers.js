// generic CRUD helper: table, pk, columns
export function crudRoutes(app, base, table, pk, cols, { search, orderBy, guards } = {}) {
  const colList = cols.map(c => c.c).join(',');
  const where = search ? `where upper(concat_ws(' ', ${search.map(c=>`nvl(${c}::varchar2,'')`).join(',')})) like upper('%'||:q||'%')` : '';
}
