import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Users, 
  Car, 
  Wrench, 
  Bell, 
  DollarSign, 
  FileText, 
  Settings, 
  Plus, 
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  Calendar,
  ChevronDown,
  MessageCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// --- Helpers ---
const apiFetch = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type");
  
  if (!response.ok) {
    const text = await response.text();
    console.error(`API Error [${response.status}] ${url}:`, text);
    throw new Error(`Erro na API: ${response.status}`);
  }

  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }
  
  const text = await response.text();
  console.error(`Expected JSON but got ${contentType} from ${url}:`, text.substring(0, 100));
  throw new Error("Resposta do servidor não é JSON");
};

// --- Types ---
interface Stats {
  clients: number;
  vehicles: number;
  services: number;
  reminders: number;
}

interface Log {
  id: number;
  action: string;
  description: string;
  user_name: string;
  created_at: string;
}

interface Service {
  id: number;
  client_name: string;
  brand: string;
  model: string;
  service_name: string;
  service_date: string;
  value: number;
}

interface Reminder {
  id: number;
  client_name: string;
  brand: string;
  model: string;
  scheduled_date: string;
}

// --- Components ---

const DateFilter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Este mês");

  const options = [
    "Hoje",
    "Ontem",
    "Últimos 7 dias",
    "Últimos 15 dias",
    "Este mês",
    "Mês passado",
    "Personalizado",
    "Máximo"
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium text-slate-700 transition-colors"
      >
        <Calendar size={16} className="text-slate-500" />
        <span>{selected}</span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-20"
            >
              {options.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setSelected(option);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                    selected === option 
                      ? "bg-emerald-50 text-emerald-600 font-semibold" 
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {option}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
    <p className="text-slate-500 text-sm font-medium">{label}</p>
    <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
  </div>
);

const Dashboard = ({ stats, recentData }: { stats: Stats | null, recentData: any }) => {
  const [activeTab, setActiveTab] = useState("servicos");

  return (
    <div className="space-y-8">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Clientes" value={stats?.clients || 0} icon={Users} color="bg-blue-500" />
        <StatCard label="Veículos" value={stats?.vehicles || 0} icon={Car} color="bg-indigo-500" />
        <StatCard label="Serviços" value={stats?.services || 0} icon={Wrench} color="bg-emerald-500" />
        <StatCard label="Lembretes" value={stats?.reminders || 0} icon={Bell} color="bg-amber-500" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="flex border-b border-slate-100">
              <button 
                onClick={() => setActiveTab("servicos")}
                className={`px-6 py-4 font-medium text-sm transition-all ${activeTab === "servicos" ? "text-emerald-600 border-b-2 border-emerald-600" : "text-slate-500 hover:text-slate-900"}`}
              >
                Aba Serviços
              </button>
              <button 
                onClick={() => setActiveTab("lembretes")}
                className={`px-6 py-4 font-medium text-sm transition-all ${activeTab === "lembretes" ? "text-emerald-600 border-b-2 border-emerald-600" : "text-slate-500 hover:text-slate-900"}`}
              >
                Aba Lembretes
              </button>
            </div>
            
            <div className="p-6">
              {activeTab === "servicos" ? (
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-900">Serviços Recentes</h4>
                  <div className="divide-y divide-slate-50">
                    {recentData?.services?.map((s: Service) => (
                      <div key={s.id} className="py-4 flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <Wrench size={18} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{s.client_name}</p>
                            <p className="text-xs text-slate-500">{s.brand} {s.model} • {s.service_name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">{new Date(s.service_date).toLocaleDateString()}</p>
                          <p className="text-xs text-slate-400">Finalizado</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-900">Próximos Lembretes</h4>
                  <div className="divide-y divide-slate-50">
                    {recentData?.reminders?.map((r: Reminder) => (
                      <div key={r.id} className="py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                            <Bell size={18} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{r.client_name}</p>
                            <p className="text-xs text-slate-500">{r.brand} {r.model}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">{new Date(r.scheduled_date).toLocaleDateString()}</p>
                          <p className="text-xs text-amber-500">Agendado</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h4 className="font-bold text-slate-900 mb-6">Atividade do Sistema</h4>
          <div className="space-y-6">
            {recentData?.logs?.map((log: Log) => (
              <div key={log.id} className="flex gap-4">
                <div className="relative">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2" />
                  <div className="absolute top-4 bottom-0 left-1 w-px bg-slate-100" />
                </div>
                <div>
                  <p className="text-sm text-slate-900">
                    <span className="font-semibold">{log.user_name || "Sistema"}</span> {log.action}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{log.description}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(log.created_at).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const RevenuePage = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiFetch("/api/revenue").then(setData);
  }, []);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Receita Total</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">R$ {data?.total_revenue?.toFixed(2) || "0,00"}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Ticket Médio</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">R$ {data?.average_ticket?.toFixed(2) || "0,00"}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Total de Serviços</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{data?.total_services || 0}</h3>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h4 className="font-bold text-slate-900 mb-6">Receita por Tipo de Serviço</h4>
        <div className="space-y-4">
          {data?.byType?.map((item: any) => (
            <div key={item.name} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <span className="font-medium text-slate-700">{item.name}</span>
              <span className="font-bold text-slate-900">R$ {item.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ClientsPage = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", whatsapp: "", email: "", observations: "" });

  const [isSaving, setIsSaving] = useState(false);

  const fetchClients = () => {
    console.log("Fetching clients...");
    return apiFetch("/api/clients")
      .then(data => {
        console.log("Clients received:", data);
        setClients(data);
      })
      .catch(err => console.error("Erro ao buscar clientes:", err));
  };
  useEffect(() => { fetchClients(); }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (isSaving) return;
    
    setIsSaving(true);
    const dataToSend = { ...formData, whatsapp: formData.whatsapp || formData.phone };
    try {
      await apiFetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend)
      });
      
      setShowModal(false);
      setFormData({ name: "", phone: "", whatsapp: "", email: "", observations: "" });
      await fetchClients();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Clientes</h2>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              placeholder="Buscar clientes..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Plus size={20} /> Novo Cliente
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Nome</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Telefone</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Desde</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredClients.map(c => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{c.name}</td>
                <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                <td className="px-6 py-4 text-slate-600">{c.email || "-"}</td>
                <td className="px-6 py-4 text-slate-500 text-sm">
                  {new Date(c.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-emerald-600"><ChevronRight size={20} /></button>
                </td>
              </tr>
            ))}
            {filteredClients.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                  Nenhum cliente encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Cadastrar Cliente</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Nome Completo</label>
                <input 
                  placeholder="Ex: João Silva" 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Telefone</label>
                  <input 
                    placeholder="(11) 99999-9999" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">WhatsApp</label>
                  <input 
                    placeholder="Opcional" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Email</label>
                <input 
                  placeholder="cliente@email.com" 
                  type="email"
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50" disabled={isSaving}>Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2" disabled={isSaving}>
                  {isSaving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ client_id: "", brand: "", model: "", year: "", plate: "", current_km: "" });

  const fetchVehicles = () => apiFetch("/api/vehicles").then(setVehicles);
  const fetchClients = () => apiFetch("/api/clients").then(setClients);

  useEffect(() => {
    fetchVehicles();
    fetchClients();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    await apiFetch("/api/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        client_id: parseInt(formData.client_id),
        year: parseInt(formData.year),
        current_km: parseInt(formData.current_km)
      })
    });
    setShowModal(false);
    setFormData({ client_id: "", brand: "", model: "", year: "", plate: "", current_km: "" });
    fetchVehicles();
  };

  const filteredVehicles = vehicles.filter(v => 
    v.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.client_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Veículos</h2>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              placeholder="Buscar veículos..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Plus size={20} /> Novo Veículo
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Veículo</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Placa</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Proprietário</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">KM Atual</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredVehicles.map(v => (
              <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-900">{v.brand} {v.model}</p>
                  <p className="text-xs text-slate-500">{v.year}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-slate-100 rounded text-xs font-mono font-bold text-slate-700 uppercase">{v.plate}</span>
                </td>
                <td className="px-6 py-4 text-slate-600">{v.client_name}</td>
                <td className="px-6 py-4 text-slate-600">{v.current_km.toLocaleString()} km</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-emerald-600"><ChevronRight size={20} /></button>
                </td>
              </tr>
            ))}
            {filteredVehicles.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                  Nenhum veículo encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Cadastrar Veículo</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Proprietário</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  value={formData.client_id} onChange={e => setFormData({...formData, client_id: e.target.value})}
                  required
                >
                  <option value="">Selecione um cliente</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Marca</label>
                  <input 
                    placeholder="Ex: Honda" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Modelo</label>
                  <input 
                    placeholder="Ex: Civic" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Ano</label>
                  <input 
                    placeholder="Ex: 2020" 
                    type="number"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Placa</label>
                  <input 
                    placeholder="ABC-1234" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                    value={formData.plate} onChange={e => setFormData({...formData, plate: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Quilometragem Atual</label>
                <input 
                  placeholder="Ex: 45000" 
                  type="number"
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.current_km} onChange={e => setFormData({...formData, current_km: e.target.value})}
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ServicesPage = () => {
  const [services, setServices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ 
    client_id: "", 
    vehicle_id: "", 
    service_type: "", 
    description: "", 
    mileage: "", 
    next_service_mileage: "", 
    next_service_date: "",
    price: "" 
  });

  const fetchServices = () => apiFetch("/api/services").then(setServices);
  const fetchClients = () => apiFetch("/api/clients").then(setClients);
  const fetchVehicles = () => apiFetch("/api/vehicles").then(setVehicles);

  useEffect(() => {
    fetchServices();
    fetchClients();
    fetchVehicles();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    await apiFetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        client_id: parseInt(formData.client_id),
        vehicle_id: parseInt(formData.vehicle_id),
        mileage: parseInt(formData.mileage),
        next_service_mileage: formData.next_service_mileage ? parseInt(formData.next_service_mileage) : null,
        price: parseFloat(formData.price)
      })
    });
    setShowModal(false);
    setFormData({ 
      client_id: "", 
      vehicle_id: "", 
      service_type: "", 
      description: "", 
      mileage: "", 
      next_service_mileage: "", 
      next_service_date: "",
      price: "" 
    });
    fetchServices();
  };

  const filteredServices = services.filter(s => 
    s.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.vehicle_model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.service_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.vehicle_plate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const clientVehicles = vehicles.filter(v => v.client_id === parseInt(formData.client_id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Serviços</h2>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              placeholder="Buscar serviços..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Plus size={20} /> Novo Serviço
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Cliente</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Veículo</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Serviço</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-center">KM</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Próximo</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredServices.map(s => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{s.client_name}</td>
                <td className="px-6 py-4">
                  <p className="text-slate-900 font-medium">{s.vehicle_brand} {s.vehicle_model}</p>
                  <p className="text-xs text-slate-500 font-mono uppercase">{s.vehicle_plate}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold">
                    {s.service_type}
                  </span>
                </td>
                <td className="px-6 py-4 text-center text-slate-600">{s.mileage.toLocaleString()} km</td>
                <td className="px-6 py-4">
                  {s.next_service_date ? (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar size={14} className="text-slate-400" />
                      <span>{new Date(s.next_service_date).toLocaleDateString()}</span>
                    </div>
                  ) : s.next_service_mileage ? (
                    <span className="text-slate-600">{s.next_service_mileage.toLocaleString()} km</span>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-slate-400 hover:text-emerald-600"><ChevronRight size={20} /></button>
                </td>
              </tr>
            ))}
            {filteredServices.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                  Nenhum serviço encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-slate-900">Registrar Novo Serviço</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Cliente</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    value={formData.client_id} onChange={e => setFormData({...formData, client_id: e.target.value, vehicle_id: ""})}
                    required
                  >
                    <option value="">Selecione um cliente</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Veículo</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    value={formData.vehicle_id} onChange={e => setFormData({...formData, vehicle_id: e.target.value})}
                    required
                    disabled={!formData.client_id}
                  >
                    <option value="">Selecione um veículo</option>
                    {clientVehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Tipo de Serviço</label>
                  <input 
                    placeholder="Ex: Troca de Óleo" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.service_type} onChange={e => setFormData({...formData, service_type: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Valor (R$)</label>
                  <input 
                    placeholder="0.00" 
                    type="number"
                    step="0.01"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Descrição do Serviço</label>
                <textarea 
                  placeholder="Detalhes do que foi realizado..." 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">KM Atual</label>
                  <input 
                    placeholder="Ex: 50000" 
                    type="number"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.mileage} onChange={e => setFormData({...formData, mileage: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Próxima KM (Opcional)</label>
                  <input 
                    placeholder="Ex: 60000" 
                    type="number"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.next_service_mileage} onChange={e => setFormData({...formData, next_service_mileage: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Próxima Data (Opcional)</label>
                  <input 
                    type="date"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    value={formData.next_service_date} onChange={e => setFormData({...formData, next_service_date: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">Salvar Serviço</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const RemindersPage = () => {
  const [reminders, setReminders] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    client_id: "",
    vehicle_id: "",
    scheduled_date: "",
    message_content: "",
    target_km: ""
  });

  const fetchReminders = () => apiFetch("/api/reminders").then(setReminders);
  const fetchClients = () => apiFetch("/api/clients").then(setClients);
  const fetchVehicles = () => apiFetch("/api/vehicles").then(setVehicles);

  useEffect(() => { 
    fetchReminders();
    fetchClients();
    fetchVehicles();
  }, []);

  const handleSendWhatsApp = (r: any) => {
    const phone = r.client_whatsapp || r.client_phone;
    const cleanPhone = phone.replace(/\D/g, "");
    const message = encodeURIComponent(r.message_content);
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, "_blank");
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    await apiFetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        client_id: parseInt(formData.client_id),
        vehicle_id: parseInt(formData.vehicle_id),
        target_km: formData.target_km ? parseInt(formData.target_km) : null
      })
    });
    setShowModal(false);
    setFormData({
      client_id: "",
      vehicle_id: "",
      scheduled_date: "",
      message_content: "",
      target_km: ""
    });
    fetchReminders();
  };

  const filteredReminders = reminders.filter(r => 
    r.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.vehicle_model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.service_name && r.service_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const clientVehicles = vehicles.filter(v => v.client_id === parseInt(formData.client_id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-900">Lembretes</h2>
          <p className="text-slate-500 text-sm">Acompanhe os lembretes programados para seus clientes</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              placeholder="Buscar lembretes..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Plus size={20} /> Novo Lembrete
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Nome</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Carro</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Modelo</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">O que vai ser feito</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Data</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">KM</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredReminders.map(r => (
              <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{r.client_name}</td>
                <td className="px-6 py-4 text-slate-600">{r.vehicle_brand}</td>
                <td className="px-6 py-4 text-slate-600">{r.vehicle_model}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-semibold">
                    {r.service_name}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar size={14} className="text-slate-400" />
                    <span>{new Date(r.scheduled_date).toLocaleDateString()}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {r.target_km ? `${r.target_km.toLocaleString()} km` : "-"}
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => handleSendWhatsApp(r)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors"
                  >
                    <MessageCircle size={14} />
                    WhatsApp
                  </button>
                </td>
              </tr>
            ))}
            {filteredReminders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                  Nenhum lembrete programado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Criar Lembrete Manual</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Cliente</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  value={formData.client_id} onChange={e => setFormData({...formData, client_id: e.target.value, vehicle_id: ""})}
                  required
                >
                  <option value="">Selecione um cliente</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Veículo</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  value={formData.vehicle_id} onChange={e => setFormData({...formData, vehicle_id: e.target.value})}
                  required
                  disabled={!formData.client_id}
                >
                  <option value="">Selecione um veículo</option>
                  {clientVehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Data</label>
                  <input 
                    type="date"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    value={formData.scheduled_date} onChange={e => setFormData({...formData, scheduled_date: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">KM Alvo</label>
                  <input 
                    type="number"
                    placeholder="Ex: 60000"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={formData.target_km} onChange={e => setFormData({...formData, target_km: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Mensagem / Serviço</label>
                <textarea 
                  placeholder="Ex: Troca de óleo pendente..." 
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
                  value={formData.message_content} onChange={e => setFormData({...formData, message_content: e.target.value})}
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentData, setRecentData] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    apiFetch("/api/dashboard/stats").then(setStats);
    apiFetch("/api/dashboard/recent").then(setRecentData);
  }, [activePage]);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-100 transform transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                <Car size={24} />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">AutoLembre</h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Manutenção Inteligente</p>
              </div>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-400">
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-2 flex-1">
            <SidebarItem icon={LayoutDashboard} label="Painel" active={activePage === "dashboard"} onClick={() => setActivePage("dashboard")} />
            <SidebarItem icon={Users} label="Clientes" active={activePage === "clientes"} onClick={() => setActivePage("clientes")} />
            <SidebarItem icon={Car} label="Veículos" active={activePage === "veiculos"} onClick={() => setActivePage("veiculos")} />
            <SidebarItem icon={Wrench} label="Serviços" active={activePage === "servicos"} onClick={() => setActivePage("servicos")} />
            <SidebarItem icon={Bell} label="Lembretes" active={activePage === "lembretes"} onClick={() => setActivePage("lembretes")} />
            <SidebarItem icon={DollarSign} label="Receita" active={activePage === "receita"} onClick={() => setActivePage("receita")} />
            <SidebarItem icon={FileText} label="Relatórios" active={activePage === "relatorios"} onClick={() => setActivePage("relatorios")} />
          </nav>

          <div className="pt-6 border-t border-slate-100">
            <SidebarItem icon={Settings} label="Configurações" active={activePage === "config"} onClick={() => setActivePage("config")} />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "pl-0"}`}>
        {/* Header */}
        <header className="bg-white border-b border-slate-100 sticky top-0 z-30 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg lg:hidden">
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-xl font-bold text-slate-900 capitalize">{activePage === "dashboard" ? "Painel" : activePage}</h2>
              <p className="text-xs text-slate-500">Visão geral da sua oficina</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:block">
              <DateFilter />
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
              <img src="https://picsum.photos/seed/avatar/100/100" alt="User" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activePage === "dashboard" && <Dashboard stats={stats} recentData={recentData} />}
              {activePage === "clientes" && <ClientsPage />}
              {activePage === "veiculos" && <VehiclesPage />}
              {activePage === "servicos" && <ServicesPage />}
              {activePage === "lembretes" && <RemindersPage />}
              {activePage === "receita" && <RevenuePage />}
              {/* Other pages would be implemented similarly */}
              {["relatorios", "config"].includes(activePage) && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Clock size={48} className="mb-4 opacity-20" />
                  <p className="text-lg font-medium">Página em desenvolvimento</p>
                  <p className="text-sm">Esta funcionalidade estará disponível em breve no MVP.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
