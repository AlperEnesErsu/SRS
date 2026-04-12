import { mockMachines } from "../data/mockMachines";
import { JobOrder, JobStatus } from "../models/JobOrder";

export interface MachineConfig {
  id: string;
  name: string;
  location: string;
  maintenanceIntervalHours: number;
  calendarIntervalDays: number;
}

export class JobOrderService {
  private normalizeText(value: string): string {
    return value
      .toLocaleLowerCase("tr-TR")
      .replace(/[^a-z0-9çğıöşü]/gi, "")
      .trim();
  }

  private jobs: JobOrder[] = [];
  private machines: MachineConfig[] = [];

  // Makine bazında son bakım saatini ve tarihini takip et (dedup için)
  private lastMaintenanceHours: Map<string, number> = new Map();
  private lastCalendarMaintenanceDate: Map<string, Date> = new Map();

  constructor() {
    this.machines = mockMachines.map((machine) => ({
      id: machine.id,
      name: machine.name,
      location: machine.location,
      maintenanceIntervalHours: machine.maintenanceIntervalHours,
      calendarIntervalDays: machine.calendarIntervalDays,
    }));

    mockMachines.forEach((machine) => {
      // Son bakım, en yakın alt eşikte kabul edilir
      const lastMaint =
        Math.floor(machine.currentHours / machine.maintenanceIntervalHours) *
        machine.maintenanceIntervalHours;
      this.lastMaintenanceHours.set(machine.id, lastMaint);

      const lastCalendar = new Date(machine.lastReportedAt);
      this.lastCalendarMaintenanceDate.set(machine.id, lastCalendar);
    });

    this.jobs.push(
      new JobOrder(
        "JOB-001",
        "Periyodik Bakım",
        "500 saatlik genel bakım.",
        "MCH-1001",
        JobStatus.PENDING,
      ),
    );
  }

  public getMachines(): MachineConfig[] {
    return [...this.machines].sort((a, b) => a.id.localeCompare(b.id));
  }

  public updateMachineMaintenancePlan(
    machineId: string,
    maintenanceIntervalHours: number,
    calendarIntervalDays?: number,
  ): boolean {
    const machine = this.machines.find((item) => item.id === machineId);
    if (!machine) return false;

    machine.maintenanceIntervalHours = Math.max(50, maintenanceIntervalHours);
    if (calendarIntervalDays && calendarIntervalDays > 0) {
      machine.calendarIntervalDays = calendarIntervalDays;
    }
    return true;
  }

  public getMachineLocation(machineId: string): string | undefined {
    return this.machines.find((machine) => machine.id === machineId)?.location;
  }

  public getOpenJobsForLocation(location: string): JobOrder[] {
    const normalizedInput = this.normalizeText(location);
    if (!normalizedInput) return [];

    const machineIds = new Set(
      this.machines
        .filter((machine) => {
          const normalizedLocation = this.normalizeText(machine.location);
          return (
            normalizedLocation.includes(normalizedInput) ||
            normalizedInput.includes(normalizedLocation)
          );
        })
        .map((machine) => machine.id),
    );

    return this.jobs.filter(
      (job) =>
        machineIds.has(job.machineId) && job.status === JobStatus.PENDING,
    );
  }

  /**
   * FR-PMS-01: Saat bazlı iş emri üretimi.
   * Eşik geçişi kontrolü: previousHours → currentHours arasında 500'ün katı geçildiyse yeni iş emri üretir.
   * Aynı eşik için tekrar iş emri üretmez (dedup).
   */
  public generateJobsBasedOnHours(
    machineId: string,
    currentHours: number,
  ): void {
    const machine = this.machines.find((item) => item.id === machineId);
    if (!machine) return;

    const lastMaint = this.lastMaintenanceHours.get(machineId) ?? 0;
    const interval = machine.maintenanceIntervalHours;

    // Son bakımdan bu yana kaç interval geçildi?
    const nextThreshold = Math.ceil((lastMaint + 1) / interval) * interval;

    if (currentHours >= nextThreshold) {
      // En yakın geçilen eşik noktası
      const triggeredAt = Math.floor(currentHours / interval) * interval;
      const isDuplicate = this.jobs.some(
        (job) =>
          job.machineId === machineId &&
          job.status === JobStatus.PENDING &&
          job.description.includes(`${triggeredAt} saat eşiği`),
      );

      if (isDuplicate) {
        this.lastMaintenanceHours.set(machineId, triggeredAt);
        return;
      }

      this.createJobOrder(
        machineId,
        "Otomatik Periyodik Bakım (Saat Bazlı)",
        `${triggeredAt} saat eşiği geçildiği için otomatik oluşturuldu. (Güncel: ${currentHours} saat)`,
      );
      this.lastMaintenanceHours.set(machineId, triggeredAt);
    }
  }

  /**
   * FR-PMS-01: Takvim bazlı iş emri üretimi.
   * Her 30 günde bir bakım emri oluşturur, aynı periyot için duplicate oluşturmaz.
   */
  public generateJobsBasedOnCalendar(
    machineId: string,
    lastMaintenanceDate: Date,
  ): void {
    const machine = this.machines.find((item) => item.id === machineId);
    if (!machine) return;

    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastMaintenanceDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= machine.calendarIntervalDays) {
      // Aynı makine için bu periyotta zaten üretilmiş mi?
      const lastCalendar = this.lastCalendarMaintenanceDate.get(machineId);
      if (lastCalendar) {
        const sinceLast = Math.abs(now.getTime() - lastCalendar.getTime());
        const daysSinceLast = sinceLast / (1000 * 60 * 60 * 24);
        if (daysSinceLast < machine.calendarIntervalDays) {
          return; // Bu periyot için zaten üretilmiş
        }
      }

      this.createJobOrder(
        machineId,
        "Otomatik Periyodik Bakım (Takvim Bazlı)",
        `Takvim süresi (${machine.calendarIntervalDays} gün) dolduğu için otomatik oluşturuldu.`,
      );
      this.lastCalendarMaintenanceDate.set(machineId, now);
    }
  }

  /**
   * Yeni iş emri oluşturur (lokal DB simülasyonu).
   */
  public createJobOrder(
    machineId: string,
    title: string,
    description: string,
  ): JobOrder {
    const newId = `JOB-${String(this.jobs.length + 1).padStart(4, "0")}`;
    const newJob = new JobOrder(
      newId,
      title,
      description,
      machineId,
      JobStatus.PENDING,
    );
    this.jobs.push(newJob);
    return newJob;
  }

  /**
   * Belirli makineye ait açık (PENDING) iş emirlerini döner.
   */
  public getOpenJobsForMachine(machineId: string): JobOrder[] {
    return this.jobs.filter(
      (job) => job.machineId === machineId && job.status === JobStatus.PENDING,
    );
  }

  /**
   * Tüm iş emirlerini döner (geçmiş dahil).
   */
  public getAllJobsForMachine(machineId: string): JobOrder[] {
    return this.jobs.filter((job) => job.machineId === machineId);
  }

  /**
   * İş emri durumunu günceller.
   */
  public updateJobStatus(jobId: string, status: JobStatus): boolean {
    const job = this.jobs.find((j) => j.id === jobId);
    if (job) {
      job.updateStatus(status);
      return true;
    }
    return false;
  }
}

// Singleton instance
export const jobOrderService = new JobOrderService();
