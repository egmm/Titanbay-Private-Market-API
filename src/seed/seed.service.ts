import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { faker } from '@faker-js/faker';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(private prisma: PrismaService) {}

  async onApplicationBootstrap() {
    const fundCount = await this.prisma.fund.count();
    if (process.env.ENVIRONMENT === 'production' || fundCount > 0) {
      this.logger.warn('Database already seeded. Skipping seeding process.');
      return;
    }

    this.logger.log('Seeding database via NestJS...');

    // 1. Create Funds
    const funds = await Promise.all(
      Array.from({ length: 3 }).map(() =>
        this.prisma.fund.create({
          data: {
            name: faker.company.name() + ' Capital LP',
            vintage_year: faker.number.int({ min: 2020, max: 2025 }),
            target_size_usd: faker.number.int({
              min: 10000000,
              max: 500000000,
            }),
            status: faker.helpers.arrayElement([
              'Fundraising',
              'Investing',
              'Closed',
            ]),
          },
        }),
      ),
    );

    // 2. Create Investors
    const investors = await Promise.all(
      Array.from({ length: 5 }).map(() =>
        this.prisma.investor.create({
          data: {
            name: faker.person.fullName(),
            email: faker.internet.email(),
            investor_type: faker.helpers.arrayElement([
              'Individual',
              'Institution',
              'Family Office',
            ]),
          },
        }),
      ),
    );

    // 3. Create Random Investments
    for (const investor of investors) {
      const randomFund = faker.helpers.arrayElement(funds);
      await this.prisma.investment.create({
        data: {
          amount_usd: faker.number.int({ min: 100000, max: 5000000 }),
          fund_id: randomFund.id,
          investor_id: investor.id,
          investment_date: faker.date.past(),
        },
      });
    }
    this.logger.log('Seed successful.');
  }
}
