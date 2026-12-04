import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../entities/patient.entity';
import { MedicalRecord } from '../../entities/medical-record.entity';
import { SelfMedication } from '../../entities/self-medication.entity';
import { MedicalDocument } from '../../entities/medical-document.entity';
import { Prescription } from '../../entities/prescription.entity';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      MedicalRecord,
      SelfMedication,
      MedicalDocument,
      Prescription,
    ]),
  ],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
