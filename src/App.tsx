import { useState, useRef } from "react";
import evalandLogo from "@/imports/Evaland_logo.png";

type DocType = "Tax Declaration" | "Title" | "Deed of Sale" | "Survey Plan" | "Photo" | "Note" | "Other";

interface Document {
  id: string;
  name: string;
  type: DocType;
  note?: string;
  fileUrl?: string;
  fileKind: "image" | "pdf" | "note" | "file";
  uploadedAt: string;
  size?: string;
}

interface Client {
  id: string;
  name: string;
  contact?: string;
  propertyAddress?: string;
  createdAt: string;
  documents: Document[];
}

const INITIAL_CLIENTS: Client[] = [
  {
    id: "1",
    name: "Maria Santos",
    contact: "09171234567",
    propertyAddress: "Lot 12, Blk 4, Brgy. San Jose, Quezon City",
    createdAt: "2024-01-15",
    documents: [
      { id: "d1", name: "Tax Dec 2024 - Santos.pdf", type: "Tax Declaration", fileKind: "pdf", uploadedAt: "2024-01-15", size: "1.2 MB" },
      { id: "d2", name: "TCT No. T-12345.jpg", type: "Title", fileKind: "image", uploadedAt: "2024-01-15", size: "3.4 MB" },
      { id: "d3", name: "Property boundaries verified and consistent with on-site inspection.", type: "Note", fileKind: "note", uploadedAt: "2024-02-10" },
    ],
  },
  {
    id: "2",
    name: "Jose Reyes",
    contact: "09281234567",
    propertyAddress: "123 Maharlika St., Marikina City",
    createdAt: "2024-03-01",
    documents: [
      { id: "d4", name: "Tax Dec 2023 - Reyes.pdf", type: "Tax Declaration", fileKind: "pdf", uploadedAt: "2024-03-01", size: "980 KB" },
      { id: "d5", name: "Deed of Sale - Reyes.pdf", type: "Deed of Sale", fileKind: "pdf", uploadedAt: "2024-03-05", size: "2.1 MB" },
    ],
  },
  {
    id: "3",
    name: "Ana Villanueva",
    contact: "09391234567",
    propertyAddress: "Lot 8, Phase 2, BF Homes, Paranaque",
    createdAt: "2024-05-20",
    documents: [
      { id: "d6", name: "Survey Plan - Villanueva.pdf", type: "Survey Plan", fileKind: "pdf", uploadedAt: "2024-05-20", size: "4.7 MB" },
      { id: "d7", name: "Front view of property.jpg", type: "Photo", fileKind: "image", uploadedAt: "2024-05-21", size: "5.6 MB" },
      { id: "d8", name: "Title pending release from RD. Follow up scheduled June 2024.", type: "Note", fileKind: "note", uploadedAt: "2024-05-22" },
    ],
  },
];

const DOC_TYPES: DocType[] = ["Tax Declaration", "Title", "Deed of Sale", "Survey Plan", "Photo", "Note", "Other"];

const docTypeColor: Record<DocType, string> = {
  "Tax Declaration": "bg-amber-100 text-amber-800",
  "Title": "bg-emerald-100 text-emerald-800",
  "Deed of Sale": "bg-blue-100 text-blue-800",
  "Survey Plan": "bg-violet-100 text-violet-800",
  "Photo": "bg-red-100 text-red-700",
  "Note": "bg-slate-100 text-slate-600",
  "Other": "bg-gray-100 text-gray-700",
};

function FileIcon({ kind }: { kind: Document["fileKind"] }) {
  if (kind === "image") return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
  );
  if (kind === "note") return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
  );
  if (kind === "pdf") return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
  );
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
    </svg>
  );
}

function AddClientModal({ onClose, onAdd }: { onClose: () => void; onAdd: (c: Client) => void }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      id: Date.now().toString(),
      name: name.trim(),
      contact: contact.trim() || undefined,
      propertyAddress: address.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      documents: [],
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={submit}
        className="bg-white rounded-xl shadow-2xl border border-[#d0d9e3] p-8 w-full max-w-md mx-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#e8f5e9] flex items-center justify-center">
            <svg className="w-5 h-5 text-[#18a820]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-lg text-[#0d1f3c]">New Client</h2>
            <p className="text-xs text-[#5a6a7a]">Add a new property client record</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5a6a7a] uppercase tracking-wider mb-1">Full Name *</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Juan dela Cruz"
              className="w-full border border-[#d0d9e3] rounded-md px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18a820] placeholder:text-[#aab4be] text-[#0d1f3c]"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5a6a7a] uppercase tracking-wider mb-1">Contact Number</label>
            <input
              value={contact}
              onChange={e => setContact(e.target.value)}
              placeholder="09XX XXX XXXX"
              className="w-full border border-[#d0d9e3] rounded-md px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18a820] placeholder:text-[#aab4be] text-[#0d1f3c]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5a6a7a] uppercase tracking-wider mb-1">Property Address</label>
            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Lot, Block, Barangay, City"
              className="w-full border border-[#d0d9e3] rounded-md px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18a820] placeholder:text-[#aab4be] text-[#0d1f3c]"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-7">
          <button type="button" onClick={onClose} className="flex-1 border border-[#d0d9e3] rounded-md py-2.5 text-sm font-medium text-[#5a6a7a] hover:bg-[#eef1f4] transition-colors">
            Cancel
          </button>
          <button type="submit" className="flex-1 bg-[#18a820] text-white rounded-md py-2.5 text-sm font-semibold hover:bg-[#14911c] transition-colors shadow-sm">
            Add Client
          </button>
        </div>
      </form>
    </div>
  );
}

