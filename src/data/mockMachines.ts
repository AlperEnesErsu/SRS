export interface MachineDefinition {
  id: string;
  name: string;
  location: string;
  maintenanceIntervalHours: number;
  calendarIntervalDays: number;
  currentHours: number;
  lastReportedAt: string;
}

const now = Date.now();

export const mockMachines: MachineDefinition[] = [
  {
    id: "MCH-1001",
    name: "Ana Makine 1",
    location: "Engine Room A",
    maintenanceIntervalHours: 500,
    calendarIntervalDays: 30,
    currentHours: 12000,
    lastReportedAt: new Date(now - 72 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "MCH-1002",
    name: "Yardımcı Jeneratör",
    location: "Engine Room B",
    maintenanceIntervalHours: 300,
    calendarIntervalDays: 21,
    currentHours: 8460,
    lastReportedAt: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "MCH-1003",
    name: "Hidrolik Pompa",
    location: "Pump Room",
    maintenanceIntervalHours: 400,
    calendarIntervalDays: 14,
    currentHours: 3920,
    lastReportedAt: new Date(now - 12 * 60 * 60 * 1000).toISOString(),
  },
];
