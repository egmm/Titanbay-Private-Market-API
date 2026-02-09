import {
  IsString,
  IsInt,
  IsNumber,
  IsEnum,
  IsNotEmpty,
  IsUUID,
  Min,
} from 'class-validator';

export enum FundStatus {
  FUNDRAISING = 'Fundraising',
  INVESTING = 'Investing',
  CLOSED = 'Closed',
}

export class CreateFundDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Min(1900)
  vintage_year: number;

  @IsNumber()
  @Min(0)
  target_size_usd: number;

  @IsEnum(FundStatus)
  status: FundStatus;
}

export class UpdateFundDto extends CreateFundDto {
  @IsUUID()
  id: string;

  @IsNotEmpty()
  last_updated_at: string;
}
