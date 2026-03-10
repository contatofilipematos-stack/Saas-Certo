import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("autolembre.db");
db.pragma("foreign_keys = ON");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS workshops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    whatsapp_token TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workshop_id INTEGER,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('owner', 'employee')) DEFAULT 'employee',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workshop_id) REFERENCES workshops(id)
  );

  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workshop_id INTEGER,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    email TEXT,
    observations TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workshop_id) REFERENCES workshops(id)
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER,
    plate TEXT NOT NULL,
    current_km INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS maintenance_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    interval_km INTEGER,
    interval_months INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id INTEGER,
    maintenance_type_id INTEGER,
    service_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    km_at_service INTEGER NOT NULL,
    value REAL NOT NULL,
    observations TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (maintenance_type_id) REFERENCES maintenance_types(id)
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER,
    client_id INTEGER,
    vehicle_id INTEGER,
    scheduled_date DATETIME NOT NULL,
    status TEXT CHECK(status IN ('pending', 'sent', 'cancelled')) DEFAULT 'pending',
    message_content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (client_id) REFERENCES clients(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
  );

  CREATE TABLE IF NOT EXISTS system_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workshop_id INTEGER,
    user_id INTEGER,
    action TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workshop_id) REFERENCES workshops(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- Ensure at least one workshop exists
  INSERT OR IGNORE INTO workshops (id, name, owner_name) VALUES (1, 'Oficina Padrão', 'Proprietário');
`);

try {
  db.exec("ALTER TABLE reminders ADD COLUMN target_km INTEGER");
} catch (e) {
  // Column already exists
}

// Seed default maintenance types if empty
const mtCount = db.prepare("SELECT COUNT(*) as count FROM maintenance_types").get() as { count: number };
if (mtCount.count === 0) {
  const insertMT = db.prepare("INSERT INTO maintenance_types (name, interval_km, interval_months) VALUES (?, ?, ?)");
  insertMT.run("Troca de Óleo", 10000, 6);
  insertMT.run("Filtro de Ar", 15000, 12);
  insertMT.run("Filtro de Combustível", 10000, 12);
  insertMT.run("Correia Dentada", 50000, 48);
  insertMT.run("Revisão Geral", 20000, 12);
  insertMT.run("Alinhamento e Balanceamento", 10000, 6);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/dashboard/stats", (req, res) => {
    // Mock workshop_id = 1 for MVP
    const clients = db.prepare("SELECT COUNT(*) as count FROM clients WHERE workshop_id = 1").get() as any;
    const vehicles = db.prepare("SELECT COUNT(*) as count FROM vehicles v JOIN clients c ON v.client_id = c.id WHERE c.workshop_id = 1").get() as any;
    const services = db.prepare("SELECT COUNT(*) as count FROM services s JOIN vehicles v ON s.vehicle_id = v.id JOIN clients c ON v.client_id = c.id WHERE c.workshop_id = 1").get() as any;
    const reminders = db.prepare("SELECT COUNT(*) as count FROM reminders WHERE status = 'pending'").get() as any;

    res.json({
      clients: clients.count,
      vehicles: vehicles.count,
      services: services.count,
      reminders: reminders.count
    });
  });

  app.get("/api/dashboard/recent", (req, res) => {
    const services = db.prepare(`
      SELECT s.*, v.model, v.brand, c.name as client_name, mt.name as service_name
      FROM services s
      JOIN vehicles v ON s.vehicle_id = v.id
      JOIN clients c ON v.client_id = c.id
      JOIN maintenance_types mt ON s.maintenance_type_id = mt.id
      ORDER BY s.service_date DESC
      LIMIT 5
    `).all();

    const reminders = db.prepare(`
      SELECT r.*, v.model, v.brand, c.name as client_name
      FROM reminders r
      JOIN vehicles v ON r.vehicle_id = v.id
      JOIN clients c ON r.client_id = c.id
      WHERE r.status = 'pending'
      ORDER BY r.scheduled_date ASC
      LIMIT 5
    `).all();

    const logs = db.prepare(`
      SELECT l.*, u.name as user_name
      FROM system_logs l
      LEFT JOIN users u ON l.user_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 10
    `).all();

    res.json({ services, reminders, logs });
  });

  app.get("/api/clients", (req, res) => {
    try {
      const clients = db.prepare("SELECT * FROM clients WHERE workshop_id = 1").all();
      console.log(`Fetched ${clients.length} clients`);
      res.json(clients);
    } catch (error: any) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/clients", (req, res) => {
    try {
      console.log("Receiving new client request:", req.body);
      const { name, phone, whatsapp, email, observations } = req.body;
      
      if (!name || !phone) {
        console.log("Missing required fields: name or phone");
        return res.status(400).json({ error: "Nome e telefone são obrigatórios" });
      }

      const result = db.prepare("INSERT INTO clients (workshop_id, name, phone, whatsapp, email, observations) VALUES (?, ?, ?, ?, ?, ?)")
        .run(1, name, phone, whatsapp, email, observations);
      
      console.log("Client created with ID:", result.lastInsertRowid);

      db.prepare("INSERT INTO system_logs (workshop_id, action, description) VALUES (?, ?, ?)")
        .run(1, "cliente cadastrado", `Cliente ${name} foi cadastrado.`);

      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      console.error("Error creating client:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/vehicles", (req, res) => {
    const vehicles = db.prepare(`
      SELECT v.*, c.name as client_name 
      FROM vehicles v 
      JOIN clients c ON v.client_id = c.id 
      WHERE c.workshop_id = 1
    `).all();
    res.json(vehicles);
  });

  app.post("/api/vehicles", (req, res) => {
    try {
      const { client_id, brand, model, year, plate, current_km } = req.body;
      const result = db.prepare("INSERT INTO vehicles (client_id, brand, model, year, plate, current_km) VALUES (?, ?, ?, ?, ?, ?)")
        .run(client_id, brand, model, year, plate, current_km);
      
      db.prepare("INSERT INTO system_logs (workshop_id, action, description) VALUES (?, ?, ?)")
        .run(1, "veículo cadastrado", `Veículo ${brand} ${model} (${plate}) foi cadastrado.`);

      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      console.error("Error creating vehicle:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/services", (req, res) => {
    const services = db.prepare(`
      SELECT s.*, v.model, v.brand, v.plate, c.name as client_name, mt.name as maintenance_name
      FROM services s
      JOIN vehicles v ON s.vehicle_id = v.id
      JOIN clients c ON v.client_id = c.id
      JOIN maintenance_types mt ON s.maintenance_type_id = mt.id
      WHERE c.workshop_id = 1
      ORDER BY s.service_date DESC
    `).all();
    res.json(services);
  });

  app.post("/api/services", (req, res) => {
    try {
      const { vehicle_id, maintenance_type_id, km_at_service, value, observations } = req.body;
      
      const result = db.prepare("INSERT INTO services (vehicle_id, maintenance_type_id, km_at_service, value, observations) VALUES (?, ?, ?, ?, ?)")
        .run(vehicle_id, maintenance_type_id, km_at_service, value, observations);
      
      const serviceId = result.lastInsertRowid;

      // Update vehicle KM
      db.prepare("UPDATE vehicles SET current_km = ? WHERE id = ?").run(km_at_service, vehicle_id);

      // Calculate next maintenance
      const mt = db.prepare("SELECT * FROM maintenance_types WHERE id = ?").get(maintenance_type_id) as any;
      const vehicle = db.prepare("SELECT v.*, c.id as client_id, c.name as client_name FROM vehicles v JOIN clients c ON v.client_id = c.id WHERE v.id = ?").get(vehicle_id) as any;

      // Schedule reminder (e.g., 1 week before the interval months)
      const scheduledDate = new Date();
      scheduledDate.setMonth(scheduledDate.getMonth() + (mt.interval_months || 6));
      // For simplicity, we schedule it exactly at the interval for now
      
      db.prepare("INSERT INTO reminders (service_id, client_id, vehicle_id, scheduled_date, message_content) VALUES (?, ?, ?, ?, ?)")
        .run(serviceId, vehicle.client_id, vehicle_id, scheduledDate.toISOString(), 
          `Olá ${vehicle.client_name}! Já faz algum tempo desde a sua última ${mt.name} no seu ${vehicle.brand} ${vehicle.model}. Recomendamos fazer a manutenção preventiva. Agende agora!`);

      db.prepare("INSERT INTO system_logs (workshop_id, action, description) VALUES (?, ?, ?)")
        .run(1, "serviço registrado", `Serviço ${mt.name} registrado para o veículo ${vehicle.plate}.`);

      res.json({ id: serviceId });
    } catch (error: any) {
      console.error("Error creating service:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/revenue", (req, res) => {
    const revenue = db.prepare(`
      SELECT 
        SUM(value) as total_revenue,
        AVG(value) as average_ticket,
        COUNT(*) as total_services
      FROM services s
      JOIN vehicles v ON s.vehicle_id = v.id
      JOIN clients c ON v.client_id = c.id
      WHERE c.workshop_id = 1
    `).get();
    
    const byType = db.prepare(`
      SELECT mt.name, SUM(s.value) as value
      FROM services s
      JOIN maintenance_types mt ON s.maintenance_type_id = mt.id
      JOIN vehicles v ON s.vehicle_id = v.id
      JOIN clients c ON v.client_id = c.id
      WHERE c.workshop_id = 1
      GROUP BY mt.name
    `).all();

    res.json({ ...revenue, byType });
  });

  app.get("/api/reminders", (req, res) => {
    const reminders = db.prepare(`
      SELECT 
        r.*, 
        c.name as client_name, 
        c.phone as client_phone,
        c.whatsapp as client_whatsapp,
        v.brand as vehicle_brand, 
        v.model as vehicle_model,
        COALESCE(mt.name, r.message_content) as service_name,
        COALESCE((s.km_at_service + mt.interval_km), r.target_km) as target_km
      FROM reminders r
      JOIN clients c ON r.client_id = c.id
      JOIN vehicles v ON r.vehicle_id = v.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN maintenance_types mt ON s.maintenance_type_id = mt.id
      WHERE r.status = 'pending'
      ORDER BY r.scheduled_date ASC
    `).all();
    res.json(reminders);
  });

  app.post("/api/reminders", (req, res) => {
    try {
      const { client_id, vehicle_id, scheduled_date, message_content, target_km } = req.body;
      const result = db.prepare("INSERT INTO reminders (client_id, vehicle_id, scheduled_date, message_content, target_km) VALUES (?, ?, ?, ?, ?)")
        .run(client_id, vehicle_id, scheduled_date, message_content, target_km);
      
      db.prepare("INSERT INTO system_logs (workshop_id, action, description) VALUES (?, ?, ?)")
        .run(1, "lembrete manual", `Lembrete manual criado para o cliente ID ${client_id}.`);

      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      console.error("Error creating reminder:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
