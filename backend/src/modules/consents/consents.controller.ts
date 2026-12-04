import { Controller, Post, Body, Get, Query, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConsentsService } from './consents.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DoctorsService } from '../doctors/doctors.service';
import { PatientsService } from '../patients/patients.service';

@ApiTags('Consentement et Accès Dossier (Loi 18-07)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('consents')
export class ConsentsController {
  constructor(
    private readonly consentsService: ConsentsService,
    private readonly doctorsService: DoctorsService,
    private readonly patientsService: PatientsService,
  ) {}

  private async resolvePractitioner(user: any): Promise<{ doctorId: number | null; practitionerUserId: number }> {
    let doctorId: number | null = null;
    if (user?.role === 'DOCTOR') {
      try {
        const doctor = await this.doctorsService.getDoctorByUserId(user.id);
        doctorId = doctor.id;
      } catch {
        doctorId = null;
      }
    }
    return { doctorId, practitionerUserId: user?.id || 1 };
  }

  @ApiOperation({ summary: 'Demander l’accès au dossier médical d’un patient (Médecin, Labo, Pharmacie)' })
  @Post('request')
  async requestConsent(
    @CurrentUser() user: any,
    @Body() body: { patientId: number },
  ) {
    const { doctorId, practitionerUserId } = await this.resolvePractitioner(user);
    return this.consentsService.requestAccess(body.patientId, doctorId, practitionerUserId, user?.role);
  }

  @ApiOperation({ summary: 'Valider le code OTP fourni par le patient' })
  @Post('verify')
  async verifyConsent(
    @CurrentUser() user: any,
    @Body() body: { patientId: number; otpCode: string },
  ) {
    const { doctorId, practitionerUserId } = await this.resolvePractitioner(user);
    return this.consentsService.verifyOtp(body.patientId, doctorId, practitionerUserId, body.otpCode);
  }

  @ApiOperation({ summary: 'Vérifier si l’accès est actuellement valide' })
  @Get('check')
  async checkConsent(
    @CurrentUser() user: any,
    @Query('patientId') patientId: string,
  ) {
    const { practitionerUserId } = await this.resolvePractitioner(user);
    const hasAccess = await this.consentsService.hasActiveConsent(
      parseInt(patientId, 10),
      practitionerUserId,
    );
    return { hasAccess };
  }

  @ApiOperation({ summary: 'Mes demandes OTP et accès actifs (Patient)' })
  @Get('my-requests')
  async getMyRequests(@CurrentUser() user: any) {
    const patient = await this.patientsService.getProfileByUserId(user.id);
    return this.consentsService.getPatientRequests(patient.id);
  }

  @ApiOperation({ summary: 'Confirmer une demande OTP depuis l’app mobile du patient (2h)' })
  @Post('my-requests/:id/approve')
  async approveRequest(
    @CurrentUser() user: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const patient = await this.patientsService.getProfileByUserId(user.id);
    return this.consentsService.approveByPatient(id, patient.id);
  }

  @ApiOperation({ summary: 'Révoquer un accès depuis l’app mobile du patient' })
  @Post('my-requests/:id/revoke')
  async revokeRequest(
    @CurrentUser() user: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const patient = await this.patientsService.getProfileByUserId(user.id);
    return this.consentsService.revokeByPatient(id, patient.id);
  }
}
