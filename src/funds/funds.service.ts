import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFundDto, UpdateFundDto } from './dto/fund.dto';
import { Prisma } from 'generated/prisma/client';

@Injectable()
export class FundsService {
  private readonly logger = new Logger(FundsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.fund.findMany({
      include: {
        _count: {
          select: { investments: true },
        },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.fund.findUnique({
      where: { id },
      include: {
        investments: {
          include: { investor: true },
        },
      },
    });
  }

  async create(data: CreateFundDto) {
    this.logger.log(`Creating fund: ${data.name}`);
    return this.prisma.fund.create({ data });
  }

  async update(data: UpdateFundDto) {
    const { id, last_updated_at, ...updateData } = data;
    this.logger.log(`Updating fund: ${id}`);

    try {
      return this.prisma.fund.update({
        where: { id, updated_at: new Date(last_updated_at) },
        data: updateData,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        const exists = await this.prisma.fund.findUnique({ where: { id } });

        if (!exists) {
          this.logger.error(`Fund with ID "${id}" not found for update.`);
          throw new NotFoundException(`Fund with ID "${id}" not found.`);
        }

        this.logger.error(
          `Conflict: Fund with ID "${id}" has been updated by another process.`,
        );
        throw new ConflictException(
          `Fund with ID "${id}" has been updated by another process. Please refresh and try again.`,
        );
      }
      throw error;
    }
  }
}
