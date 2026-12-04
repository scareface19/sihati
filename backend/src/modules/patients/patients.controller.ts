import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PatientsService } from './patients.service';

@ApiTags('Gestion Patients & Dossier Médical')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @ApiOperation({ summary: 'Liste des patients (filtrée selon le médecin pour ses patients visités)' })
  @Get()
  getAllPatients(@CurrentUser() user: any) {
    return this.patientsService.getAllPatients(user);
  }

  @ApiOperation({ summary: 'Rechercher un dossier patient unique par NIN, téléphone ou nom' })
  @Get('search')
  searchPatients(@CurrentUser() user: any, @Query('q') query: string) {
    return this.patientsService.searchPatients(query, user);
  }

  @ApiOperation({ summary: 'Obtenir mon profil médical complet' })
  @Get('me')
  getMyProfile(@CurrentUser() user: any) {
    return this.patientsService.getProfileByUserId(user.id);
  }

  @ApiOperation({ summary: 'Mettre à jour mon profil médical (allergies, maladies chroniques, poids...)' })
  @Put('me')
  updateMyProfile(@CurrentUser() user: any, @Body() data: any) {
    return this.patientsService.updateProfile(user.id, data);
  }

  @ApiOperation({ summary: 'Consulter mon dossier médical classé par spécialité' })
  @Get('me/records')
  async getMyRecords(
    @CurrentUser() user: any,
    @Query('specialty') specialty?: string,
  ) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.getRecords(profile.id, specialty);
  }

  @ApiOperation({ summary: 'Liste de mon automédication (العلاج الذاتي)' })
  @Get('me/self-medications')
  async getMySelfMeds(@CurrentUser() user: any) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.getSelfMedications(profile.id);
  }

  @ApiOperation({ summary: 'Ajouter une automédication (vitamines, herbes, OTC)' })
  @Post('me/self-medications')
  async addSelfMed(@CurrentUser() user: any, @Body() data: any) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.addSelfMedication(profile.id, data);
  }

  @ApiOperation({ summary: 'Liste des membres de ma famille (Compte Famille)' })
  @Get('me/family')
  async getFamily(@CurrentUser() user: any) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.getFamilyMembers(profile.id);
  }

  @ApiOperation({ summary: 'Ajouter un enfant ou un parent âgé au compte famille' })
  @Post('me/family')
  addFamilyMember(@CurrentUser() user: any, @Body() data: any) {
    return this.patientsService.addFamilyMember(user.id, data);
  }

  @ApiOperation({ summary: 'Ajouter un contact d’urgence SOS' })
  @Post('me/emergency-contacts')
  async addEmergencyContact(@CurrentUser() user: any, @Body() data: any) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.addEmergencyContact(profile.id, data);
  }

  @ApiOperation({ summary: 'Consulter mes analyses et radios téléversées' })
  @Get('me/documents')
  async getMyDocuments(@CurrentUser() user: any) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.getDocuments(profile.id);
  }

  @ApiOperation({ summary: 'Téléverser une analyse ou radio dans mon dossier' })
  @Post('me/documents')
  async uploadDocument(@CurrentUser() user: any, @Body() data: any) {
    const profile = await this.patientsService.getProfileByUserId(user.id);
    return this.patientsService.addDocument(profile.id, data);
  }

  @ApiOperation({ summary: 'Consulter tout l’historique médical d’un patient (Dossier Unique multi-médecins)' })
  @Get(':id/records')
  getPatientRecords(
    @Param('id', ParseIntPipe) patientId: number,
    @Query('specialty') specialty?: string,
  ) {
    return this.patientsService.getRecords(patientId, specialty);
  }

  @ApiOperation({ summary: 'Consulter les analyses et documents d’un patient (Médecin, Labo, Pharmacie)' })
  @Get(':id/documents')
  getPatientDocuments(@Param('id', ParseIntPipe) patientId: number) {
    return this.patientsService.getDocuments(patientId);
  }

  @ApiOperation({ summary: 'Déposer une analyse, radio ou document dans le dossier du patient (Labo, Pharmacie, Médecin)' })
  @Post(':id/documents')
  uploadDocumentForPatient(
    @CurrentUser() user: any,
    @Param('id', ParseIntPipe) patientId: number,
    @Body() data: any,
  ) {
    const roleMap: Record<string, string> = {
      LABORATORY: 'LAB',
      PHARMACY: 'PHARMACY',
      DOCTOR: 'DOCTOR',
      PATIENT: 'PATIENT',
    };
    const uploadedBy = data.uploadedBy || roleMap[user?.role] || 'DOCTOR';
    return this.patientsService.addDocument(patientId, { ...data, uploadedBy });
  }

  @ApiOperation({ summary: 'Ajouter une consultation médicale au dossier du patient (Médecin)' })
  @Post(':id/records')
  async addRecordForPatient(
    @CurrentUser() user: any,
    @Param('id', ParseIntPipe) patientId: number,
    @Body() data: any,
  ) {
    return this.patientsService.addRecord(patientId, user.id, data);
  }

  @ApiOperation({ summary: 'Accès praticien à un patient spécifique (avec contrôle)' })
  @Get(':id')
  getPatientById(@Param('id', ParseIntPipe) id: number) {
    return this.patientsService.getPatientById(id);
  }

  @ApiOperation({ summary: 'Mettre à jour constantes, allergies et maladies chroniques d’un patient (Médecin)' })
  @Put(':id')
  updatePatientById(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: any,
  ) {
    return this.patientsService.updatePatientById(id, data);
  }
}
