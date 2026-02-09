import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Investments (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  it('should block duplicate investments from the same investor', async () => {
    // 1. Setup: Get a fund and an investor from our seeded data
    const fund = await prisma.fund.findFirst();
    const investor = await prisma.investor.findFirst();

    const payload = {
      investor_id: investor?.id,
      amount_usd: 50000,
      investment_date: '2024-01-01',
    };

    // 2. First investment should succeed
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(app.getHttpServer())
      .post(`/funds/${fund?.id}/investments`)
      .send(payload)
      .expect(201);

    // 3. Second investment from same person should return 409 Conflict
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const response = await request(app.getHttpServer())
      .post(`/funds/${fund?.id}/investments`)
      .send(payload)
      .expect(409);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(response.body?.message).toContain('already committed');
  });
});
