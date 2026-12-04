import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessConsent } from '../../entities/access-consent.entity';
import { ConsentsService } from './consents.service';
import { ConsentsController } from './consents.controller';
import { DoctorsModule } from '../doctors/doctors.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PatientsModule } from '../patients/patients.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AccessConsent]),
    DoctorsModule,
    NotificationsModule,
    PatientsModule,
  ],
  controllers: [ConsentsController],
  providers: [ConsentsService],
  exports: [ConsentsService],
})
export class ConsentsModule {}
