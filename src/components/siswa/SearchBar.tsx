import { Search } from "lucide-react";

interface SearchBarProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;

    kelas: string;
    kelasList: string[];
    onKelasChange: (kelas: string) => void;
}

export default function SearchBar({
    searchTerm,
    onSearchChange,
    kelas,
    kelasList,
    onKelasChange,
}: SearchBarProps) {

    return (

        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">

            <div className="relative w-full md:w-80">

                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>

                <input
                    value={searchTerm}
                    onChange={(e)=>onSearchChange(e.target.value)}
                    placeholder="Cari nama siswa..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                />

            </div>

            <div className="flex items-center gap-3">

                <span className="text-sm font-semibold text-gray-500">
                    KELAS:
                </span>

                <select
                    value={kelas}
                    onChange={(e)=>onKelasChange(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-gray-200"
                >

                    {kelasList.map((k)=>(
                        <option key={k} value={k}>
                            {k}
                        </option>
                    ))}

                </select>

            </div>

        </div>

    );

}