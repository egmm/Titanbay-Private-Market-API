import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateInvestmentDto } from './dto/investments.dto';

@Injectable()
export class InvestmentsService {
  private readonly logger = new Logger(InvestmentsService.name);

  constructor(private prisma: PrismaService) {}

  async findByFund(fundId: string) {
    return this.prisma.investment.findMany({
      where: { fund_id: fundId },
    });
  }

  async create(fundId: string, data: CreateInvestmentDto) {
    this.logger.log(
      `Attempting investment: Investor ${data.investor_id} -> Fund ${fundId}`,
    );

    try {
      return await this.prisma.investment.create({
        data: {
          ...data,
          fund_id: fundId,
          investment_date: new Date(data.investment_date),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // P2002 is the unique constraint error code
        if (error.code === 'P2002') {
          this.logger.error(
            `Conflict: Investor ${data.investor_id} has already invested in Fund ${fundId}`,
          );
          throw new ConflictException(
            'This investor has already committed to this fund.',
          );
        }
        // P2003 is a foreign key constraint (e.g., investor_id doesn't exist)
        if (error.code === 'P2003') {
          this.logger.error(
            `Not Found: Investor ${data.investor_id} or Fund ${fundId} does not exist`,
          );
          throw new NotFoundException(
            'The specified Investor or Fund does not exist.',
          );
        }
      }
      throw error;
    }
  }
}
