import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateInvestorDto } from './dto/investor.dto';

@Injectable()
export class InvestorsService {
  private readonly logger = new Logger(InvestorsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.investor.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  async create(data: CreateInvestorDto) {
    this.logger.log(`Creating investor: ${data.name}`);
    try {
      return await this.prisma.investor.create({ data });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        this.logger.error(
          `Conflict: An investor with email "${data.email}" already exists.`,
        );
        throw new ConflictException(
          'An investor with this email already exists.',
        );
      }
      throw error;
    }
  }
}
