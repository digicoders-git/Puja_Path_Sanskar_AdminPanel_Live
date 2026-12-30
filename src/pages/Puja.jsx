import { useEffect, useState, useRef, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  getAllPujas, createPuja, updatePuja,
  deletePuja, togglePuja, toggleTrendingPuja,
  getEnums, getAllPujaTypes, createPujaType
} from "../services/pujaService";
import { 
  FaEye, FaTrash, FaEdit, FaPlus, FaTimes, FaSearch, FaInbox,
  FaPray, FaFire, FaBookOpen, FaCheckCircle, FaFileAlt, FaStar, FaShoppingCart, FaCalendarAlt, FaPrayingHands, FaClock
} from "react-icons/fa";
import PujaCharts from "../components/PujaCharts";
import { getSpecColor, buildUniqueColorMap } from "../utils/specColor";

const THEME = "#E8621A";
const THEME_LIGHT = "#fff4ee";
const THEME_DARK = "#c9541a";

const EMPTY = { pujaName: "", pujaType: "", duration: "", description: "", whatIsIncluded: "", basePrice: 0, isTrending: false, shortDescription: "", benefits: "", requiredMaterials: "", auspiciousTime: "" };

const inputCls = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-orange-400 bg-white text-gray-700";
const labelCls = "block text-xs font-semibold text-gray-500 mb-1.5";

