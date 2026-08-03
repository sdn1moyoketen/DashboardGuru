import { Edit, Trash2, User } from "lucide-react";
import { Guru } from "../../types";

interface GuruTableProps {
  guruList: Guru[];
  isAdmin: boolean;

  onEdit: (guru: Guru) => void;
  onDelete: (id: string) => void;
}

export default function GuruTable({
  guruList,
  isAdmin,
  onEdit,
  onDelete,
}: GuruTableProps) {
  if (guruList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <User className="w-16 h-16 mb-3 opacity-40" />

        <p className="text-lg font-semibold">
          Belum ada data guru
        </p>

        <p className="text-sm">
          Tambahkan guru baru untuk mulai mengelola data.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">

      <table className="w-full border-collapse">

        <thead>

          <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">

            <th className="py-3 px-4 text-center">
              No
            </th>

            <th className="py-3 px-4 text-left">
              Nama Guru
            </th>

            <th className="py-3 px-4 text-center">
              NIP
            </th>

            <th className="py-3 px-4 text-center">
              Mapel
            </th>

            <th className="py-3 px-4 text-center">
              Status
            </th>

            <th className="py-3 px-4 text-center">
              No HP
            </th>

            {isAdmin && (
              <th className="py-3 px-4 text-center">
                Aksi
              </th>
            )}

          </tr>

        </thead>

        <tbody className="divide-y divide-gray-100">

          {guruList.map((guru, index) => (

            <tr
              key={guru.id}
              className="hover:bg-gray-50 transition-colors"
            >

              <td className="py-3 px-4 text-center font-semibold">
                {index + 1}
              </td>

              <td className="py-3 px-4 font-semibold text-gray-800">
                {guru.nama}
              </td>

              <td className="py-3 px-4 text-center">
                {guru.nip || "-"}
              </td>

              <td className="py-3 px-4 text-center">
                {guru.mapel || "-"}
              </td>

              <td className="py-3 px-4 text-center">

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    guru.status === "ASN"
                      ? "bg-green-100 text-green-700"
                      : guru.status === "PPPK"
                      ? "bg-blue-100 text-blue-700"
                      : guru.status === "GTY"
                      ? "bg-purple-100 text-purple-700"
                      : guru.status === "GTT"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {guru.status}
                </span>

              </td>

              <td className="py-3 px-4 text-center">
                {guru.noHp || "-"}
              </td>

              {isAdmin && (

                <td className="py-3 px-4">

                  <div className="flex justify-center gap-2">

                    <button
                      onClick={() => onEdit(guru)}
                      className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onDelete(guru.id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                  </div>

                </td>

              )}

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}