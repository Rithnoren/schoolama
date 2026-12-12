import Icon from "@/components/Icon";

type TableSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

const TableSearch = ({ value, onChange }: TableSearchProps) => {
  return (
    <label className="flex w-full items-center gap-2 rounded-full bg-white px-3 py-2 ring-1 ring-gray-200 md:w-[220px]">
      <Icon name="search" className="h-4 w-4 shrink-0" />
      <input
        type="search"
        aria-label="Search teachers"
        placeholder="Search from table..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
      />
    </label>
  );
};

export default TableSearch;