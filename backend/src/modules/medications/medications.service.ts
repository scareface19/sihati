import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Medication } from '../../entities/medication.entity';

@Injectable()
export class MedicationsService {
  constructor(
    @InjectRepository(Medication)
    private readonly medicationRepo: Repository<Medication>,
  ) {}

  // Recherche par Nom de Marque ou DCI (uniquement les médicaments autorisés par l'Admin par défaut)
  async search(query: string, limit: number = 25, includeAll: boolean = false): Promise<Medication[]> {
    const qb = this.medicationRepo.createQueryBuilder('m');

    if (!includeAll) {
      qb.andWhere('m.isAuthorized = :auth', { auth: true });
    }

    if (query && query.trim().length > 0) {
      const cleanQ = `%${query.trim()}%`;
      qb.andWhere('(m.brandName LIKE :q OR m.dci LIKE :q OR m.code LIKE :q)', { q: cleanQ });
    }

    return qb.orderBy('m.brandName', 'ASC').take(limit).getMany();
  }

  // Valider / Suspendre l'autorisation d'un médicament (Admin)
  async toggleAuthorization(id: number): Promise<Medication> {
    const med = await this.findOne(id);
    med.isAuthorized = !med.isAuthorized;
    return this.medicationRepo.save(med);
  }

  // Obtenir par ID
  async findOne(id: number): Promise<Medication> {
    const med = await this.medicationRepo.findOne({ where: { id } });
    if (!med) throw new NotFoundException('Médicament introuvable dans la nomenclature');
    return med;
  }

  // Obtenir les équivalents génériques (même DCI)
  async findGenerics(dci: string): Promise<Medication[]> {
    return this.medicationRepo.find({
      where: { dci },
      order: { brandName: 'ASC' },
    });
  }

  // Compter le total des médicaments enregistrés
  async countTotal(): Promise<number> {
    return this.medicationRepo.count();
  }

  // Injecter / Ajouter un nouveau médicament (Admin)
  async create(data: Partial<Medication>): Promise<Medication> {
    const med = this.medicationRepo.create(data);
    return this.medicationRepo.save(med);
  }

  // Modifier un médicament existant (Admin)
  async update(id: number, data: Partial<Medication>): Promise<Medication> {
    const med = await this.findOne(id);
    Object.assign(med, data);
    return this.medicationRepo.save(med);
  }

  // Supprimer / Retirer un médicament de la nomenclature (Admin)
  async delete(id: number): Promise<{ success: boolean; id: number }> {
    const med = await this.findOne(id);
    await this.medicationRepo.remove(med);
    return { success: true, id };
  }
}
