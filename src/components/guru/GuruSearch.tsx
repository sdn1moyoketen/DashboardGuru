import { Search } from "lucide-react";

interface GuruSearchProps {
  search: string;
  setSearch: (value: string) => void;

  filterStatus: string;
  setFilterStatus: (value: string) => void;
}

const statusList = [
  "Semua",
  "ASN",
  "PPPK",
  "Honorer",
  "GTY",
  "GTT",
];

export default function GuruSearch({
  search,
  setSearch,
  filterStatus,
  setFilterStatus,
}: GuruSearchProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">

      {/* Search */}

      <div className="relative w-full sm:max-w-md">

        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama guru..."
          className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
        />

      </div>

      {/* Filter */}

      <div className="flex items-center gap-2 w-full sm:w-auto">

        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:inline">
          Status:
        </span>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full sm:w-40 px-3 py-2 rounded-xl border border-gray-200 focus:outline-none text-sm text-gray-900 bg-white"
        >
          {statusList.map((status) => (
            <option
              key={status}
              value={status}
            >
              {status}
            </option>
          ))}
        </select>

      </div>

    </div>
  );
}