export default function PujaPage() {
  const { token } = useAuth();
  const [pujas, setPujas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enums, setEnums] = useState({});
  const [pujaTypes, setPujaTypes] = useState([]);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [typeSearch, setTypeSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [viewData, setViewData] = useState(null);
  const [search, setSearch] = useState("");
  const pujaTypeColorMap = useMemo(
    () => buildUniqueColorMap([
      ...pujaTypes.map((t) => (typeof t === "string" ? t : t?.name)),
      ...pujas.map((p) => p.pujaType),
    ]),
    [pujaTypes, pujas]
  );
  const [filterTrending, setFilterTrending] = useState(false);
  const [selectedFilterTypes, setSelectedFilterTypes] = useState([]);
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [filterTypeSearch, setFilterTypeSearch] = useState("");
  const filterDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target)) {
        setFilterDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pujaRes, enumRes, typesRes] = await Promise.allSettled([
        getAllPujas(token),
        getEnums(),
        getAllPujaTypes()
      ]);
      
      if (pujaRes.status === "fulfilled") {
        const data = pujaRes.value;
        setPujas(Array.isArray(data) ? data : data?.pujas || data?.data || []);
      } else {
        toast.error("Failed to fetch pujas");
      }

      if (enumRes.status === "fulfilled") {
        setEnums(enumRes.value || {});
      }

      if (typesRes.status === "fulfilled") {
        const typesData = typesRes.value;
        setPujaTypes(Array.isArray(typesData) ? typesData : typesData?.types || typesData?.data || []);
      }
    } catch (err) {
      toast.error("Failed to fetch pujas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => {
    setEditData(null); setForm(EMPTY); setImageFile(null); setShowModal(true);
  };

  const openEdit = (p) => {
    setEditData(p); setForm({ ...EMPTY, ...p }); setImageFile(null); setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleAddType = () => {
    setNewTypeName("");
    setShowTypeModal(true);
  };

  const handleSaveType = async (e) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    try {
      const res = await createPujaType(token, newTypeName.trim());
      if (res._id) {
        toast.success("New type added!");
        setPujaTypes([...pujaTypes, res]);
        setForm(prev => ({ ...prev, pujaType: res.name }));
        setShowTypeModal(false);
      } else {
        toast.error(res.message || "Failed to add type");
      }
    } catch (err) {
      toast.error("Error adding type");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append("image", imageFile);

    const res = editData ? await updatePuja(token, editData._id, fd) : await createPuja(token, fd);

    if (res._id || res.pujaName) {
      toast.success(editData ? "Puja updated!" : "Puja created!");
      setShowModal(false); fetchAll();
    } else {
      toast.error(res.message || "Something went wrong");
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    const res = await deletePuja(token, deleteId);
    if (res.message) { 
      toast.success("Puja deleted!"); 
      setPujas(pujas.filter(p => p._id !== deleteId));
      setDeleteId(null); 
    }
    else toast.error("Delete failed");
  };

  const handleToggle = async (id) => {
    const res = await togglePuja(token, id);
    if (res.message) { 
      toast.success(res.message); 
      setPujas(pujas.map(p => p._id === id ? { ...p, isActive: !p.isActive } : p));
    }
  };

  const handleTrendingToggle = async (id) => {
    const res = await toggleTrendingPuja(token, id);
    if (res.message) {
      toast.success(res.message);
      setPujas(pujas.map(p => p._id === id ? { ...p, isTrending: !p.isTrending } : p));
    }
  };

  const filtered = pujas.filter((p) => {
    if (filterTrending && !p.isTrending) return false;
    if (selectedFilterTypes.length > 0) {
      const selectedLower = selectedFilterTypes.map((s) => s.toLowerCase().trim());
      const pType = (p.pujaType || "").toLowerCase().trim();
      if (!selectedLower.includes("all") && !selectedLower.includes("all puja") && !selectedLower.includes(pType)) {
        return false;
      }
    }
    const q = search.toLowerCase();
    return (
      p.pujaName?.toLowerCase().includes(q) ||
      p.pujaType?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen p-3 sm:p-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Puja Services</h2>
          <p className="text-xs text-gray-400 mt-0.5">Manage all puja offerings</p>
        </div>
        <button onClick={openCreate} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-md flex items-center gap-2"
          style={{ backgroundColor: THEME }}>
          <FaPlus className="text-xs" /> Add Puja
        </button>
      </div>

      {/* Charts */}
      {!loading && pujas.length > 0 && <PujaCharts pujas={pujas} />}

      {/* Search */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-sm" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by puja name, type, description..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none bg-white text-gray-700"
            onFocus={(e) => e.target.style.borderColor = THEME}
            onBlur={(e) => e.target.style.borderColor = "#e5e7eb"} />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
              <FaTimes className="text-xs" />
            </button>
          )}
        </div>
        <div ref={filterDropdownRef} className="relative sm:w-64">
          <button
            type="button"
            onClick={() => setFilterDropdownOpen((o) => !o)}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold border bg-white text-left flex items-center justify-between transition-colors"
            style={{
              borderColor: selectedFilterTypes.length > 0 ? THEME : "#e5e7eb",
              color: selectedFilterTypes.length > 0 ? THEME : "#6b7280",
              backgroundColor: selectedFilterTypes.length > 0 ? THEME_LIGHT : "white",
            }}
          >
            <span className="truncate pr-2">
              {selectedFilterTypes.length > 0
                ? `Specialization (${selectedFilterTypes.length})`
                : "Filter by Specialization"}
            </span>
            <span className="text-xs flex-shrink-0">▾</span>
          </button>

          {filterDropdownOpen && (
            <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
              <div className="p-2 border-b border-gray-100 flex items-center gap-2">
                <input
                  type="text"
                  value={filterTypeSearch}
                  onChange={(e) => setFilterTypeSearch(e.target.value)}
                  placeholder="Search specialization..."
                  autoFocus
                  className="flex-1 px-2.5 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400"
                />
                <button
                  type="button"
                  onClick={() => setFilterDropdownOpen(false)}
                  className="px-2.5 py-1.5 rounded-lg text-white text-xs font-bold"
                  style={{ backgroundColor: THEME }}
                >
                  Done
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto divide-y divide-gray-50">
                {(() => {
                  const typeNames = Array.from(
                    new Set(
                      pujaTypes
                        .map((t) => t.name)
                        .filter((n) => n && n.toLowerCase() !== "all puja" && n.toLowerCase() !== "all")
                    )
                  );
                  const filteredTypeNames = typeNames.filter((n) =>
                    n.toLowerCase().includes(filterTypeSearch.toLowerCase())
                  );
                  const allSelected =
                    typeNames.length > 0 && typeNames.every((n) => selectedFilterTypes.includes(n));

                  return (
                    <>
                      {!filterTypeSearch.trim() && (
                        <button
                          type="button"
                          onClick={() => setSelectedFilterTypes(allSelected ? [] : typeNames)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-left hover:bg-orange-50 ${
                            allSelected || selectedFilterTypes.length === 0 ? "text-[#e8621a]" : "text-gray-700"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                              allSelected ? "bg-[#e8621a] text-white" : "bg-gray-200 text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                          ALL
                        </button>
                      )}
                      {filteredTypeNames.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-gray-400">No specializations found</div>
                      ) : (
                        filteredTypeNames.map((name) => {
                          const isSelected = selectedFilterTypes.includes(name);
                          return (
                            <button
                              key={name}
                              type="button"
                              onClick={() =>
                                setSelectedFilterTypes((prev) =>
                                  isSelected ? prev.filter((v) => v !== name) : [...prev, name]
                                )
                              }
                              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left hover:bg-orange-50 ${
                                isSelected ? "bg-orange-50/60 text-[#e8621a]" : "text-gray-700"
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                                  isSelected ? "bg-[#e8621a] text-white" : "bg-gray-200 text-transparent"
                                }`}
                              >
                                ✓
                              </span>
                              <span>{name}</span>
                            </button>
                          );
                        })
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
        <button 
          onClick={() => setFilterTrending(!filterTrending)}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors whitespace-nowrap flex items-center justify-center gap-1.5`}
          style={{ 
            backgroundColor: filterTrending ? THEME_LIGHT : "white",
            borderColor: filterTrending ? THEME : "#e5e7eb",
            color: filterTrending ? THEME : "#6b7280"
          }}
        >
          <FaFire className={filterTrending ? "text-orange-500" : "text-gray-400"} /> Trending {filterTrending && "Only"}
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-32">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2" style={{ borderColor: THEME }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-gray-300">
          <FaInbox className="text-6xl mb-4" />
          <p className="text-base font-medium text-gray-400">{search ? "No results found" : "No pujas found"}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: `linear-gradient(135deg, ${THEME}, ${THEME_DARK})` }}>
                {["#", "Image", "Puja Name", "Type", "Price", "Duration", "Trending", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-bold text-white whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p._id} className="border-t border-gray-50 hover:bg-orange-50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0 bg-orange-50 flex items-center justify-center text-orange-500">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.pujaName}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement.innerHTML = '<span class="text-orange-500 text-base">🙏</span>';
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FaPrayingHands className="text-base" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-800 whitespace-nowrap">{p.pujaName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-bold text-white shadow-sm"
                      style={{
                        backgroundColor:
                          pujaTypeColorMap[String(p.pujaType || "").toLowerCase().trim()] ||
                          getSpecColor(p.pujaType),
                      }}
                    >
                      {p.pujaType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-orange-600 font-bold whitespace-nowrap">₹{p.basePrice || 0}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{p.duration}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button onClick={() => handleTrendingToggle(p._id)}
                      className="px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1"
                      style={{ backgroundColor: p.isTrending ? "#eab30820" : "#9ca3af20", color: p.isTrending ? "#eab308" : "#6b7280" }}>
                      {p.isTrending && <FaFire className="text-xs" />} {p.isTrending ? "Trending" : "Normal"}
                    </button>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button onClick={() => handleToggle(p._id)}
                      className="px-3 py-1 rounded-full text-xs font-bold transition-all"
                      style={{ backgroundColor: p.isActive ? "#16a34a20" : "#dc262620", color: p.isActive ? "#16a34a" : "#dc2626" }}>
                      {p.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex gap-1.5">
                      <button onClick={() => setViewData(p)} title="View"
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                        style={{ backgroundColor: THEME_LIGHT, color: THEME }}>
                        <FaEye className="text-sm" />
                      </button>
                      <button onClick={() => openEdit(p)} title="Edit"
                        className="w-8 h-8 rounded-lg flex items-center justify-center border transition-all hover:scale-110"
                        style={{ borderColor: "#f97316", color: "#f97316", backgroundColor: "#fff7ed" }}>
                        <FaEdit className="text-sm" />
                      </button>
                      <button onClick={() => setDeleteId(p._id)} title="Delete"
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                        style={{ backgroundColor: "#fef2f2", color: "#ef4444" }}>
                        <FaTrash className="text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 flex items-center justify-between flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${THEME}, ${THEME_DARK})` }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white">
                  <span className="text-base">{editData ? <FaEdit /> : <FaPlus />}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{editData ? "Edit Puja" : "Add New Puja"}</h3>
                  <p className="text-xs text-white/70">{editData ? "Update puja details" : "Fill in puja information"}</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/20 transition-all"
                style={{ color: "#fff" }}>
                <FaTimes className="text-sm" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-5 py-4">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Puja Name *</label>
                    <input name="pujaName" value={form.pujaName} onChange={handleChange} required
                      placeholder="e.g. Satyanarayan Katha" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Base Price (₹) *</label>
                    <input type="text" name="basePrice" value={form.basePrice} onChange={handleChange} required
                      placeholder="e.g. 2100" className={inputCls} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <label className={labelCls}>Puja Type *</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <button
                          type="button"
                          onClick={() => setTypeDropdownOpen((o) => !o)}
                          className={`${inputCls} text-left flex items-center justify-between`}
                        >
                          <span className={form.pujaType ? "text-gray-800" : "text-gray-400"}>
                            {form.pujaType || "Select Type"}
                          </span>
                          <span className="text-gray-400 text-xs">▾</span>
                        </button>
                        {/* Hidden required input for native form validation */}
                        <input
                          type="text"
                          value={form.pujaType}
                          onChange={() => {}}
                          required
                          tabIndex={-1}
                          className="sr-only"
                        />
                        {typeDropdownOpen && (
                          <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                            <div className="p-2 border-b border-gray-100">
                              <input
                                type="text"
                                value={typeSearch}
                                onChange={(e) => setTypeSearch(e.target.value)}
                                placeholder="Search type..."
                                autoFocus
                                className="w-full px-2.5 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400"
                              />
                            </div>
                            <div className="max-h-44 overflow-y-auto">
                              {(() => {
                                const filteredTypes = pujaTypes.filter((t) =>
                                  (t.name || "").toLowerCase().includes(typeSearch.toLowerCase())
                                );
                                if (filteredTypes.length === 0) {
                                  return <div className="px-3 py-2 text-xs text-gray-400">No matching type</div>;
                                }
                                return filteredTypes.map((t) => (
                                  <button
                                    key={t._id}
                                    type="button"
                                    onClick={() => {
                                      setForm((prev) => ({ ...prev, pujaType: t.name }));
                                      setTypeDropdownOpen(false);
                                      setTypeSearch("");
                                    }}
                                    className={`w-full text-left px-3 py-2 text-xs hover:bg-orange-50 transition-colors ${
                                      form.pujaType === t.name ? "bg-orange-50 font-bold text-[#e8621a]" : "text-gray-700"
                                    }`}
                                  >
                                    {t.name}
                                  </button>
                                ));
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                      <button type="button" onClick={handleAddType} title="Add New Type"
                        className="px-3 rounded-xl bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors">
                        <FaPlus className="text-xs" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Duration *</label>
                    <input name="duration" value={form.duration} onChange={handleChange} required
                      placeholder="e.g. 2-3 Hours" className={inputCls} />
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <input type="checkbox" id="isTrending" name="isTrending" checked={form.isTrending} onChange={handleChange} className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500" />
                  <label htmlFor="isTrending" className="text-sm font-semibold text-gray-700 cursor-pointer flex items-center gap-1">
                    Mark as Trending <FaFire className="text-orange-500 text-xs" />
                  </label>
                </div>

                <div>
                  <label className={labelCls}>Description *</label>
                  <textarea name="description" value={form.description} onChange={handleChange} required rows={3}
                    placeholder="A sacred Hindu ceremony..."
                    className={inputCls + " resize-none"} />
                </div>

                <div>
                  <label className={labelCls}>What's Included *</label>
                  <textarea name="whatIsIncluded" value={form.whatIsIncluded} onChange={handleChange} required rows={2}
                    placeholder="Pandit Ji, Samagri Kit..."
                    className={inputCls + " resize-none"} />
                </div>

                <div>
                  <label className={labelCls}>Short Description (Subtitle)</label>
                  <textarea name="shortDescription" value={form.shortDescription} onChange={handleChange} rows={2}
                    placeholder="e.g. पितरों की शांति हेतु किया जाने वाला संस्कार।"
                    className={inputCls + " resize-none"} />
                </div>
                <div>
                  <label className={labelCls}>Benefits (लाभ)</label>
                  <textarea name="benefits" value={form.benefits} onChange={handleChange} rows={2}
                    placeholder="e.g. सुख और समृद्धि की प्राप्ति, मनोकामना पूर्ति"
                    className={inputCls + " resize-none"} />
                </div>
                <div>
                  <label className={labelCls}>Required Materials (आवश्यक सामग्री)</label>
                  <textarea name="requiredMaterials" value={form.requiredMaterials} onChange={handleChange} rows={2}
                    placeholder="e.g. पूजा सामग्री, फूल, फल, धूप, दीप"
                    className={inputCls + " resize-none"} />
                </div>
                <div>
                  <label className={labelCls}>Auspicious Time (शुभ मुहूर्त)</label>
                  <input name="auspiciousTime" value={form.auspiciousTime} onChange={handleChange}
                    placeholder="e.g. शुभ मुहूर्त देखकर" className={inputCls} />
                </div>

                <div>
                  <label className={labelCls}>Puja Image</label>
                  <div className="border-2 border-dashed rounded-xl p-3 bg-gray-50 hover:bg-white transition-colors"
                    style={{ borderColor: imageFile ? THEME : "#e5e7eb" }}>
                    {(imageFile || (editData && editData.image)) && (
                      <img
                        src={imageFile ? URL.createObjectURL(imageFile) : editData.image}
                        className="w-full h-28 rounded-lg object-cover mb-2 border border-orange-100" />
                    )}
                    <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={(e) => setImageFile(e.target.files[0])}
                      className="w-full text-xs text-gray-500" />
                    {imageFile
                      ? <p className="text-xs text-green-600 mt-1 font-semibold flex items-center gap-1"><FaCheckCircle /> {imageFile.name}</p>
                      : <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP — Max 5MB</p>
                    }
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 mt-4 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm border border-gray-200 text-gray-500 hover:bg-gray-50 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-[2] py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-50 transition-all"
                  style={{ backgroundColor: THEME }}>
                  {submitting ? "Saving..." : editData ? "Update Puja" : "Create Puja"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {viewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="relative flex-shrink-0" style={{ background: `linear-gradient(135deg, ${THEME}, ${THEME_DARK})` }}>
              <div className="px-5 pt-5 pb-8">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white/30 flex-shrink-0 bg-white/20 flex items-center justify-center text-white">
                      {viewData.image
                        ? <img src={viewData.image} className="w-full h-full object-cover" />
                        : <FaPrayingHands className="text-2xl" />}
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white">{viewData.pujaName}</h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white/20 text-white">{viewData.pujaType}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white/20 text-white flex items-center gap-1"><FaClock className="text-[10px]" /> {viewData.duration}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${viewData.isActive ? "bg-green-400/30 text-green-100" : "bg-red-400/30 text-red-100"}`}>
                          {viewData.isActive ? "Active" : "Inactive"}
                        </span>
                        {viewData.isTrending && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-400/30 text-orange-100 flex items-center gap-1">
                            <FaFire className="text-[10px]" /> Trending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setViewData(null)} className="text-white text-xl">✕</button>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-4 bg-white rounded-t-2xl" />
            </div>
            <div className="overflow-y-auto flex-1 px-5 pb-5 space-y-4">
              <div>
                <p className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: THEME }}>
                  <FaBookOpen className="text-xs" /> Description
                </p>
                <p className="text-sm text-gray-600 leading-relaxed p-3 rounded-xl bg-gray-50">{viewData.description}</p>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: THEME }}>
                  <FaCheckCircle className="text-xs" /> What's Included
                </p>
                <p className="text-sm text-gray-600 p-3 rounded-xl bg-gray-50">{viewData.whatIsIncluded}</p>
              </div>
              {viewData.shortDescription && (
                <div>
                  <p className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: THEME }}>
                    <FaFileAlt className="text-xs" /> Short Description
                  </p>
                  <p className="text-sm text-gray-600 p-3 rounded-xl bg-gray-50">{viewData.shortDescription}</p>
                </div>
              )}
              {viewData.benefits && (
                <div>
                  <p className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: THEME }}>
                    <FaStar className="text-xs" /> Benefits
                  </p>
                  <p className="text-sm text-gray-600 p-3 rounded-xl bg-gray-50 whitespace-pre-wrap">{viewData.benefits}</p>
                </div>
              )}
              {viewData.requiredMaterials && (
                <div>
                  <p className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: THEME }}>
                    <FaShoppingCart className="text-xs" /> Required Materials
                  </p>
                  <p className="text-sm text-gray-600 p-3 rounded-xl bg-gray-50 whitespace-pre-wrap">{viewData.requiredMaterials}</p>
                </div>
              )}
              {viewData.auspiciousTime && (
                <div>
                  <p className="text-xs font-black uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: THEME }}>
                    <FaCalendarAlt className="text-xs" /> Auspicious Time
                  </p>
                  <p className="text-sm text-gray-600 p-3 rounded-xl bg-gray-50">{viewData.auspiciousTime}</p>
                </div>
              )}
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex-shrink-0">
              <button onClick={() => setViewData(null)}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-white"
                style={{ backgroundColor: THEME }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <FaTrash className="text-2xl text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Delete Puja?</h3>
            <p className="text-sm text-gray-400 mb-5">Yeh action undo nahi hoga.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl font-bold text-sm text-white bg-red-500 hover:bg-red-600">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl font-bold text-sm border border-gray-200 text-gray-500">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* TYPE MODAL */}
      {showTypeModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-5 py-4 flex items-center justify-between"
              style={{ background: `linear-gradient(135deg, ${THEME}, ${THEME_DARK})` }}>
              <h3 className="text-sm font-bold text-white">Add Puja Type</h3>
              <button onClick={() => setShowTypeModal(false)} className="text-white/80 hover:text-white">
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleSaveType} className="p-5">
              <label className={labelCls}>Type Name *</label>
              <input 
                autoFocus
                value={newTypeName} 
                onChange={(e) => setNewTypeName(e.target.value)}
                placeholder="e.g. Wedding, Havan"
                className={inputCls + " mb-4"}
                required
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowTypeModal(false)}
                  className="flex-1 py-2 rounded-xl text-sm font-bold border border-gray-200 text-gray-500 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-[2] py-2 rounded-xl text-sm font-bold text-white shadow-md transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: THEME }}>
                  Save Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
