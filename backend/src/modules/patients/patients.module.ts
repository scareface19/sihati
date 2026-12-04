import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../entities/patient.entity';
import { User } from '../../entities/user.entity';
import { MedicalRecord } from '../../entities/medical-record.entity';
import { SelfMedication } from '../../entities/self-medication.entity';
import { EmergencyContact } from '../../entities/emergency-contact.entity';
import { MedicalDocument } from '../../entities/medical-document.entity';
import { Doctor } from '../../entities/doctor.entity';
import { Appointment } from '../../entities/appointment.entity';
import { AccessConsent } from '../../entities/access-consent.entity';
import { Prescription } from '../../entities/prescription.entity';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      User,
      Doctor,
      MedicalRecord,
      SelfMedication,
      EmergencyContact,
      MedicalDocument,
      Appointment,
      AccessConsent,
      Prescription,
    ]),
  ],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
