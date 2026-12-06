import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AiService } from './ai.service';

@ApiTags('Assistant IA Médical (Loi 18-07)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @ApiOperation({ summary: 'Synthèse clinique IA anonymisée du dossier unique du patient' })
  @Get('clinical-summary/:patientId')
  getClinicalSummary(@Param('patientId', ParseIntPipe) patientId: number) {
    return this.aiService.getClinicalSummary(patientId);
  }

  @ApiOperation({ summary: 'Vérifier les interactions médicamenteuses & allergies avant prescription' })
  @Post('check-prescription')
  checkPrescription(
    @Body() body: { patientId: number; medications: string[] },
  ) {
    return this.aiService.checkPrescriptionSafety(body.patientId, body.medications || []);
  }

  @ApiOperation({ summary: 'Extraction IA des valeurs biologiques depuis PDF, Excel ou Image' })
  @Post('parse-lab-file')
  parseLabFile(
    @Body() body: { fileName?: string; fileType?: string; rawText?: string; rows?: any[] },
  ) {
    return this.aiService.parseLabFileWithAi(body);
  }

  @ApiOperation({ summary: 'Pré-triage IA des symptômes patient (Orientation spécialité & SOS 14)' })
  @Post('triage')
  triageSymptoms(@Body() body: { symptoms: string }) {
    return this.aiService.triageSymptoms(body?.symptoms || '');
  }

  @ApiOperation({ summary: 'Vérifier les interactions entre Cures Self-Care et Ordonnances actives' })
  @Get('check-selfcare-me')
  checkMySelfCare(@CurrentUser() user: any) {
    return this.aiService.checkMySelfCare(user.id);
  }

  @ApiOperation({ summary: 'Explication IA vulgarisée d’un document ou bilan médical' })
  @Post('explain-document')
  explainDocument(@Body() body: { title: string; documentType?: string; notes?: string }) {
    return this.aiService.explainDocumentForPatient(body);
  }
}
