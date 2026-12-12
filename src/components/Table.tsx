import type { ReactNode } from "react";

type TableColumn<T> = {
  header: string;
  accessor: keyof T | string;
  className?: string;
};

type TableProps<T> = {
  columns: TableColumn<T>[];
  data: T[];
  renderRow: (item: T) => ReactNode;
};

const Table = <T,>({ columns, data, renderRow }: TableProps<T>) => {
  return (
    <table className="mt-4 w-full">
      <thead>
        <tr className="text-left text-sm text-gray-500">
          {columns.map((column) => (
            <th
              key={String(column.accessor)}
              className={column.className}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{data.map((item) => renderRow(item))}</tbody>
    </table>
  );
};

export default Table;