function AddDocModal({ onClose, onAdd }: { onClose: () => void; onAdd: (d: Document) => void }) {
  const [type, setType] = useState<DocType>("Tax Declaration");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [isNote, setIsNote] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (isNote) {
      if (!note.trim()) return;
      onAdd({ id: Date.now().toString(), name: note.trim(), type: "Note", fileKind: "note", uploadedAt: new Date().toISOString().slice(0, 10) });
    } else {
      if (!name.trim()) return;
      const ext = name.split(".").pop()?.toLowerCase() ?? "";
      const fileKind = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext) ? "image" : ext === "pdf" ? "pdf" : "file";
      onAdd({ id: Date.now().toString(), name: name.trim(), type, fileKind, uploadedAt: new Date().toISOString().slice(0, 10) });
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={submit}
        className="bg-white rounded-xl shadow-2xl border border-[#d0d9e3] p-8 w-full max-w-md mx-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#fdecea] flex items-center justify-center">
            <svg className="w-5 h-5 text-[#d91a1a]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m.75 12 3 3m0 0 3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-lg text-[#0d1f3c]">Add Document</h2>
            <p className="text-xs text-[#5a6a7a]">Upload a file or add a note</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button type="button" onClick={() => setIsNote(false)}
            className={`flex-1 py-2.5 rounded-md text-sm font-semibold border transition-colors ${!isNote ? "bg-[#0d1f3c] text-white border-[#0d1f3c]" : "border-[#d0d9e3] text-[#5a6a7a] hover:bg-[#eef1f4]"}`}>
            File / Photo
          </button>
          <button type="button" onClick={() => setIsNote(true)}
            className={`flex-1 py-2.5 rounded-md text-sm font-semibold border transition-colors ${isNote ? "bg-[#0d1f3c] text-white border-[#0d1f3c]" : "border-[#d0d9e3] text-[#5a6a7a] hover:bg-[#eef1f4]"}`}>
            Note
          </button>
        </div>

        {isNote ? (
          <div>
            <label className="block text-xs font-semibold text-[#5a6a7a] uppercase tracking-wider mb-1">Note Content *</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Type your note here..."
              rows={4}
              className="w-full border border-[#d0d9e3] rounded-md px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18a820] placeholder:text-[#aab4be] resize-none text-[#0d1f3c]"
              required
              autoFocus
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5a6a7a] uppercase tracking-wider mb-1">Document Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as DocType)}
                className="w-full border border-[#d0d9e3] rounded-md px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18a820] text-[#0d1f3c]"
              >
                {DOC_TYPES.filter(t => t !== "Note").map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5a6a7a] uppercase tracking-wider mb-1">File Name *</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Tax Dec 2024 - Santos.pdf"
                className="w-full border border-[#d0d9e3] rounded-md px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#18a820] placeholder:text-[#aab4be] text-[#0d1f3c]"
                required
                autoFocus
              />
            </div>
            <div
              className="border-2 border-dashed border-[#d0d9e3] rounded-lg p-6 text-center cursor-pointer hover:border-[#18a820] hover:bg-[#e8f5e9]/30 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" className="hidden" onChange={e => {
                const f = e.target.files?.[0];
                if (f) setName(f.name);
              }} />
              <svg className="w-8 h-8 mx-auto text-[#18a820] mb-2" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
              </svg>
              <p className="text-sm font-medium text-[#0d1f3c]">Click to upload a file</p>
              <p className="text-xs text-[#aab4be] mt-1">PDF, JPG, PNG, and more</p>
            </div>
          </div>
        )}

        <div className="flex gap-2 mt-7">
          <button type="button" onClick={onClose} className="flex-1 border border-[#d0d9e3] rounded-md py-2.5 text-sm font-medium text-[#5a6a7a] hover:bg-[#eef1f4] transition-colors">
            Cancel
          </button>
          <button type="submit" className="flex-1 bg-[#18a820] text-white rounded-md py-2.5 text-sm font-semibold hover:bg-[#14911c] transition-colors shadow-sm">
            Add
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>("1");
  const [showAddClient, setShowAddClient] = useState(false);
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [docFilter, setDocFilter] = useState<DocType | "All">("All");
  const [showMobileDetail, setShowMobileDetail] = useState(false);

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.propertyAddress ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const selected = clients.find(c => c.id === selectedId) ?? null;

  const visibleDocs = selected?.documents.filter(d =>
    docFilter === "All" || d.type === docFilter
  ) ?? [];

  function addClient(c: Client) {
    setClients(prev => [c, ...prev]);
    setSelectedId(c.id);
  }

  function addDoc(d: Document) {
    setClients(prev => prev.map(c => c.id === selectedId ? { ...c, documents: [d, ...c.documents] } : c));
  }

  function deleteDoc(docId: string) {
    setClients(prev => prev.map(c => c.id === selectedId ? { ...c, documents: c.documents.filter(d => d.id !== docId) } : c));
  }

  function deleteClient(clientId: string) {
    setClients(prev => prev.filter(c => c.id !== clientId));
    setSelectedId(prev => prev === clientId ? (clients.find(c => c.id !== clientId)?.id ?? null) : prev);
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "var(--background)" }}>
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-[#d0d9e3] bg-white shrink-0 shadow-sm">
        <img src={evalandLogo} alt="EVALANDS Property Services" className="h-12 object-contain" />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#e8f5e9] text-[#145217] rounded-full px-3 py-1 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#18a820] inline-block"></span>
            {clients.length} Clients
          </div>
          <div className="flex items-center gap-1.5 bg-[#fdecea] text-[#991212] rounded-full px-3 py-1 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d91a1a] inline-block"></span>
            {clients.reduce((s, c) => s + c.documents.length, 0)} Documents
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`w-72 shrink-0 flex flex-col border-r border-[#d0d9e3] bg-[#f4f6f8] ${showMobileDetail ? "hidden" : "flex"} md:flex`}>
          {/* Search */}
          <div className="p-4 border-b border-[#d0d9e3]">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5a6a7a]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 15.803a7.5 7.5 0 0 0 10.607 0Z" />
              </svg>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search client..."
                className="w-full pl-9 pr-3 py-2 rounded-md border border-[#d0d9e3] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#18a820] placeholder:text-[#aab4be]"
              />
            </div>
          </div>

          {/* Client list */}
          <div className="flex-1 overflow-y-auto py-2">
            {filtered.length === 0 && (
              <p className="text-center text-sm text-[#5a6a7a] mt-8 px-4">No clients found for "{search}"</p>
            )}
            {filtered.map(client => (
              <button
                key={client.id}
                onClick={() => { setSelectedId(client.id); setShowMobileDetail(true); }}
                className={`w-full text-left px-4 py-3 transition-colors border-b border-[#d0d9e3]/60 group ${selectedId === client.id ? "bg-[#e8f5e9] border-l-4 border-l-[#18a820]" : "hover:bg-white border-l-4 border-l-transparent"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex items-start gap-2.5">
                    <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white mt-0.5 ${selectedId === client.id ? "bg-[#18a820]" : "bg-[#0d1f3c]"}`}>
                      {client.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className={`font-semibold text-sm truncate ${selectedId === client.id ? "text-[#145217]" : "text-[#0d1f3c]"}`}>{client.name}</p>
                      {client.propertyAddress && (
                        <p className="text-xs text-[#5a6a7a] truncate mt-0.5">{client.propertyAddress}</p>
                      )}
                    </div>
                  </div>
                  <span className={`text-xs font-mono shrink-0 mt-1 font-medium ${selectedId === client.id ? "text-[#18a820]" : "text-[#aab4be]"}`}>{client.documents.length}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Add client */}
          <div className="p-4 border-t border-[#d0d9e3]">
            <button
              onClick={() => setShowAddClient(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#18a820] text-white py-2.5 rounded-md text-sm font-semibold hover:bg-[#14911c] transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Client
            </button>
          </div>
        </aside>

        {/* Main panel */}
        <main className={`flex-1 flex flex-col overflow-hidden ${!showMobileDetail ? "hidden" : "flex"} md:flex`}>
          {!selected ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 bg-[#f4f6f8]">
              <div className="w-20 h-20 rounded-2xl bg-[#e8f5e9] flex items-center justify-center mb-5 border-2 border-[#18a820]/20">
                <svg className="w-10 h-10 text-[#18a820]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              </div>
              <p className="font-bold text-xl text-[#0d1f3c]">Select a Client</p>
              <p className="text-sm text-[#5a6a7a] mt-1 max-w-xs">Choose a client from the list to view and manage their property documents</p>
            </div>
          ) : (
            <>
              {/* Client header */}
              <div className="px-6 py-5 border-b border-[#d0d9e3] bg-white shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <button
                      className="md:hidden p-1.5 rounded hover:bg-[#eef1f4] transition-colors mt-0.5"
                      onClick={() => setShowMobileDetail(false)}
                    >
                      <svg className="w-4 h-4 text-[#5a6a7a]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                      </svg>
                    </button>
                    <div className="w-12 h-12 rounded-full bg-[#0d1f3c] flex items-center justify-center shrink-0 text-white font-bold text-xl">
                      {selected.name.charAt(0)}
                    </div>
                    <div>
                      <h1 className="font-bold text-xl text-[#0d1f3c] leading-tight">{selected.name}</h1>
                      <div className="flex flex-wrap gap-3 mt-1">
                        {selected.contact && (
                          <span className="text-xs font-mono text-[#5a6a7a] flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg>
                            {selected.contact}
                          </span>
                        )}
                        {selected.propertyAddress && (
                          <span className="text-xs text-[#5a6a7a] flex items-center gap-1">
                            <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
                            {selected.propertyAddress}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-[#aab4be] mt-1">Client since {selected.createdAt}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setShowAddDoc(true)}
                      className="flex items-center gap-1.5 bg-[#18a820] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#14911c] transition-colors shadow-sm"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      Add Document
                    </button>
                    <button
                      onClick={() => { if (confirm(`Delete client "${selected.name}"?`)) deleteClient(selected.id); }}
                      className="p-2 rounded-md border border-[#d0d9e3] text-[#5a6a7a] hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                      title="Delete client"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Filter tabs */}
                <div className="flex gap-1.5 mt-4 flex-wrap">
                  {(["All", ...DOC_TYPES] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => setDocFilter(t as DocType | "All")}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${docFilter === t ? "bg-[#0d1f3c] text-white" : "bg-[#eef1f4] text-[#5a6a7a] hover:bg-[#d0d9e3]"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div className="flex-1 overflow-y-auto p-6 bg-[#f4f6f8]">
                {visibleDocs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <div className="w-14 h-14 rounded-xl bg-[#e8f5e9] flex items-center justify-center mb-3">
                      <svg className="w-7 h-7 text-[#18a820]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-[#0d1f3c]">No documents yet</p>
                    <p className="text-xs text-[#5a6a7a] mt-0.5">Start by adding a file or note</p>
                    <button onClick={() => setShowAddDoc(true)} className="mt-3 text-xs text-[#18a820] font-semibold underline underline-offset-2">
                      Add a document
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {visibleDocs.map(doc => (
                      <div
                        key={doc.id}
                        className="group flex items-start gap-4 bg-white border border-[#d0d9e3] rounded-lg px-4 py-3.5 hover:border-[#18a820]/40 hover:shadow-sm transition-all"
                      >
                        <div className={`mt-0.5 shrink-0 ${doc.fileKind === "image" ? "text-[#d91a1a]" : doc.fileKind === "note" ? "text-amber-500" : doc.fileKind === "pdf" ? "text-[#d91a1a]" : "text-[#18a820]"}`}>
                          <FileIcon kind={doc.fileKind} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${doc.fileKind === "note" ? "text-[#5a6a7a] italic" : "text-[#0d1f3c] font-semibold"} leading-snug`}>
                            {doc.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${docTypeColor[doc.type]}`}>{doc.type}</span>
                            <span className="text-xs font-mono text-[#aab4be]">{doc.uploadedAt}</span>
                            {doc.size && <span className="text-xs font-mono text-[#aab4be]">{doc.size}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteDoc(doc.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-50 hover:text-[#d91a1a] text-[#aab4be] transition-all shrink-0"
                          title="Remove"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Summary bar */}
              <div className="px-6 py-3 border-t border-[#d0d9e3] bg-white shrink-0 flex items-center gap-4 flex-wrap">
                {DOC_TYPES.map(t => {
                  const count = selected.documents.filter(d => d.type === t).length;
                  if (count === 0) return null;
                  return (
                    <span key={t} className="flex items-center gap-1.5 text-xs font-mono text-[#5a6a7a]">
                      <span className={`inline-block w-2 h-2 rounded-full ${docTypeColor[t].split(" ")[0]}`}></span>
                      {t}: <strong>{count}</strong>
                    </span>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>

      {showAddClient && <AddClientModal onClose={() => setShowAddClient(false)} onAdd={addClient} />}
      {showAddDoc && selected && <AddDocModal onClose={() => setShowAddDoc(false)} onAdd={addDoc} />}
    </div>
  );
}
