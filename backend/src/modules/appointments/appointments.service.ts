import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment, AppointmentStatus } from '../../entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepo: Repository<Appointment>,
  ) {}

  async createAppointment(data: {
    patientId: number;
    doctorId: number;
    appointmentDate: Date;
    durationMinutes?: number;
    reason?: string;
  }) {
    const appt = this.appointmentRepo.create({
      patientId: data.patientId,
      doctorId: data.doctorId,
      appointmentDate: data.appointmentDate,
      durationMinutes: data.durationMinutes || 30,
      penaltyAmount: 0,
      reason: data.reason,
      status: AppointmentStatus.PENDING,
    });
    return this.appointmentRepo.save(appt);
  }

  async getPatientAppointments(patientId: number) {
    return this.appointmentRepo.find({
      where: { patientId },
      relations: ['doctor', 'doctor.user'],
      order: { appointmentDate: 'DESC' },
    });
  }

  async getDoctorAppointments(doctorId: number) {
    return this.appointmentRepo.find({
      where: { doctorId },
      relations: ['patient', 'patient.user'],
      order: { appointmentDate: 'ASC' },
    });
  }

  async updateStatus(id: number, status: AppointmentStatus, notes?: string) {
    const appt = await this.appointmentRepo.findOne({ where: { id } });
    if (!appt) throw new NotFoundException('Rendez-vous introuvable');

    appt.status = status;
    if (status === AppointmentStatus.NO_SHOW) {
      appt.penaltyAmount = 200;
      appt.notes = notes || 'عدم الحضور بدون إلغاء مسبق: غرامة 200 دج (عشرين ألف)';
    } else if (notes) {
      appt.notes = notes;
    }
    return this.appointmentRepo.save(appt);
  }

  async markNoShowWithPenalty(id: number) {
    return this.updateStatus(
      id,
      AppointmentStatus.NO_SHOW,
      'عدم إلغاء الموعد وعدم إعلام الطبيب — غرامة 200 دج لتأخير مواعيد المرضى',
    );
  }

  async shiftDoctorQueue(doctorId: number, minutes = 30) {
    const all = await this.appointmentRepo.find({
      where: { doctorId },
      relations: ['patient', 'patient.user'],
    });
    const waiting = all.filter(
      (a) => a.status === AppointmentStatus.PENDING || a.status === AppointmentStatus.CONFIRMED,
    );

    const deltaMs = minutes * 60 * 1000;
    for (const appt of waiting) {
      const current = new Date(appt.appointmentDate).getTime();
      appt.appointmentDate = new Date(current + deltaMs);
      appt.notes = appt.notes
        ? `${appt.notes} | +${minutes} min`
        : `Décalé de +${minutes} min par le médecin`;
      await this.appointmentRepo.save(appt);
    }

    return {
      shiftedCount: waiting.length,
      minutes,
      message: `${waiting.length} rendez-vous décalé(s) de +${minutes} minutes.`,
    };
  }
}
