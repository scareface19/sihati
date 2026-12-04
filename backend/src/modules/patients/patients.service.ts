import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../../entities/patient.entity';
import { User } from '../../entities/user.entity';
import { MedicalRecord } from '../../entities/medical-record.entity';
import { SelfMedication } from '../../entities/self-medication.entity';
import { EmergencyContact } from '../../entities/emergency-contact.entity';
import { Doctor } from '../../entities/doctor.entity';
import { MedicalDocument, DocumentType } from '../../entities/medical-document.entity';
import { Appointment } from '../../entities/appointment.entity';
import { AccessConsent } from '../../entities/access-consent.entity';
import { Prescription } from '../../entities/prescription.entity';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private patientRepo: Repository<Patient>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Doctor)
    private doctorRepo: Repository<Doctor>,
    @InjectRepository(MedicalRecord)
    private recordRepo: Repository<MedicalRecord>,
    @InjectRepository(SelfMedication)
    private selfMedRepo: Repository<SelfMedication>,
    @InjectRepository(EmergencyContact)
    private contactRepo: Repository<EmergencyContact>,
    @InjectRepository(MedicalDocument)
    private docRepo: Repository<MedicalDocument>,
    @InjectRepository(Appointment)
    private appointmentRepo: Repository<Appointment>,
    @InjectRepository(AccessConsent)
    private consentRepo: Repository<AccessConsent>,
    @InjectRepository(Prescription)
    private prescriptionRepo: Repository<Prescription>,
  ) {}

  async getProfileByUserId(userId: number) {
    const patient = await this.patientRepo.findOne({
      where: { userId },
      relations: ['user', 'emergencyContacts', 'selfMedications'],
    });
    if (!patient) throw new NotFoundException('Profil patient introuvable');
    return patient;
  }

  async getAllPatients(currentUser?: any) {
    const patients = await this.patientRepo.find({
      relations: ['user', 'emergencyContacts'],
      order: { id: 'ASC' },
    });
    const activePatients = patients.filter((p) => p.user && p.user.isActive !== false);

    // Chaque médecin ne voit que ses propres patients qui l'ont déjà visité (RDV, consultation, consentement, ordonnance)
    if (currentUser?.role === 'DOCTOR') {
      const doctor = await this.doctorRepo.findOne({ where: { userId: currentUser.id } });
      if (!doctor) return [];

      const [appts, records, consents, prescriptions] = await Promise.all([
        this.appointmentRepo.find({ where: { doctorId: doctor.id }, select: ['patientId'] }),
        this.recordRepo.find({ where: { doctorId: doctor.id }, select: ['patientId'] }),
        this.consentRepo.find({ where: { doctorId: doctor.id }, select: ['patientId'] }),
        this.prescriptionRepo.find({ where: { doctorId: doctor.id }, select: ['patientId'] }),
      ]);

      const visitedIds = new Set<number>([
        ...appts.map((a) => a.patientId),
        ...records.map((r) => r.patientId),
        ...consents.map((c) => c.patientId),
        ...prescriptions.map((rx) => rx.patientId),
      ]);

      return activePatients.filter((p) => visitedIds.has(p.id));
    }

    return activePatients;
  }

  async searchPatients(query: string, currentUser?: any) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return this.getAllPatients(currentUser);

    // Si un médecin recherche explicitement par NIN ou téléphone exact, on autorise la recherche ciblée (nouveau patient)
    if (currentUser?.role === 'DOCTOR') {
      const allActive = await this.getAllPatients({ ...currentUser, role: 'ADMIN' });
      const exactMatch = allActive.filter(
        (p) =>
          (p.nin || '').toLowerCase() === q ||
          (p.user?.phone || '').toLowerCase() === q
      );
      if (exactMatch.length > 0) return exactMatch;
    }

    const scoped = await this.getAllPatients(currentUser);
    return scoped.filter((p) => {
      const fullName = `${p.user?.firstName || ''} ${p.user?.lastName || ''}`.toLowerCase();
      return (
        (p.nin || '').toLowerCase().includes(q) ||
        (p.user?.phone || '').toLowerCase().includes(q) ||
        fullName.includes(q)
      );
    });
  }

  async getPatientById(patientId: number) {
    const patient = await this.patientRepo.findOne({
      where: { id: patientId },
      relations: ['user', 'emergencyContacts', 'selfMedications'],
    });
    if (!patient) throw new NotFoundException('Patient introuvable');
    return patient;
  }

  async updateProfile(userId: number, data: Partial<Patient>) {
    const patient = await this.patientRepo.findOne({ where: { userId } });
    if (!patient) throw new NotFoundException('Patient introuvable');

    Object.assign(patient, data);
    return this.patientRepo.save(patient);
  }

  async updatePatientById(patientId: number, data: Partial<Patient>) {
    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient introuvable');

    const allowed: Partial<Patient> = {};
    if (data.weightKg !== undefined) allowed.weightKg = data.weightKg;
    if (data.heightCm !== undefined) allowed.heightCm = data.heightCm;
    if (data.bloodGroup !== undefined) allowed.bloodGroup = data.bloodGroup;
    if (data.allergies !== undefined) allowed.allergies = data.allergies;
    if (data.chronicDiseases !== undefined) allowed.chronicDiseases = data.chronicDiseases;

    Object.assign(patient, allowed);
    return this.patientRepo.save(patient);
  }

  // Obtenir le dossier médical par spécialité (ou tout le dossier)
  async getRecords(patientId: number, specialty?: string) {
    const query = this.recordRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.doctor', 'doc')
      .leftJoinAndSelect('doc.user', 'docUser')
      .leftJoinAndSelect('r.prescriptions', 'presc')
      .leftJoinAndSelect('presc.items', 'items')
      .leftJoinAndSelect('items.medication', 'med')
      .where('r.patientId = :patientId', { patientId })
      .orderBy('r.createdAt', 'DESC');

    if (specialty) {
      query.andWhere('r.specialty = :specialty', { specialty });
    }

    return query.getMany();
  }

  // Automédication (العلاج الذاتي)
  async addSelfMedication(patientId: number, data: Partial<SelfMedication>) {
    const item = this.selfMedRepo.create({
      patientId,
      ...data,
    });
    return this.selfMedRepo.save(item);
  }

  async getSelfMedications(patientId: number) {
    return this.selfMedRepo.find({
      where: { patientId },
      order: { createdAt: 'DESC' },
    });
  }

  // Compte Famille (أفراد العائلة)
  async getFamilyMembers(parentPatientId: number) {
    return this.patientRepo.find({
      where: { parentId: parentPatientId },
      relations: ['user'],
    });
  }

  async addFamilyMember(parentUserId: number, memberData: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: string;
    relation: string;
  }) {
    const parent = await this.patientRepo.findOne({ where: { userId: parentUserId } });
    if (!parent) throw new NotFoundException('Compte parent introuvable');

    // Create a sub-user without login credentials or with unique virtual phone
    const virtualPhone = `FAM-${parent.id}-${Date.now().toString().slice(-4)}`;
    const user = this.userRepo.create({
      phone: virtualPhone,
      firstName: memberData.firstName,
      lastName: memberData.lastName,
      passwordHash: 'FAMILY_MANAGED_ACCOUNT',
    });
    await this.userRepo.save(user);

    const emergencyToken = 'sihati-fam-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now();
    const childPatient = this.patientRepo.create({
      userId: user.id,
      parentId: parent.id,
      dateOfBirth: memberData.dateOfBirth,
      gender: memberData.gender,
      wilaya: parent.wilaya,
      commune: parent.commune,
      emergencyToken,
    });

    return this.patientRepo.save(childPatient);
  }

  // Contacts d'urgence
  async addEmergencyContact(patientId: number, data: Partial<EmergencyContact>) {
    const contact = this.contactRepo.create({
      patientId,
      ...data,
    });
    return this.contactRepo.save(contact);
  }

  // Documents médicaux
  async getDocuments(patientId: number) {
    return this.docRepo.find({
      where: { patientId },
      order: { createdAt: 'DESC' },
    });
  }

  // Ajouter / Téléverser une analyse ou radio (Patient, Labo, Pharmacie, Médecin)
  async addDocument(patientId: number, data: {
    title: string;
    documentType?: DocumentType;
    fileUrl?: string;
    fileSize?: number;
    mimeType?: string;
    uploadedBy?: string;
    testDate?: string;
    extractedData?: any;
  }) {
    const serialized =
      typeof data.extractedData === 'string'
        ? data.extractedData
        : data.extractedData
          ? JSON.stringify(data.extractedData)
          : null;

    const doc = this.docRepo.create({
      patientId,
      title: data.title || 'Document Médical Téléversé',
      documentType: data.documentType || DocumentType.LAB_RESULT,
      fileUrl: data.fileUrl || '/uploads/analyses/bilan-standard.pdf',
      fileSize: data.fileSize || 1024 * 350,
      mimeType: data.mimeType || 'application/pdf',
      uploadedBy: data.uploadedBy || 'PATIENT',
      testDate: data.testDate || new Date().toISOString().slice(0, 10),
      extractedData: serialized,
    });
    return this.docRepo.save(doc);
  }

  // Ajouter une consultation / compte-rendu médical au dossier
  async addRecord(patientId: number, doctorUserId: number, data: {
    specialty?: string;
    diagnosis: string;
    clinicalNotes?: string;
    treatmentPlan?: string;
  }) {
    const doctor = await this.doctorRepo.findOne({ where: { userId: doctorUserId } });
    const doctorId = doctor ? doctor.id : 1;

    const record = this.recordRepo.create({
      patientId,
      doctorId,
      specialty: data.specialty || doctor?.specialty || 'طبيب عام (Médecine Générale)',
      diagnosis: data.diagnosis,
      clinicalNotes: data.clinicalNotes || null,
      treatmentPlan: data.treatmentPlan || null,
    });
    return this.recordRepo.save(record);
  }
}
