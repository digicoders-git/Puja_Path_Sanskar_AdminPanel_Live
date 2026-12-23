import { useState, useEffect } from "react";
import { FaPlus, FaTrash, FaSearch, FaLayerGroup } from "react-icons/fa";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getAllPujaTypes, createPujaType, deletePujaType } from "../services/pujaService";

export default function SpecializationsPage() {
  const { token } = useAuth();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const data = await getAllPujaTypes();
      setTypes(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to fetch specializations");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Please enter specialization name");
      return;
    }
    setSubmitting(true);
    try {
      const res = await createPujaType(token, trimmed);
      if (res && res._id) {
        toast.success("Specialization added successfully");
        setName("");
        fetchTypes();
      } else {
        toast.error(res?.message || "Failed to add specialization");
      }
    } catch {
      toast.error("Error adding specialization");
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    try {
      await deletePujaType(token, id);
      toast.success("Specialization deleted");
      setDeleteId(null);
      fetchTypes();
    } catch {
      toast.error("Failed to delete specialization");
    }
  };

  const filtered = types.filter((t) =>
    (t.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FaLayerGroup className="text-[#e8621a]" /> Specializations (Puja Types)
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage specializations used in Puja Type dropdown & Pandit Specializations
          </p>
        </div>
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter new specialization (e.g. Anushthan, Griha Pravesh, Rudrabhishek)..."
          className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#e8621a]"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 bg-[#e8621a] hover:bg-[#c9541a] text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          <FaPlus size={12} /> {submitting ? "Adding..." : "Add Specialization"}
        </button>
      </form>

      {/* List & Search */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-gray-700">
            All Specializations ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search specialization..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#e8621a]"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">No specializations found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-bold uppercase text-gray-400">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Specialization Name</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm">
                {filtered.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="py-3 px-4 text-gray-400 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-gray-800">{item.name}</td>
                    <td className="py-3 px-4 text-right">
                      {deleteId === item._id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="px-2.5 py-1 bg-red-600 text-white text-xs rounded-lg font-semibold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteId(null)}
                            className="px-2.5 py-1 bg-gray-200 text-gray-700 text-xs rounded-lg font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteId(item._id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <FaTrash size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
