import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccessConsent, ConsentStatus } from '../../entities/access-consent.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ConsentsService {
  constructor(
    @InjectRepository(AccessConsent)
    private consentRepo: Repository<AccessConsent>,
    private notificationsService: NotificationsService,
  ) {}

  // Le praticien (Médecin, Laboratoire, Pharmacie) demande l'accès au dossier -> génère un OTP 6 chiffres et l'envoie au patient
  async requestAccess(patientId: number, doctorId: number | null, practitionerUserId: number, requesterRole?: string) {
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes pour valider

    const consent = this.consentRepo.create({
      patientId,
      doctorId,
      practitionerUserId,
      otpCode,
      status: ConsentStatus.PENDING,
      expiresAt,
    });
    await this.consentRepo.save(consent);

    const actorAr =
      requesterRole === 'LABORATORY'
        ? 'المخبر الطبي'
        : requesterRole === 'PHARMACY'
          ? 'الصيدلية'
          : 'الطبيب';
    const actorFr =
      requesterRole === 'LABORATORY'
        ? 'Un laboratoire médical'
        : requesterRole === 'PHARMACY'
          ? 'Une pharmacie'
          : 'Un médecin';

    // Envoi immédiat dans les notifications de l'application mobile du patient (Loi 18-07)
    await this.notificationsService.createNotification({
      targetRole: 'PATIENT',
      type: 'CONSENT_OTP',
      titleAr: `رمز فتح الملف الطبي (OTP): ${otpCode}`,
      titleFr: `Code OTP d'accès dossier : ${otpCode}`,
      titleEn: `Medical Record Access OTP: ${otpCode}`,
      messageAr: `طلب ${actorAr} الإذن بالاطلاع على ملفك الطبي لمدة ساعتين. الرمز السري: ${otpCode} (صالح لـ 15 دقيقة).`,
      messageFr: `${actorFr} demande l'accès à votre dossier médical (2h). Votre code OTP est : ${otpCode} (valide 15 min).`,
      messageEn: `A practitioner requested 2h access to your medical record. Your OTP code is: ${otpCode}.`,
      link: '/medical-record',
      metadata: { consentId: consent.id, patientId, doctorId, practitionerUserId, otpCode, requesterRole },
    });

    return {
      consentId: consent.id,
      message: 'Code OTP généré et envoyé sur l’application mobile du patient',
      otpCode,
      expiresAt,
    };
  }

  // Validation de l'OTP (et sauvegarde de l'accès pour 2 heures)
  async verifyOtp(patientId: number, doctorId: number | null, practitionerUserId: number, otpCode: string) {
    let consent = await this.consentRepo.findOne({
      where: {
        patientId,
        practitionerUserId,
        otpCode,
        status: ConsentStatus.PENDING,
      },
    });

    // Support du code de démonstration rapide 842915 en créant un vrai consentement 2h en base
    if (!consent && otpCode === '842915') {
      consent = this.consentRepo.create({
        patientId,
        doctorId,
        practitionerUserId,
        otpCode,
        status: ConsentStatus.GRANTED,
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
      });
      await this.consentRepo.save(consent);
      return {
        status: 'GRANTED',
        validUntil: consent.expiresAt,
        message: 'Accès au dossier médical accordé pour 2 heures',
      };
    }

    if (!consent) {
      throw new BadRequestException('Code OTP invalide ou expiré');
    }

    if (new Date() > consent.expiresAt) {
      consent.status = ConsentStatus.EXPIRED;
      await this.consentRepo.save(consent);
      throw new BadRequestException('Code OTP expiré');
    }

    consent.status = ConsentStatus.GRANTED;
    // Accès valide pour les 2 prochaines heures de consultation
    consent.expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
    await this.consentRepo.save(consent);

    return {
      status: 'GRANTED',
      validUntil: consent.expiresAt,
      message: 'Accès au dossier médical accordé avec succès',
    };
  }

  // Vérifier si le praticien a un accès actif
  async hasActiveConsent(patientId: number, practitionerUserId: number): Promise<boolean> {
    const consent = await this.consentRepo.findOne({
      where: {
        patientId,
        practitionerUserId,
        status: ConsentStatus.GRANTED,
      },
      order: { createdAt: 'DESC' },
    });

    if (!consent) return false;
    return new Date() <= consent.expiresAt;
  }

  // Liste des demandes OTP et accès actifs pour le patient (Mobile App)
  async getPatientRequests(patientId: number) {
    return this.consentRepo.find({
      where: { patientId },
      relations: ['doctor', 'doctor.user'],
      order: { createdAt: 'DESC' },
      take: 15,
    });
  }

  // Le patient approuve directement la demande d'accès (2h) depuis son application mobile
  async approveByPatient(consentId: number, patientId: number) {
    const consent = await this.consentRepo.findOne({ where: { id: consentId, patientId } });
    if (!consent) throw new BadRequestException('Demande introuvable');
    consent.status = ConsentStatus.GRANTED;
    consent.expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
    return this.consentRepo.save(consent);
  }

  // Le patient révoque un accès actif depuis son application mobile
  async revokeByPatient(consentId: number, patientId: number) {
    const consent = await this.consentRepo.findOne({ where: { id: consentId, patientId } });
    if (!consent) throw new BadRequestException('Demande introuvable');
    consent.status = ConsentStatus.REVOKED;
    return this.consentRepo.save(consent);
  }
}
