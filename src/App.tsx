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
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
    fetch("/api/revenue").then(res => res.json()).then(setData);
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
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", whatsapp: "", email: "", observations: "" });

  const fetchClients = () => fetch("/api/clients").then(res => res.json()).then(setClients);
  useEffect(() => { fetchClients(); }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    setShowModal(false);
    fetchClients();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Clientes</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors"
        >
          <Plus size={20} /> Novo Cliente
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Nome</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">WhatsApp</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {clients.map(c => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{c.name}</td>
                <td className="px-6 py-4 text-slate-600">{c.whatsapp}</td>
                <td className="px-6 py-4 text-slate-600">{c.email}</td>
                <td className="px-6 py-4">
                  <button className="text-slate-400 hover:text-emerald-600"><ChevronRight size={20} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-900">Cadastrar Cliente</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                placeholder="Nome Completo" 
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                required
              />
              <input 
                placeholder="WhatsApp" 
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                required
              />
              <input 
                placeholder="Email" 
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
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

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentData, setRecentData] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats").then(res => res.json()).then(setStats);
    fetch("/api/dashboard/recent").then(res => res.json()).then(setRecentData);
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
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                placeholder="Buscar..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 w-64"
              />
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
              {activePage === "receita" && <RevenuePage />}
              {/* Other pages would be implemented similarly */}
              {["veiculos", "servicos", "lembretes", "relatorios", "config"].includes(activePage) && (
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
