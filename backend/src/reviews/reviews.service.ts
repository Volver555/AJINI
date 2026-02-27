import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepo: Repository<Review>,
  ) {}

  async createOrUpdate(
    tripId: number,
    userId: number,
    createData: { score: number; titre: string; commentaire: string },
  ): Promise<Review> {
    let review = await this.reviewRepo.findOne({
      where: { trajetId: tripId, userId },
    });

    if (review) {
      review.score = createData.score;
      review.titre = createData.titre;
      review.commentaire = createData.commentaire;
      return this.reviewRepo.save(review);
    }

    review = this.reviewRepo.create({
      score: createData.score,
      titre: createData.titre,
      commentaire: createData.commentaire,
      trajetId: tripId,
      userId: userId,
    });

    return this.reviewRepo.save(review);
  }

  async findByTripId(tripId: number): Promise<Review[]> {
    return this.reviewRepo.find({
      where: { trajetId: tripId },
      relations: ['user'],
      order: { avisDate: 'DESC' },
    });
  }
}

