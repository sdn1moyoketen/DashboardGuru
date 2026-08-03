import { Guru } from "../../types";

interface GuruFormProps {

    guru: Partial<Guru>;

    setGuru: React.Dispatch<React.SetStateAction<Partial<Guru>>>;

    onSubmit: () => void;

    onCancel: () => void;

    editMode: boolean;

}

export default function GuruForm({

    guru,

    setGuru,

    onSubmit,

    onCancel,

    editMode,

}: GuruFormProps) {

    return (

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

            <h2 className="text-xl font-bold text-gray-800 mb-6">

                {editMode ? "Edit Guru" : "Tambah Guru Baru"}

            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Nama */}

                <div>

                    <label className="block text-sm font-semibold mb-2">

                        Nama Guru

                    </label>

                    <input

                        value={guru.nama ?? ""}

                        onChange={(e) =>
                            setGuru((prev) => ({
                                ...prev,
                                nama: e.target.value,
                            }))
                        }

                        className="w-full border rounded-xl px-4 py-3"

                        placeholder="Nama Guru"

                    />

                </div>

                {/* NIP */}

                <div>

                    <label className="block text-sm font-semibold mb-2">

                        NIP

                    </label>

                    <input

                        value={guru.nip ?? ""}

                        onChange={(e) =>
                            setGuru((prev) => ({
                                ...prev,
                                nip: e.target.value,
                            }))
                        }

                        className="w-full border rounded-xl px-4 py-3"

                        placeholder="NIP"

                    />

                </div>

                {/* NUPTK */}

                <div>

                    <label className="block text-sm font-semibold mb-2">

                        NUPTK

                    </label>

                    <input

                        value={guru.nuptk ?? ""}

                        onChange={(e) =>
                            setGuru((prev) => ({
                                ...prev,
                                nuptk: e.target.value,
                            }))
                        }

                        className="w-full border rounded-xl px-4 py-3"

                        placeholder="NUPTK"

                    />

                </div>

                {/* Mapel */}

                <div>

                    <label className="block text-sm font-semibold mb-2">

                        Mata Pelajaran

                    </label>

                    <input

                        value={guru.mapel ?? ""}

                        onChange={(e) =>
                            setGuru((prev) => ({
                                ...prev,
                                mapel: e.target.value,
                            }))
                        }

                        className="w-full border rounded-xl px-4 py-3"

                        placeholder="Mata Pelajaran"

                    />

                </div>

            </div>

            <div className="flex justify-end gap-3 mt-8">

                <button

                    onClick={onCancel}

                    className="px-5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200"

                >

                    Batal

                </button>

                <button

                    onClick={onSubmit}

                    className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"

                >

                    {editMode ? "Update Guru" : "Simpan Guru"}

                </button>

            </div>

        </div>

    );

}