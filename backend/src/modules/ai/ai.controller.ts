import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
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
}
