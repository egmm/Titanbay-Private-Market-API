import { IsUUID, IsNumber, Min, IsDateString } from 'class-validator';

export class CreateInvestmentDto {
  @IsUUID()
  investor_id: string;

  @IsNumber()
  @Min(1)
  amount_usd: number;

  @IsDateString()
  investment_date: string;
}
